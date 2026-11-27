/* =========================================================
   RENALIA · Lógica de la aplicación
   JavaScript puro (sin frameworks). Los datos se guardan en el
   navegador (localStorage). En producción se enviarían a la
   API NestJS descrita en docs/PRD.md.
   ========================================================= */

'use strict';

/* =========================================================
   1. ESTADO Y ALMACENAMIENTO
   ========================================================= */
const STORAGE_KEY = 'renalia_v1';

/** Estado inicial con datos de ejemplo para la demostración. */
function crearEstadoDemo() {
  const ahora = new Date();
  const pesos = [];
  // 14 días de peso simulado alrededor de 72 kg
  for (let i = 13; i >= 0; i--) {
    const d = new Date(ahora);
    d.setDate(d.getDate() - i);
    d.setHours(8, 0, 0, 0);
    pesos.push({ id: uid(), valor: +(71.5 + Math.sin(i) * 0.8 + (i % 3) * 0.3).toFixed(1), tipo: 'DAILY', fecha: d.toISOString() });
  }
  pesos[pesos.length - 1].valor = 72.5;

  const manana = new Date(ahora);
  manana.setDate(manana.getDate() + 1);
  manana.setHours(8, 0, 0, 0);

  const meds = [
    { id: uid(), nombre: 'Quelante de fósforo', dosis: '1 comprimido', hora: '08:00' },
    { id: uid(), nombre: 'Antihipertensivo',    dosis: '1 comprimido', hora: '09:00' },
    { id: uid(), nombre: 'Vitamina D',          dosis: '1 cápsula',    hora: '13:00' },
    { id: uid(), nombre: 'Quelante de fósforo', dosis: '1 comprimido', hora: '21:00' }
  ];
  const hoy = claveDia(ahora);

  return {
    perfil: { nombre: 'Estela', tratamiento: 'HD', pesoSeco: 71.0, limiteLiquidos: 1200 },
    pesos,
    liquidos: [
      { id: uid(), tipo: 'Agua', ml: 400, fecha: horaDeHoy(8) },
      { id: uid(), tipo: 'Café', ml: 150, fecha: horaDeHoy(10) },
      { id: uid(), tipo: 'Sopa', ml: 300, fecha: horaDeHoy(13) }
    ],
    presion: [{ id: uid(), sis: 125, dia: 80, pulso: 72, fecha: horaDeHoy(8) }],
    glucemia: [],
    medicamentos: meds,
    tomas: meds.slice(0, 3).map(m => ({ medId: m.id, dia: hoy, fecha: new Date().toISOString() })),
    dialisis: [{ id: uid(), fecha: manana.toISOString(), tipo: 'HD', notas: 'Sala 2', asistio: null }],
    sintomas: [],
    laboratorio: [],
    chat: []
  };
}

/** Lee el estado guardado; si no existe o está dañado, usa la demo. */
function cargarEstado() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('No se pudo leer el almacenamiento:', e);
  }
  return crearEstadoDemo();
}

/** Guarda el estado completo en el navegador. */
function guardarEstado() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('No se pudo guardar:', e);
  }
}

/* =========================================================
   2. UTILIDADES
   ========================================================= */

/** Identificador único corto. */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Devuelve 'AAAA-MM-DD' en hora local (sirve para agrupar por día). */
function claveDia(fecha) {
  const d = new Date(fecha);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Fecha ISO de hoy a una hora concreta (para datos demo). */
function horaDeHoy(h) {
  const d = new Date();
  d.setHours(h, 0, 0, 0);
  return d.toISOString();
}

const esHoy = fecha => claveDia(fecha) === claveDia(new Date());

/** Formatos legibles en español. */
const fmtHora  = f => new Date(f).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
const fmtFecha = f => new Date(f).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });

/** Evita inyección de HTML al mostrar texto escrito por el usuario. */
function esc(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

/** Atajo para document.getElementById. */
const $ = id => document.getElementById(id);

/** Muestra un mensaje breve de confirmación. */
function toast(mensaje) {
  const t = $('toast');
  t.textContent = mensaje;
  t.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

/** Pinta una lista o un mensaje de "sin registros". */
function pintarLista(ul, items, plantilla, vacio = 'Sin registros todavía') {
  ul.innerHTML = items.length
    ? items.map(plantilla).join('')
    : `<li class="empty">${vacio}</li>`;
}

/* =========================================================
   3. NAVEGACIÓN ENTRE PANTALLAS
   ========================================================= */
const RENDERS = {};   // cada pantalla registra aquí su función de dibujo

function navegar(vista) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${vista}`));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.go === vista));
  if (RENDERS[vista]) RENDERS[vista]();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  history.replaceState(null, '', `#${vista}`);
}

// Un único "escuchador" para todos los elementos con data-go
document.addEventListener('click', e => {
  const destino = e.target.closest('[data-go]');
  if (destino) navegar(destino.dataset.go);
});

/* =========================================================
   4. DASHBOARD (INICIO) Y ALERTAS SEGURAS
   ========================================================= */
function totalLiquidosHoy() {
  return state.liquidos.filter(l => esHoy(l.fecha)).reduce((suma, l) => suma + l.ml, 0);
}

function ultimo(lista) {
  return [...lista].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0];
}

function proximaDialisis() {
  const ahora = new Date();
  return state.dialisis
    .filter(s => new Date(s.fecha) >= ahora)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))[0];
}

/** Medicamentos tomados hoy: devuelve un Set con sus ids. */
function tomadosHoy() {
  const hoy = claveDia(new Date());
  return new Set(state.tomas.filter(t => t.dia === hoy).map(t => t.medId));
}

/**
 * Reglas de alertas. Solo vigilan ADHERENCIA (registros que faltan
 * o límites fijados por el médico). Nunca interpretan clínicamente
 * y siempre derivan al equipo médico.
 */
function calcularAlertas() {
  const alertas = [];
  const p = state.perfil;
  const total = totalLiquidosHoy();
  const ahora = new Date();
  const horaActual = ahora.toTimeString().slice(0, 5);

  if (!state.pesos.some(w => esHoy(w.fecha))) {
    alertas.push({ nivel: '', texto: 'Aún no registró su peso de hoy.' });
  }

  if (p.limiteLiquidos) {
    const pct = total / p.limiteLiquidos;
    if (pct >= 1) alertas.push({ nivel: 'bad', texto: `Superó el límite de líquidos indicado (${total} / ${p.limiteLiquidos} ml).` });
    else if (pct >= 0.8) alertas.push({ nivel: '', texto: `Lleva el ${Math.round(pct * 100)} % de su límite de líquidos.` });
  }

  const tomados = tomadosHoy();
  const pendientes = state.medicamentos.filter(m => !tomados.has(m.id) && m.hora < horaActual);
  if (pendientes.length) {
    alertas.push({ nivel: '', texto: `Tiene ${pendientes.length} toma(s) de medicación sin registrar: ${pendientes.map(m => esc(m.nombre)).join(', ')}.` });
  }

  const sinMarcar = state.dialisis.filter(s => new Date(s.fecha) < ahora && s.asistio === null);
  if (sinMarcar.length) {
    alertas.push({ nivel: '', texto: `Indique si asistió a ${sinMarcar.length} sesión(es) de diálisis pasada(s).` });
  }

  const ultPeso = ultimo(state.pesos);
  if (ultPeso && p.pesoSeco && ultPeso.valor - p.pesoSeco >= 2) {
    alertas.push({ nivel: 'bad', texto: `Su último peso está ${(ultPeso.valor - p.pesoSeco).toFixed(1)} kg por encima del peso seco que registró.` });
  }

  return alertas;
}

function renderInicio() {
  const p = state.perfil;
  $('saludo-nombre').textContent = p.nombre || 'paciente';
  $('fecha-hoy').textContent = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });

  // Peso
  const w = ultimo(state.pesos);
  $('dash-peso').textContent = w ? `${w.valor} kg` : '—';
  $('dash-peso-seco').textContent = p.pesoSeco ? `Peso seco: ${p.pesoSeco} kg` : '';

  // Líquidos
  const total = totalLiquidosHoy();
  $('dash-liquidos').textContent = `${total} / ${p.limiteLiquidos} ml`;
  const pct = Math.min(100, (total / p.limiteLiquidos) * 100);
  const bar = $('dash-liq-bar');
  bar.style.width = `${pct}%`;
  bar.classList.toggle('over', total >= p.limiteLiquidos);

  // Diálisis
  const s = proximaDialisis();
  $('dash-dialisis').textContent = s ? `${fmtFecha(s.fecha)} ${fmtHora(s.fecha)}` : 'Sin agendar';

  // Presión
  const bp = ultimo(state.presion);
  $('dash-presion').textContent = bp ? `${bp.sis}/${bp.dia}` : '—';

  // Medicación
  const tomados = tomadosHoy();
  const n = state.medicamentos.length;
  $('dash-meds').textContent = n ? `✓ ${state.medicamentos.filter(m => tomados.has(m.id)).length} de ${n}` : 'Sin medicamentos';

  // Alertas
  const alertas = calcularAlertas();
  $('alertas').innerHTML = alertas.length
    ? alertas.map(a => `<div class="alert ${a.nivel}">⚠️ ${a.texto}<small>Consulte con su equipo médico.</small></div>`).join('')
    : '<div class="alert ok">✅ Todo al día. ¡Buen trabajo!</div>';
}
RENDERS.inicio = renderInicio;

/* =========================================================
   5. CONTROL DE LÍQUIDOS
   ========================================================= */
function agregarLiquido(tipo, ml) {
  state.liquidos.push({ id: uid(), tipo, ml, fecha: new Date().toISOString() });
  guardarEstado();
  renderLiquidos();
  toast(`+${ml} ml de ${tipo}`);
}

function renderLiquidos() {
  const limite = state.perfil.limiteLiquidos;
  const total = totalLiquidosHoy();
  $('liq-consumido').textContent = total;
  $('liq-objetivo').textContent = limite;
  $('liq-restante').textContent = Math.max(0, limite - total);

  // Anillo SVG: la circunferencia es 2·π·r
  const ring = $('ring-fg');
  const circ = 2 * Math.PI * 52;
  ring.style.strokeDasharray = circ;
  ring.style.strokeDashoffset = circ * (1 - Math.min(1, total / limite));
  ring.classList.toggle('over', total >= limite);

  const hoy = state.liquidos.filter(l => esHoy(l.fecha)).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  pintarLista($('liq-historial'), hoy, l => `
    <li><span>${fmtHora(l.fecha)} · ${esc(l.tipo)}</span>
      <span><strong>${l.ml} ml</strong>
      <button class="btn small" data-del-liq="${l.id}" aria-label="Eliminar">✕</button></span></li>`);
}
RENDERS.liquidos = renderLiquidos;

document.querySelectorAll('.btn.fluid').forEach(btn =>
  btn.addEventListener('click', () => agregarLiquido(btn.dataset.fluid, Number(btn.dataset.ml))));

$('form-liquido').addEventListener('submit', e => {
  e.preventDefault();
  agregarLiquido($('liq-tipo').value, Number($('liq-ml').value));
  e.target.reset();
});

$('liq-historial').addEventListener('click', e => {
  const id = e.target.dataset.delLiq;
  if (!id) return;
  state.liquidos = state.liquidos.filter(l => l.id !== id);
  guardarEstado();
  renderLiquidos();
});

/* =========================================================
   6. PESO, PRESIÓN Y GLUCEMIA (+ gráfico SVG)
   ========================================================= */
let diasGrafico = 7;

/** Dibuja un gráfico de líneas en SVG sin librerías externas. */
function dibujarGrafico(contenedor, puntos, referencia) {
  if (puntos.length < 2) {
    contenedor.innerHTML = '<p class="hint">Registre al menos 2 pesos para ver el gráfico.</p>';
    return;
  }
  const W = 600, H = 260, M = { t: 20, r: 20, b: 40, l: 60 };
  const valores = puntos.map(p => p.valor).concat(referencia ? [referencia] : []);
  const min = Math.floor(Math.min(...valores) - 1);
  const max = Math.ceil(Math.max(...valores) + 1);
  const x = i => M.l + (i / (puntos.length - 1)) * (W - M.l - M.r);
  const y = v => M.t + (1 - (v - min) / (max - min)) * (H - M.t - M.b);

  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join(' ');
  const puntosSvg = puntos.map((p, i) => `<circle class="dot" cx="${x(i)}" cy="${y(p.valor)}" r="4"><title>${fmtFecha(p.fecha)}: ${p.valor} kg</title></circle>`).join('');
  const ejeY = [min, (min + max) / 2, max].map(v => `<text x="4" y="${y(v) + 4}">${v.toFixed(1)}</text>`).join('');
  const ejeX = [0, puntos.length - 1].map(i => `<text x="${i ? W - M.r : M.l}" y="${H - 10}" text-anchor="${i ? 'end' : 'start'}">${fmtFecha(puntos[i].fecha)}</text>`).join('');
  const lineaRef = referencia
    ? `<line class="dry" x1="${M.l}" x2="${W - M.r}" y1="${y(referencia)}" y2="${y(referencia)}"></line><text x="${W - M.r}" y="${y(referencia) - 8}" text-anchor="end">Peso seco</text>`
    : '';

  contenedor.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolución del peso">
    ${ejeY}${ejeX}${lineaRef}<path class="line" d="${linea}"></path>${puntosSvg}</svg>`;
}

function renderPeso() {
  const desde = new Date();
  desde.setDate(desde.getDate() - diasGrafico);
  const serie = state.pesos.filter(w => new Date(w.fecha) >= desde).sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  dibujarGrafico($('chart-peso'), serie, state.perfil.pesoSeco);

  const nombresTipo = { DAILY: 'Diario', PRE_DIALYSIS: 'Pre-diálisis', POST_DIALYSIS: 'Post-diálisis' };
  const registros = [
    ...state.pesos.map(w => ({ fecha: w.fecha, txt: `⚖️ ${w.valor} kg <small>(${nombresTipo[w.tipo]})</small>` })),
    ...state.presion.map(b => ({ fecha: b.fecha, txt: `❤️ ${b.sis}/${b.dia} mmHg${b.pulso ? ` · ${b.pulso} lpm` : ''}` })),
    ...state.glucemia.map(g => ({ fecha: g.fecha, txt: `🩸 ${g.valor} mg/dl` }))
  ].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 10);

  pintarLista($('signos-historial'), registros, r => `<li><span>${r.txt}</span><span class="hint">${fmtFecha(r.fecha)} ${fmtHora(r.fecha)}</span></li>`);
}
RENDERS.peso = renderPeso;

document.querySelectorAll('.seg-btn').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b === btn));
  diasGrafico = Number(btn.dataset.days);
  renderPeso();
}));

$('form-peso').addEventListener('submit', e => {
  e.preventDefault();
  state.pesos.push({ id: uid(), valor: Number($('peso-valor').value), tipo: $('peso-tipo').value, fecha: new Date().toISOString() });
  guardarEstado(); e.target.reset(); renderPeso(); toast('Peso guardado');
});

$('form-presion').addEventListener('submit', e => {
  e.preventDefault();
  state.presion.push({ id: uid(), sis: Number($('pa-sis').value), dia: Number($('pa-dia').value), pulso: Number($('pa-pulso').value) || null, fecha: new Date().toISOString() });
  guardarEstado(); e.target.reset(); renderPeso(); toast('Presión guardada');
});

$('form-glucemia').addEventListener('submit', e => {
  e.preventDefault();
  state.glucemia.push({ id: uid(), valor: Number($('glu-valor').value), fecha: new Date().toISOString() });
  guardarEstado(); e.target.reset(); renderPeso(); toast('Glucemia guardada');
});

/* =========================================================
   7. MEDICACIÓN
   ========================================================= */
function renderMedicacion() {
  const tomados = tomadosHoy();
  const lista = [...state.medicamentos].sort((a, b) => a.hora.localeCompare(b.hora));
  pintarLista($('med-lista'), lista, m => {
    const hecho = tomados.has(m.id);
    return `<li class="${hecho ? 'done' : ''}">
      <span><strong>${m.hora}</strong> · ${esc(m.nombre)}<br><small>${esc(m.dosis)}</small></span>
      <span>
        <button class="btn small ${hecho ? '' : 'primary'}" data-toma="${m.id}">${hecho ? '✓ Tomada' : 'Marcar'}</button>
        <button class="btn small" data-del-med="${m.id}" aria-label="Eliminar">✕</button>
      </span></li>`;
  }, 'Aún no añadió medicamentos');
}
RENDERS.medicacion = renderMedicacion;

$('med-lista').addEventListener('click', e => {
  const hoy = claveDia(new Date());
  const idToma = e.target.dataset.toma;
  const idDel = e.target.dataset.delMed;
  if (idToma) {
    const existe = state.tomas.find(t => t.medId === idToma && t.dia === hoy);
    state.tomas = existe
      ? state.tomas.filter(t => t !== existe)                                    // desmarcar
      : [...state.tomas, { medId: idToma, dia: hoy, fecha: new Date().toISOString() }];
  }
  if (idDel && confirm('¿Eliminar este medicamento de su lista?')) {
    state.medicamentos = state.medicamentos.filter(m => m.id !== idDel);
  }
  guardarEstado();
  renderMedicacion();
});

$('form-med').addEventListener('submit', e => {
  e.preventDefault();
  state.medicamentos.push({ id: uid(), nombre: $('med-nombre').value.trim(), dosis: $('med-dosis').value.trim(), hora: $('med-hora').value });
  guardarEstado(); e.target.reset(); renderMedicacion(); toast('Medicamento añadido');
});

/* =========================================================
   8. AGENDA DE DIÁLISIS
   ========================================================= */
function renderDialisis() {
  const ahora = new Date();
  const lista = [...state.dialisis].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  pintarLista($('dia-lista'), lista, s => {
    const pasada = new Date(s.fecha) < ahora;
    let estado = '<span class="badge ok">Programada</span>';
    if (pasada && s.asistio === true) estado = '<span class="badge ok">Asistió</span>';
    if (pasada && s.asistio === false) estado = '<span class="badge bad">No asistió</span>';
    if (pasada && s.asistio === null) estado = `
      <button class="btn small primary" data-asis="${s.id}" data-val="1">Asistí</button>
      <button class="btn small" data-asis="${s.id}" data-val="0">No asistí</button>`;
    return `<li><span><strong>${fmtFecha(s.fecha)} ${fmtHora(s.fecha)}</strong> · ${s.tipo}<br><small>${esc(s.notas)}</small></span><span>${estado}</span></li>`;
  }, 'No hay sesiones agendadas');
}
RENDERS.dialisis = renderDialisis;

$('dia-lista').addEventListener('click', e => {
  const id = e.target.dataset.asis;
  if (!id) return;
  const sesion = state.dialisis.find(s => s.id === id);
  sesion.asistio = e.target.dataset.val === '1';
  guardarEstado(); renderDialisis();
});

$('form-dialisis').addEventListener('submit', e => {
  e.preventDefault();
  state.dialisis.push({ id: uid(), fecha: new Date($('dia-fecha').value).toISOString(), tipo: $('dia-tipo').value, notas: $('dia-notas').value.trim(), asistio: null });
  guardarEstado(); e.target.reset(); renderDialisis(); toast('Sesión agendada');
});

/* =========================================================
   9. SÍNTOMAS
   ========================================================= */
let sintomaElegido = null;

function renderSintomas() {
  $('sintoma-chips').innerHTML = SINTOMAS.map(s =>
    `<button type="button" class="chip ${s === sintomaElegido ? 'selected' : ''}" role="radio" aria-checked="${s === sintomaElegido}" data-sintoma="${s}">${s}</button>`).join('');
  const lista = [...state.sintomas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 20);
  pintarLista($('sin-historial'), lista, s =>
    `<li><span><strong>${esc(s.tipo)}</strong> · ${s.intensidad}/10<br><small>${esc(s.notas)}</small></span><span class="hint">${fmtFecha(s.fecha)}</span></li>`);
}
RENDERS.sintomas = renderSintomas;

$('sintoma-chips').addEventListener('click', e => {
  if (!e.target.dataset.sintoma) return;
  sintomaElegido = e.target.dataset.sintoma;
  renderSintomas();
});

$('sin-int').addEventListener('input', e => { $('sin-int-val').textContent = e.target.value; });

$('form-sintoma').addEventListener('submit', e => {
  e.preventDefault();
  if (!sintomaElegido) { toast('Elija un síntoma'); return; }
  state.sintomas.push({ id: uid(), tipo: sintomaElegido, intensidad: Number($('sin-int').value), notas: $('sin-notas').value.trim(), fecha: new Date().toISOString() });
  guardarEstado();
  sintomaElegido = null;
  e.target.reset(); $('sin-int-val').textContent = '5';
  renderSintomas(); toast('Síntoma registrado');
});

/* =========================================================
   10. GUÍA NUTRICIONAL
   ========================================================= */
const SEMAFORO = { 1: '🟢 Bajo', 2: '🟡 Medio', 3: '🔴 Alto' };

/** Quita tildes y pasa a minúsculas para buscar sin errores. */
const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function recomendacion(a) {
  const max = Math.max(a.k, a.na, a.p);
  if (max === 3) return 'Consumir con moderación y según su plan.';
  if (max === 2) return 'Puede incluirse en porciones controladas.';
  return 'Opción generalmente adecuada en dietas renales.';
}

function renderNutricion() {
  const q = normalizar($('nut-buscar').value || '');
  const lista = ALIMENTOS.filter(a => normalizar(a.nombre).includes(q));
  $('nut-resultados').innerHTML = lista.length ? lista.map(a => `
    <article class="card food">
      <h3>${a.nombre} <small class="hint">(${a.porcion})</small></h3>
      <div class="nutrients">
        <span>Potasio<br>${SEMAFORO[a.k]}</span>
        <span>Sodio<br>${SEMAFORO[a.na]}</span>
        <span>Fósforo<br>${SEMAFORO[a.p]}</span>
      </div>
      <p class="hint">Proteína: ${SEMAFORO[a.prot]} · ${recomendacion(a)}</p>
    </article>`).join('')
    : '<p class="hint">No encontramos ese alimento. Pregunte a su nutricionista renal.</p>';
}
RENDERS.nutricion = renderNutricion;
$('nut-buscar').addEventListener('input', renderNutricion);

/* =========================================================
   11. LABORATORIO
   ========================================================= */
function renderLaboratorio() {
  const sel = $('lab-test');
  if (!sel.options.length) {
    sel.innerHTML = Object.entries(ANALISIS).map(([n, d]) => `<option value="${n}">${n} (${d.unidad})</option>`).join('');
  }
  const lista = [...state.laboratorio].sort((a, b) => b.fecha.localeCompare(a.fecha));
  pintarLista($('lab-lista'), lista, r => {
    const ref = ANALISIS[r.test];
    const fuera = r.valor < ref.min || r.valor > ref.max;
    return `<li><span><strong>${r.test}</strong>: ${r.valor} ${ref.unidad}
      <span class="badge ${fuera ? 'warn' : 'ok'}">${fuera ? 'Fuera del rango general' : 'En rango general'}</span>
      <br><small>${ref.info} Ref. general: ${ref.min}–${ref.max}. Su médico interpreta este valor.</small></span>
      <span class="hint">${r.fecha}</span></li>`;
  }, 'Aún no registró análisis');
}
RENDERS.laboratorio = renderLaboratorio;

$('form-lab').addEventListener('submit', e => {
  e.preventDefault();
  state.laboratorio.push({ id: uid(), test: $('lab-test').value, valor: Number($('lab-valor').value), fecha: $('lab-fecha').value });
  guardarEstado(); $('lab-valor').value = ''; renderLaboratorio(); toast('Análisis guardado');
});

/* =========================================================
   12. ASISTENTE IA EDUCATIVO (con guardarraíles)
   ========================================================= */
const AVISO_IA = 'Consulte siempre las indicaciones de su nefrólogo.';

/**
 * Motor de respuestas local. Orden de prioridad:
 * 1) Posible urgencia → derivar a emergencias (sin indicaciones clínicas).
 * 2) Pedido de diagnóstico/prescripción → rechazar con amabilidad.
 * 3) Buscar tema en la base de conocimiento.
 * 4) Respuesta por defecto.
 */
function responderIA(pregunta) {
  const q = normalizar(pregunta);

  if (PALABRAS_URGENCIA.some(p => q.includes(normalizar(p)))) {
    return { texto: 'Lo que describe puede requerir atención inmediata. Si se siente en peligro, llame ahora a su servicio de emergencias local o contacte a su centro de diálisis. RENALIA no puede evaluar urgencias.', fuente: 'Protocolo de seguridad RENALIA' };
  }
  if (PALABRAS_PROHIBIDAS.some(p => q.includes(normalizar(p)))) {
    return { texto: 'No puedo diagnosticar, indicar dosis ni cambiar su tratamiento. Esa decisión corresponde a su nefrólogo. Sí puedo explicarle qué es un medicamento o un análisis en términos generales.', fuente: 'Política de IA segura RENALIA' };
  }
  const tema = CONOCIMIENTO.find(c => c.claves.some(k => q.includes(normalizar(k))));
  if (tema) return { texto: `${tema.respuesta}\n\n${AVISO_IA}`, fuente: tema.fuente };

  return { texto: `Todavía no tengo información sobre eso. Puedo explicarle temas como fósforo, potasio, sodio, líquidos, peso seco, fístula, anemia o trasplante.\n\n${AVISO_IA}`, fuente: null };
}

function renderAsistente() {
  if (!state.chat.length) {
    state.chat.push({ rol: 'ai', texto: `Hola ${state.perfil.nombre}. Soy el asistente educativo de RENALIA. ¿Qué le gustaría entender hoy?`, fuente: null });
  }
  $('chat').innerHTML = state.chat.map(m =>
    `<div class="msg ${m.rol}">${esc(m.texto)}${m.fuente ? `<span class="src">Fuente: ${esc(m.fuente)}</span>` : ''}</div>`).join('');
  $('chat').scrollTop = $('chat').scrollHeight;

  $('chat-sugerencias').innerHTML = ['¿Qué significa tener fósforo alto?', '¿Cómo controlo la sed?', '¿Qué es el peso seco?', 'Cuidados de la fístula']
    .map(s => `<button type="button" class="chip" data-sug="${s}">${s}</button>`).join('');
}
RENDERS.asistente = renderAsistente;

function enviarPregunta(texto) {
  state.chat.push({ rol: 'user', texto });
  const r = responderIA(texto);
  state.chat.push({ rol: 'ai', texto: r.texto, fuente: r.fuente });
  state.chat = state.chat.slice(-40);    // guardamos solo los últimos 40 mensajes
  guardarEstado();
  renderAsistente();
}

$('form-chat').addEventListener('submit', e => {
  e.preventDefault();
  const texto = $('chat-input').value.trim();
  if (texto) enviarPregunta(texto);
  $('chat-input').value = '';
});

$('chat-sugerencias').addEventListener('click', e => {
  if (e.target.dataset.sug) enviarPregunta(e.target.dataset.sug);
});

/* =========================================================
   13. PANEL DEL NEFRÓLOGO, EXPORTACIÓN E INFORME
   ========================================================= */
function renderMedico() {
  const pacientes = PACIENTES_DEMO;
  const media = Math.round(pacientes.reduce((s, p) => s + p.adherencia, 0) / pacientes.length);
  const conAlertas = pacientes.filter(p => p.alertas > 0).length;
  $('medico-kpis').innerHTML = `
    <article class="card stat"><h2>Pacientes activos</h2><p class="big">${pacientes.length}</p></article>
    <article class="card stat"><h2>Adherencia media</h2><p class="big">${media} %</p></article>
    <article class="card stat"><h2>Con alertas</h2><p class="big">${conAlertas}</p></article>`;

  const clase = v => v >= 85 ? 'ok' : v >= 70 ? 'warn' : 'bad';
  $('medico-tabla').innerHTML = pacientes.map(p => `
    <tr><td>${p.nombre}</td><td>${p.trat}</td>
      <td><span class="badge ${clase(p.adherencia)}">${p.adherencia} %</span></td>
      <td>${p.ganancia === null ? '—' : p.ganancia + ' kg'}</td>
      <td>${p.alertas}</td></tr>`).join('');
}
RENDERS.medico = renderMedico;

/** Genera un archivo CSV con todos los registros y lo descarga. */
function exportarCSV() {
  const filas = [['tipo', 'fecha', 'valor', 'detalle']];
  state.pesos.forEach(w => filas.push(['peso', w.fecha, w.valor, w.tipo]));
  state.liquidos.forEach(l => filas.push(['liquido', l.fecha, l.ml, l.tipo]));
  state.presion.forEach(b => filas.push(['presion', b.fecha, `${b.sis}/${b.dia}`, b.pulso ?? '']));
  state.glucemia.forEach(g => filas.push(['glucemia', g.fecha, g.valor, 'mg/dl']));
  state.sintomas.forEach(s => filas.push(['sintoma', s.fecha, s.intensidad, s.tipo]));
  state.laboratorio.forEach(r => filas.push(['laboratorio', r.fecha, r.valor, r.test]));

  const csv = filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `renalia_${claveDia(new Date())}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Abre una ventana con un resumen imprimible (o guardable como PDF). */
function generarInforme() {
  const p = state.perfil;
  const desde = new Date(); desde.setDate(desde.getDate() - 7);
  const pesos7 = state.pesos.filter(w => new Date(w.fecha) >= desde);
  const mediaPeso = pesos7.length ? (pesos7.reduce((s, w) => s + w.valor, 0) / pesos7.length).toFixed(1) : '—';
  const bp = ultimo(state.presion);
  const sint = state.sintomas.filter(s => new Date(s.fecha) >= desde);

  const v = window.open('', '_blank');
  if (!v) { toast('Permita ventanas emergentes para ver el informe'); return; }
  v.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Informe RENALIA</title>
    <style>body{font-family:system-ui;padding:2rem;max-width:700px;margin:auto}h1{color:#0b6e6e}td,th{padding:.4rem;border-bottom:1px solid #ddd;text-align:left}</style></head><body>
    <h1>Informe RENALIA</h1>
    <p><strong>Paciente:</strong> ${esc(p.nombre)} · <strong>Tratamiento:</strong> ${p.tratamiento} · <strong>Fecha:</strong> ${new Date().toLocaleDateString('es')}</p>
    <table><tr><th>Indicador (últimos 7 días)</th><th>Valor</th></tr>
      <tr><td>Peso medio</td><td>${mediaPeso} kg (peso seco: ${p.pesoSeco ?? '—'} kg)</td></tr>
      <tr><td>Líquidos hoy</td><td>${totalLiquidosHoy()} / ${p.limiteLiquidos} ml</td></tr>
      <tr><td>Última presión</td><td>${bp ? bp.sis + '/' + bp.dia + ' mmHg' : '—'}</td></tr>
      <tr><td>Síntomas registrados</td><td>${sint.length ? sint.map(s => esc(s.tipo) + ' (' + s.intensidad + '/10)').join(', ') : 'Ninguno'}</td></tr>
    </table>
    <p style="color:#666;font-size:.85rem">Datos registrados por el paciente. Documento informativo, no constituye diagnóstico.</p>
    <script>window.print()<\/script></body></html>`);
  v.document.close();
}

$('btn-csv').addEventListener('click', exportarCSV);
$('btn-informe').addEventListener('click', generarInforme);

/* =========================================================
   14. PERFIL
   ========================================================= */
function renderPerfil() {
  const p = state.perfil;
  $('pf-nombre').value = p.nombre;
  $('pf-trat').value = p.tratamiento;
  $('pf-seco').value = p.pesoSeco ?? '';
  $('pf-liq').value = p.limiteLiquidos;
}
RENDERS.perfil = renderPerfil;

$('form-perfil').addEventListener('submit', e => {
  e.preventDefault();
  state.perfil = {
    nombre: $('pf-nombre').value.trim(),
    tratamiento: $('pf-trat').value,
    pesoSeco: Number($('pf-seco').value) || null,
    limiteLiquidos: Number($('pf-liq').value) || 1200
  };
  guardarEstado(); toast('Perfil actualizado');
});

$('btn-reset').addEventListener('click', () => {
  if (!confirm('Se borrarán todos sus registros de este dispositivo. ¿Continuar?')) return;
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* sin almacenamiento */ }
  state = crearEstadoDemo();
  state.pesos = []; state.liquidos = []; state.presion = []; state.tomas = []; state.chat = [];
  guardarEstado(); navegar('inicio'); toast('Datos borrados');
});

/* =========================================================
   15. ACCESIBILIDAD: TAMAÑO DE LETRA
   ========================================================= */
const TAMANOS = [18, 21, 24];
let tamanoIdx = 0;
$('btn-text-size').addEventListener('click', () => {
  tamanoIdx = (tamanoIdx + 1) % TAMANOS.length;
  document.documentElement.style.setProperty('--font-base', `${TAMANOS[tamanoIdx]}px`);
  toast(`Tamaño de letra: ${['normal', 'grande', 'muy grande'][tamanoIdx]}`);
});

/* =========================================================
   16. ARRANQUE
   ========================================================= */
let state = cargarEstado();
guardarEstado();
navegar(location.hash.slice(1) && RENDERS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio');
setInterval(() => { if ($('view-inicio').classList.contains('active')) renderInicio(); }, 60000);

/* Lo que convierte la página en una app: instalación, uso sin internet,
   botón "atrás" del celular y pantalla encendida durante el rezo guiado. */
const ver = id => document.getElementById(id);
const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// 1. Sin internet
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('Sin modo offline:', e.message));

// 2. Botón de instalar. Si el navegador ofrece instalar, abre su aviso; si no, muestra los pasos.
let pedido = null;
if (instalada) ver('instalar').hidden = true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
addEventListener('appinstalled', () => { pedido = null; ver('ayuda').close(); ver('instalar').hidden = true; });
const esApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const PASOS_INSTALAR = {
  android: ['Celular Android', ['Abrí esta página en Chrome.', 'Tocá los tres puntos ⋮ de arriba a la derecha.', 'Elegí "Instalar app" o "Agregar a la pantalla principal".']],
  apple: ['iPhone o iPad', ['Abrí esta página en Safari.', 'Tocá el botón Compartir (el cuadrado con la flecha hacia arriba).', 'Elegí "Agregar a inicio".']],
  compu: ['Computadora', ['Abrí esta página en Edge o Chrome.', 'En la barra de la dirección, a la derecha, hacé clic en el ícono de instalar, al lado de la estrella.', 'Confirmá con "Instalar".']]
};
const mio = esApple ? 'apple' : /Android/.test(navigator.userAgent) ? 'android' : 'compu';
ver('pasos').innerHTML = [mio, ...Object.keys(PASOS_INSTALAR).filter(k => k !== mio)].map(k =>
  `<h3>${PASOS_INSTALAR[k][0]}</h3><ol>${PASOS_INSTALAR[k][1].map(x => `<li>${x}</li>`).join('')}</ol>`).join('') +
  '<p>Si abriste el enlace desde WhatsApp, Instagram o Facebook, copialo y pegalo en Chrome o Safari.</p><button class="otro" id="copiar">Copiar enlace</button>' +
  '<p>Si ya la instalaste, buscá el ícono "Rosario" entre tus aplicaciones.</p>';
ver('copiar').onclick = async () => {
  try { await navigator.clipboard.writeText(location.origin + location.pathname); ver('copiar').textContent = 'Enlace copiado'; }
  catch { ver('copiar').textContent = 'No se pudo: copialo de la barra de arriba'; }
};
ver('instalar').onclick = async () => {
  if (!pedido) return ver('ayuda').showModal();
  const p = pedido; pedido = null;
  await p.prompt();
};
ver('cerrarAyuda').onclick = () => ver('ayuda').close();

// 3. "Atrás" vuelve a la portada en lugar de cerrar la app
const historial = () => {
  if (E.paso >= 0 && !history.state?.rezando) history.pushState({ rezando: true }, '');
  else if (E.paso < 0 && history.state?.rezando) history.back();
};
mudar.push(historial);
addEventListener('popstate', () => {
  if (ver('libro').open) ver('libro').close();
  if (E.paso >= 0 && !history.state?.rezando) inicio();
});

// 4. La pantalla no se apaga mientras el rezo guiado avanza solo
let traba = null;
const pantalla = async () => {
  const hace_falta = E.guiado && !document.hidden;
  try {
    if (hace_falta && (!traba || traba.released)) traba = await navigator.wakeLock?.request('screen');
    else if (!hace_falta && traba) { const t = traba; traba = null; await t.release(); }
  } catch { traba = null; }
};
ver('solo').addEventListener('click', pantalla);
document.addEventListener('visibilitychange', pantalla);
mudar.push(pantalla);

// 5. Accesos directos del ícono: "Rezar" y "Solo meditaciones"
const accion = new URLSearchParams(location.search).get('ir');
if (accion) {
  history.replaceState(null, '', location.pathname);
  if (accion === 'rezar') ver('rezar').click();
  if (accion === 'meditar') ver('meditar').click();
}

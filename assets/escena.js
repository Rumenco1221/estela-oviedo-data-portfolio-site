// Escena 3D del portafolio: los mismos 1.500 cubos forman un gráfico distinto en cada sección.
// Cada sección tiene un ".hueco": el dibujo se encuadra ahí, así nunca tapa el texto.
import * as THREE from "three";
import { RoundedBoxGeometry } from "./lib/RoundedBoxGeometry.js";

const N = 1500, P = 0.32;                         // cantidad de cubos y distancia entre ellos
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lienzo = document.getElementById("escena"), rotulos = document.getElementById("rotulos");
const C = { blanco: "#ffffff", cielo: "#8fd0ff", medio: "#5f8bff", hondo: "#2f55ea", sol: "#ffe62e" };
const COLOR = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, new THREE.Color(v)]));

let render;
try { render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (e) { document.documentElement.classList.add("sin3d"); throw e; }
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;
render.toneMapping = THREE.NeutralToneMapping;
document.getElementById("pista").hidden = false;

const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(26, 1, 1, 200), grupo = new THREE.Group();
escena.add(grupo, new THREE.HemisphereLight("#ffffff", "#9db4ff", 2.5));
const sol = new THREE.DirectionalLight("#fff8e8", 2.7);
sol.position.set(-7, 15, 9); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 45 });
escena.add(sol);
const piso = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: "#050d3a", opacity: 0.42 }));
piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; escena.add(piso);

const cubos = new THREE.InstancedMesh(new RoundedBoxGeometry(0.3, 0.3, 0.3, 2, 0.045), new THREE.MeshStandardMaterial({ roughness: 0.42 }), N);
cubos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3);
cubos.castShadow = cubos.receiveShadow = true; cubos.frustumCulled = false; grupo.add(cubos);

/* ——— Azar repetible, para que cada visita se vea igual ——— */
let semilla = 7;
const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
const entre = (a, b) => a + (b - a) * azar();
const EJES = Array.from({ length: N }, () => new THREE.Vector3(entre(-1, 1), entre(-1, 1), entre(-1, 1)).normalize());
const RITMO = Array.from({ length: N }, () => azar());

/* ——— Formas. Cada una devuelve hasta N cubos {x,y,z, c:color, g:giro, s:tamaño, p:proyecto} ——— */
const bloque = (r, x, z, nx, nz, ny, color, y0 = 0, extra = {}) => {
  for (let y = 0; y < ny; y++) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++)
    r.push({ x: x + (i - (nx - 1) / 2) * P, y: y0 + (y + 0.5) * P, z: z + (k - (nz - 1) / 2) * P, c: typeof color === "function" ? color(i, y, k) : color, ...extra });
};
let proyectos = [], areas = [];
const FORMAS = {
  caos() {
    return { ancho: 12.5, alto: 9.8, giro: 0, alza: 0.2, cubos: Array.from({ length: N }, () => {
      const a = entre(0, 6.283), r = Math.sqrt(azar()) * 5.2;
      return { x: Math.cos(a) * r, y: 0.3 + azar() ** 1.4 * 7, z: Math.sin(a) * r, g: entre(1, 6), c: ["blanco", "cielo", "medio", "hondo"][(azar() * 4) | 0] };
    }) };
  },
  // Datos sueltos a la izquierda que se vuelven un gráfico que crece
  datos() {
    const r = [], alturas = [5, 7, 6, 9, 8, 11, 10, 14, 13, 18];
    [1, 0.78, 0.58].forEach((f, k) => alturas.forEach((h, i) =>
      bloque(r, (i - 4.5) * 0.95 + 0.7, k * 0.95 - 1.1, 2, 2, Math.round(h * f), i === 9 && k === 0 ? "sol" : ["blanco", "cielo", "medio"][k])));
    while (r.length < N) {
      const d = azar() ** 1.3, x = -4.4 - d * 2.3 + entre(-0.4, 0.4), atras = r.length % 3 === 0;
      r.push(atras ? { x: entre(-6, 5.6), y: 0.16, z: 1.9 + azar() ** 1.6 * 1.7, g: entre(0, 6), plano: 1, c: azar() < 0.5 ? "cielo" : "medio" }
        : { x, y: 0.16 + azar() ** 4 * 1.6, z: entre(-2.2, 2.8), g: entre(0, 6), plano: azar() < 0.7 ? 1 : 0, c: ["blanco", "cielo", "medio", "hondo"][(azar() * 4) | 0] });
    }
    return { ancho: 13.6, alto: 8.4, centro: 2.35, giro: -0.42, alza: 0.34, cubos: r };
  },
  // Gráfico real: una columna por área, un bloque de 64 cubos por proyecto
  areas() {
    const r = [], pines = [], cols = areas.length, sep = 1.28 + 0.52;
    const lado = proyectos.length * 64 <= N ? 4 : 3;
    areas.forEach((a, i) => {
      const x = (i - (cols - 1) / 2) * sep, suyos = proyectos.map((p, n) => [p, n]).filter(([p]) => p.area === a);
      suyos.forEach(([, n], piso) => bloque(r, x, 0, lado, lado, lado, ["blanco", "cielo"][piso % 2], piso * (lado * P + 0.07), { p: n }));
      pines.push({ x, y: suyos.length * (lado * P + 0.07) + 0.62, z: 0, t: String(suyos.length), num: 1, area: a });
    });
    const alto = Math.max(...pines.map((p) => p.y), 3);
    return { ancho: cols * sep + 1, alto: alto + 1.9, giro: -0.3, alza: 0.26, cubos: r, pines };
  },
  // La escalera: el recorrido de la administración a los datos
  camino() {
    const r = [], pines = [], pasos = ["Administración", "Marketing digital", "Data Analytics", "Mi primer rol"];
    pasos.forEach((t, i) => {
      const x = (i - 1.5) * 6 * P, h = (i + 1) * 3;
      bloque(r, x, 0, 6, 6, h, (a, y) => (y === h - 1 ? (i === 3 ? "sol" : "blanco") : ["hondo", "medio", "cielo", "cielo"][i]));
      pines.push({ x, y: h * P + (i === 3 ? 2 : 0.55), z: 0, t, sol: i === 3 });
    });
    bloque(r, 1.5 * 6 * P, 0, 3, 3, 3, "sol", 12 * P + 0.35, { flota: 1 });
    return { ancho: 10.2, alto: 7.2, giro: -0.5, alza: 0.32, cubos: r, pines };
  },
  // Un modelo estrella de verdad: la tabla de hechos al centro y sus dimensiones conectadas
  modelo() {
    const r = [], pines = [{ x: 0, y: 2.3, z: 0, t: "Datos y BI", sol: 1 }];
    bloque(r, 0, 0, 9, 8, 4, (i, y) => (y === 3 ? "sol" : "blanco"));
    [["SQL", -4.3, -2.9], ["Código", 4.3, -2.9], ["IA", -4.3, 2.9], ["Negocio", 4.3, 2.9]].forEach(([t, x, z], n) => {
      bloque(r, x, z, 8, 6, 3, (i, y) => (y === 2 ? "blanco" : "cielo"));
      pines.push({ x, y: 1.75, z, t });
      for (let i = 0; i < 42; i++) r.push({ x: 0, y: 0.22, z: 0, s: 0.55, c: n % 2 ? "cielo" : "blanco", viaje: [x, z, i / 42, n] });
    });
    return { ancho: 13, alto: 7, giro: -0.32, alza: 0.55, cubos: r, pines };
  },
  // EO.
  contacto() {
    const r = [], L = { E: ["11111", "1", "1", "1111", "1", "1", "11111"], O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"] }, u = 3 * P;
    [["E", 0], ["O", 6]].forEach(([l, x0]) => L[l].forEach((f, y) => [...f].forEach((v, x) => {
      if (v === "1") bloque(r, (x + x0 - 6) * u, 0, 3, 3, 3, (a, b, k) => (k === 2 ? "blanco" : "cielo"), (6 - y) * u);
    })));
    bloque(r, 6 * u, 0, 3, 3, 3, "sol");
    return { ancho: 13.6, alto: 8, giro: -0.38, alza: 0.16, cubos: r };
  }
};

/* ——— Estado de cada cubo ——— */
const de = new Float32Array(N * 3), a = new Float32Array(N * 3), va = new Float32Array(N * 3);
const giroDe = new Float32Array(N), giroA = new Float32Array(N), giroVa = new Float32Array(N);
const tamDe = new Float32Array(N), tamA = new Float32Array(N), tamVa = new Float32Array(N);
const demora = new Float32Array(N), plano = new Uint8Array(N), saca = new Float32Array(N), tinte = Array.from({ length: N }, () => new THREE.Color("#fff"));
let forma = null, datos = null, reloj = 9, activo = -1, area = "Todos", pines = [];

function cambiar(nombre) {
  forma = nombre; datos = FORMAS[nombre]();
  const lista = datos.cubos;
  for (let i = 0; i < N; i++) {
    const c = lista[i], j = i * 3;
    de[j] = va[j]; de[j + 1] = va[j + 1]; de[j + 2] = va[j + 2];
    giroDe[i] = giroVa[i]; tamDe[i] = tamVa[i];
    if (c) { a[j] = c.x; a[j + 1] = c.y; a[j + 2] = c.z; giroA[i] = c.g || 0; tamA[i] = c.s || 1; plano[i] = c.plano || 0; }
    else { a[j] = va[j] * 1.1; a[j + 1] = 0.1; a[j + 2] = va[j + 2] * 1.1; giroA[i] = 0; tamA[i] = 0; plano[i] = 0; }
    demora[i] = RITMO[i] * 0.45 + (c ? c.y * 0.05 : 0);
  }
  reloj = quieto ? 9 : 0;
  pintar();
  rotulos.textContent = "";
  pines = (datos.pines || []).map((p) => {
    const b = document.createElement("b"); b.textContent = p.t;
    if (p.num) b.className = "num"; if (p.sol) b.className = "sol";
    rotulos.append(b); return { ...p, b };
  });
}
function pintar() {
  datos.cubos.forEach((c, i) => {
    if (i >= N) return;
    const p = c.p === undefined ? null : proyectos[c.p];
    tinte[i].copy(COLOR[p && c.p === activo ? "sol" : p && area !== "Todos" && p.area !== area ? "hondo" : c.c]);
  });
}

/* ——— Encuadre: el hueco de la sección actual manda ——— */
const huecos = [...document.querySelectorAll("section")].map((s) => ({ s, h: s.querySelector(".hueco"), f: s.dataset.escena }));
let W = 1, H = 1, densidad = Math.min(devicePixelRatio, 1.75), seccion = null;
const vista = { x: null, y: 0, d: 30, giro: 0, alza: 0.3, medio: 3 };
function medir() {
  W = lienzo.clientWidth; H = lienzo.clientHeight;
  render.setPixelRatio(densidad); render.setSize(W, H, false);
  camara.aspect = W / H; camara.updateProjectionMatrix();
}
addEventListener("resize", medir);
const enlaces = [...document.querySelectorAll("nav a")];
function elegir() {
  let mejor = huecos[0], max = -1;
  for (const o of huecos) {
    const r = o.s.getBoundingClientRect(), v = Math.min(r.bottom, H) - Math.max(r.top, 0);
    if (v > max) { max = v; mejor = o; }
  }
  if (mejor === seccion) return;
  seccion = mejor;
  document.body.dataset.escena = mejor.f;
  enlaces.forEach((e) => (e.hash === "#" + mejor.s.id ? e.setAttribute("aria-current", "true") : e.removeAttribute("aria-current")));
  if (listo) cambiar(mejor.f);
}

/* ——— Puntero ——— */
const raton = { x: 0, y: 0, px: 0, py: 0, encima: false }, rayo = new THREE.Raycaster(), punto = new THREE.Vector2();
addEventListener("pointermove", (e) => {
  raton.x = (e.clientX / innerWidth) * 2 - 1; raton.y = (e.clientY / innerHeight) * 2 - 1;
  raton.cx = e.clientX; raton.cy = e.clientY; raton.encima = !!e.target.closest?.(".hueco") && e.pointerType === "mouse";
});
const tocar = (x, y) => {
  punto.set((x / W) * 2 - 1, 1 - (y / H) * 2); rayo.setFromCamera(punto, camara);
  cubos.computeBoundingSphere();
  return rayo.intersectObject(cubos)[0]?.instanceId ?? -1;
};
let vuelta = 0;
document.querySelectorAll(".hueco.toca").forEach((h) => h.addEventListener("click", (e) => {
  if (forma === "areas") {
    const p = datos.cubos[tocar(e.clientX, e.clientY)]?.p;
    if (p === undefined) return;
    let c = document.querySelector(`.card[data-i="${p}"]`);
    if (!c) { document.querySelector('#filters [data-area="Todos"]').click(); c = document.querySelector(`.card[data-i="${p}"]`); }
    c.scrollIntoView({ block: "center" });
  } else { const f = seccion.f; cambiar("caos"); clearTimeout(vuelta); vuelta = setTimeout(() => { if (seccion.f === f) cambiar(f); }, 1500); }
}));

addEventListener("proyectos", (e) => ponerProyectos(e.detail));
addEventListener("proyecto-activo", (e) => { activo = e.detail; if (forma === "areas") pintar(); });
addEventListener("area", (e) => { area = e.detail; if (forma === "areas") pintar(); });
function ponerProyectos(l) {
  proyectos = l; areas = [...new Set(l.map((p) => p.area))];
  const cuantos = (x) => l.filter((p) => p.area === x).length;
  areas.sort((x, y) => cuantos(y) - cuantos(x)); if (forma === "areas") cambiar("areas");
}

/* ——— Cuadro a cuadro ——— */
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Vector3(), S = new THREE.Vector3(), V = new THREE.Vector3(), COL = new THREE.Color(), ARRIBA = new THREE.Vector3(0, 1, 0);
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function mover(dt, t) {
  elegir(); reloj += dt;
  const k = quieto ? 1 : 1 - Math.exp(-dt * 4), kc = quieto ? 1 : 1 - Math.exp(-dt * 7);
  const r = seccion.h.getBoundingClientRect(), tan = Math.tan((camara.fov * Math.PI) / 360);
  const d = Math.max((datos.alto * H) / r.height, (datos.ancho * H) / r.width) / (2 * tan), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const centro = datos.centro ?? datos.alto * 0.42;               // altura que queda en el medio del hueco
  if (vista.x === null) Object.assign(vista, { x: cx, y: cy, d, giro: datos.giro, alza: datos.alza, medio: centro });
  // El dibujo acompaña al texto al desplazar, y se desliza cuando cambia de sección
  const pegado = seccion.antes !== undefined && Math.abs(vista.y - seccion.antes) < 60 && Math.abs(vista.x - cx) < 60;
  if (pegado) { vista.y += cy - seccion.antes; }
  vista.x += (cx - vista.x) * k; vista.y += (cy - vista.y) * k; vista.d += (d - vista.d) * k;
  seccion.antes = cy; for (const o of huecos) if (o !== seccion) o.antes = undefined;
  vista.giro += (datos.giro - vista.giro) * k; vista.alza += (datos.alza - vista.alza) * k; vista.medio += (centro - vista.medio) * k;
  raton.px += (raton.x - raton.px) * k; raton.py += (raton.y - raton.py) * k;
  const vaiven = quieto ? 0 : 1, g = vista.giro + raton.px * 0.22 * vaiven + Math.sin(t * 0.35) * 0.07 * vaiven, al = vista.alza + raton.py * 0.07 * vaiven, medio = vista.medio;
  grupo.rotation.y = g;
  camara.position.set(0, medio + Math.sin(al) * vista.d, Math.cos(al) * vista.d); camara.lookAt(0, medio, 0);
  camara.setViewOffset(W, H, W / 2 - vista.x, H / 2 - vista.y, W, H); camara.updateMatrixWorld();

  const lista = datos.cubos;
  for (let i = 0; i < N; i++) {
    const j = i * 3, c = lista[i], u = Math.min(1, Math.max(0, (reloj - demora[i]) / 1.15)), e = suave(u), arco = Math.sin(u * Math.PI);
    let x = a[j], y = a[j + 1], z = a[j + 2];
    if (c?.viaje) {                                   // cubitos que viajan entre las tablas del modelo
      const f = (c.viaje[2] + t * 0.07 * vaiven) % 1; x = c.viaje[0] * f; z = c.viaje[1] * f;
    } else if (c?.flota) y += (0.5 + Math.sin(t * 1.6) * 0.14) * vaiven;
    if (forma === "caos") y += Math.sin(t * 1.3 + RITMO[i] * 9) * 0.12;
    const meta = c?.p !== undefined && c.p === activo && forma === "areas" ? 1 : 0;
    saca[i] += (meta - saca[i]) * k;
    va[j] = de[j] + (x - de[j]) * e; va[j + 1] = de[j + 1] + (y - de[j + 1]) * e + arco * (0.8 + RITMO[i] * 1.6) * (reloj < 9 ? 1 : 0); va[j + 2] = de[j + 2] + (z - de[j + 2]) * e;
    giroVa[i] = giroDe[i] + (giroA[i] - giroDe[i]) * e + (forma === "caos" ? dt * 0.4 : 0);
    tamVa[i] = tamDe[i] + (tamA[i] - tamDe[i]) * e;
    T.set(va[j], va[j + 1], va[j + 2] + saca[i] * 0.55);
    Q.setFromAxisAngle(plano[i] && u >= 1 ? ARRIBA : plano[i] ? S.copy(EJES[i]).lerp(ARRIBA, e).normalize() : EJES[i], giroVa[i] + arco * 3 * (RITMO[i] - 0.5));
    cubos.setMatrixAt(i, M.compose(T, Q, S.setScalar(Math.max(tamVa[i], 0.0001))));
    COL.fromArray(cubos.instanceColor.array, j).lerp(tinte[i], kc).toArray(cubos.instanceColor.array, j);
  }
  cubos.instanceMatrix.needsUpdate = cubos.instanceColor.needsUpdate = true;
  grupo.updateMatrixWorld();

  for (const p of pines) {
    V.set(p.x, p.y, p.z).applyMatrix4(grupo.matrixWorld).project(camara);
    const sx = ((V.x + 1) / 2) * W, sy = ((1 - V.y) / 2) * H, activaCol = p.area && (p.area === area || proyectos[activo]?.area === p.area);
    p.b.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%)`;
    p.b.classList.toggle("ver", reloj > 1.1 && sy > 76 && sy < H - 10);
    if (p.num) p.b.style.color = activaCol ? C.sol : "";
  }
}

let listo = false, previo = 0, lento = 16, n = 0;
function vivir(ms) {
  requestAnimationFrame(vivir);
  if (escenaApi.parar) return;
  const dt = Math.min(0.05, (ms - previo) / 1000 || 0.016); previo = ms;
  if (++n > 90) { lento += (dt * 1000 - lento) * 0.03; if (lento > 28 && densidad > 0.8 && n % 60 === 0) { densidad *= 0.84; medir(); } }
  mover(dt, ms / 1000); render.render(escena, camara);
}
const escenaApi = (window.escenaApi = { parar: false, cambiar, info: () => ({ densidad, lento, forma }), avanzar(s = 3, t0 = 5) { for (let i = 0; i < s * 20; i++) mover(0.05, t0 + i * 0.05); render.render(escena, camara); } });

if (window.PROYECTOS) { ponerProyectos(window.PROYECTOS); activo = window.ESTADO["proyecto-activo"] ?? -1; area = window.ESTADO.area ?? "Todos"; }
medir();
// Al entrar: primero el desorden, después el gráfico
cambiar("caos"); reloj = 9; mover(0.016, 0); listo = true;
for (let i = 0; i < N; i++) tinte[i].toArray(cubos.instanceColor.array, i * 3);
setTimeout(() => cambiar(seccion.f), quieto ? 0 : 750);
document.fonts.ready.then(medir);
requestAnimationFrame(vivir);

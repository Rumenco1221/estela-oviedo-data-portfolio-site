// Escena 3D del portafolio: los mismos 1.500 cubos forman un gráfico distinto en cada sección.
// Cada sección tiene un ".hueco": el dibujo se encuadra ahí, así nunca tapa el texto.
import * as THREE from "three";
import { RoundedBoxGeometry } from "./lib/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/postprocessing/EffectComposer.js";
import { RenderPass } from "./lib/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./lib/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./lib/postprocessing/OutputPass.js";
import { NEON } from "./neon.js";
import { Telon } from "./telon.js";

const N = 1500, P = 0.32;                         // cantidad de cubos y distancia entre ellos
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lienzo = document.getElementById("escena"), rotulos = document.getElementById("rotulos");
const C = { blanco: "#f2f4ff", cielo: "#22cfff", medio: "#7a4dff", hondo: "#33208f", rosa: "#ff35ab", sol: "#ffe62e" };
const COLOR = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, new THREE.Color(v)]));

let render;
try { render = new THREE.WebGLRenderer({ canvas: lienzo, powerPreference: "high-performance" }); }
catch (e) { document.documentElement.classList.add("sin3d"); throw e; }
render.shadowMap.enabled = true;
render.shadowMap.autoUpdate = false;              // la sombra se rehace cada tres cuadros
render.shadowMap.type = THREE.PCFSoftShadowMap;
render.toneMapping = THREE.NeutralToneMapping;
document.getElementById("pista").hidden = false;

const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(26, 1, 1, 200), grupo = new THREE.Group();
escena.add(grupo, new THREE.HemisphereLight("#ffffff", "#7d5cff", 1.75));
const sol = new THREE.DirectionalLight("#ffffff", 2.3);
sol.position.set(-7, 15, 9); sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 45 });
escena.add(sol);
[["#ff2fa8", -8, 3, 5], ["#16d4ff", 9, 5, 4]].forEach(([c, x, y, z]) => { const l = new THREE.PointLight(c, 48, 40, 1.7); l.position.set(x, y, z); escena.add(l); });

const cubos = new THREE.InstancedMesh(new RoundedBoxGeometry(0.3, 0.3, 0.3, 1, 0.04), new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.12 }), N);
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
      bloque(r, (i - 4.5) * 0.95 + 0.7, k * 0.95 - 1.1, 2, 2, Math.round(h * f), i === 9 && k === 0 ? "sol" : ["cielo", "medio", "rosa"][k])));
    while (r.length < N) {
      const d = azar() ** 1.3, x = -4.4 - d * 2.3 + entre(-0.4, 0.4), atras = r.length % 3 === 0;
      r.push(atras ? { x: entre(-6, 5.6), y: 0.16, z: 1.9 + azar() ** 1.6 * 1.7, g: entre(0, 6), plano: 1, c: ["cielo", "medio", "rosa"][(azar() * 3) | 0] }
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
      suyos.forEach(([, n], piso) => bloque(r, x, 0, lado, lado, lado, ["cielo", "medio"][piso % 2], piso * (lado * P + 0.07), { p: n }));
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
      bloque(r, x, 0, 6, 6, h, (a, y) => (y === h - 1 ? (i === 3 ? "sol" : "blanco") : ["hondo", "medio", "rosa", "cielo"][i]));
      pines.push({ x, y: h * P + (i === 3 ? 3.05 : 0.55), z: 0, t, sol: i === 3 });
    });
    bloque(r, 1.5 * 6 * P, 0, 3, 3, 3, "sol", 12 * P + 0.35, { flota: 1 });
    return { ancho: 11.6, alto: 9.4, centro: 3.4, giro: -0.42, alza: 0.28, cubos: r, pines, portal: [1.5 * 6 * P, 5.15, 0, 1.55] };
  },
  // Un modelo estrella de verdad: la tabla de hechos al centro y sus dimensiones conectadas
  modelo() {
    const r = [], pines = [{ x: 0, y: 2.3, z: 0, t: "Datos y BI", sol: 1 }];
    bloque(r, 0, 0, 9, 8, 4, (i, y) => (y === 3 ? "sol" : "medio"));
    [["SQL", -4.3, -2.9], ["Código", 4.3, -2.9], ["IA", -4.3, 2.9], ["Negocio", 4.3, 2.9]].forEach(([t, x, z], n) => {
      bloque(r, x, z, 8, 6, 3, (i, y) => (y === 2 ? "blanco" : "cielo"));
      pines.push({ x, y: 1.75, z, t });
      for (let i = 0; i < 42; i++) r.push({ x: 0, y: 0.22, z: 0, s: 0.55, c: n % 2 ? "cielo" : "rosa", viaje: [x, z, i / 42, n] });
    });
    return { ancho: 13, alto: 7, giro: -0.32, alza: 0.55, cubos: r, pines };
  },
  // EO.
  contacto() {
    const r = [], L = { E: ["11111", "1", "1", "1111", "1", "1", "11111"], O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"] }, u = 3 * P;
    [["E", 0], ["O", 6]].forEach(([l, x0]) => L[l].forEach((f, y) => [...f].forEach((v, x) => {
      if (v === "1") bloque(r, (x + x0 - 6) * u, 0, 3, 3, 3, (a, b, k) => (k === 2 ? (l === "E" ? "cielo" : "rosa") : "medio"), (6 - y) * u);
    })));
    bloque(r, 6 * u, 0, 3, 3, 3, "sol");
    return { ancho: 13.6, alto: 8, giro: -0.3, alza: 0.14, cubos: r, portal: [2 * u, 3.5 * u, 0, 1.02] };
  }
};

/* ——— Estado de cada cubo ——— */
const de = new Float32Array(N * 3), a = new Float32Array(N * 3), va = new Float32Array(N * 3);
const giroDe = new Float32Array(N), giroA = new Float32Array(N), giroVa = new Float32Array(N);
const tamDe = new Float32Array(N), tamA = new Float32Array(N), tamVa = new Float32Array(N);
const demora = new Float32Array(N), plano = new Uint8Array(N), saca = new Float32Array(N), tinte = Array.from({ length: N }, () => new THREE.Color("#fff"));
let listo = false, forma = null, datos = null, reloj = 9, activo = -1, area = "Todos", pines = [];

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
  if (listo && !quieto) U.uD.value = nombre === "caos" ? 1 : 0.45;           // cada cambio llega con un estallido de color
  portal.pasa = datos.portal ? 1 : 0; if (datos.portal) U.uPortal.value.set(...datos.portal);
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

/* ——— Fondo líquido: vive detrás del dibujo y se apaga hacia el texto para que se lea bien ——— */
const FONDOS = { datos: ["#07041c", 1, 1], areas: ["#04081d", 0.35, 0.7], camino: ["#0c0420", 0.3, 0.8], modelo: ["#030b1c", 0.3, 0.6], contacto: ["#0b031d", 0.8, 1], caos: ["#07041c", 1, 1] };
const U = { uR: { value: 0 }, uAsp: { value: 1 }, uPx: { value: 1 }, uC: { value: new THREE.Vector2() }, uRad: { value: 0.6 }, uBase: { value: new THREE.Color("#07041c") }, uLiq: { value: 1 }, uOla: { value: 1 }, uD: { value: 0 },
  uPortal: { value: new THREE.Vector4(0, 4, 0, 1.5) }, uK: { value: 0 } };
const tela = new Telon(new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false,
  vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}",
  fragmentShader: `varying vec2 v;uniform float uR,uAsp,uRad,uLiq,uOla,uD;uniform vec2 uC;uniform vec3 uBase;${NEON}
  float campo(vec2 p){ float s=0.; for(int i=0;i<7;i++){ float k=float(i),t=uR*.32; vec2 q=uC+uRad*vec2(sin(t*(.7+k*.12)+k*2.1)*1.05,cos(t*(.95-k*.07)+k*1.7)*.85); float r=uRad*(.24+.1*sin(k*3.)); s+=r*r/(dot(p-q,p-q)+.002); } return s; }
  void main(){
    vec2 p=v*vec2(uAsp,1.); float lejos=length(p-uC)/uRad, cerca=smoothstep(2.1,.5,lejos);
    float e=.012,F=campo(p); vec2 g=vec2(campo(p+vec2(e,0.))-F,campo(p+vec2(0.,e))-F)/e;
    float cuerpo=smoothstep(.96,1.06,F); float ras=min(1.,1./max(F,1.)); vec3 n=vec3(-g/(length(g)+.35)*sqrt(ras),sqrt(1.-ras*.98));      // relieve de esfera
    vec3 tinta=neon(p.x*.24+p.y*.2+uR*.035); float brillo=pow(max(dot(n,normalize(vec3(-.4,.65,.7))),0.),22.)*smoothstep(.05,.2,ras), canto=pow(1.-n.z,1.3);
    vec3 col=uBase+tinta*(.05+.05*sin(p.x*1.3+p.y*2.+uR*.3))*cerca;
    col+=(tinta*smoothstep(.2,1.,F)*.10+cuerpo*(tinta*(.10+.30*canto)+brillo*.32))*uLiq*cerca;
    for(int i=0;i<4;i++){ float k=float(i),y=sin(p.x*(1.1+k*.35)+uR*(.45+k*.14)+k*2.)*.3+(k-1.5)*.46; col+=neon(k*.22+p.x*.1+uR*.05)*(.0028/(abs(p.y-y)+.009))*uOla*(.16+.84*cerca); }
    float o=1.-exp(-(1.-uD)*2.6); col+=neon(atan(p.y-uC.y,p.x-uC.x)*.159+uR*.1)*uD*uD*(.16*cerca+exp(-pow((lejos*.5-o)*9.,2.))*.5);
    gl_FragColor=vec4(col*(1.-.3*smoothstep(.8,1.7,length(v))),1.);
  }` }));
escena.add(tela.malla);

/* ——— Portal: el polvo que flota en todo el sitio se vuelve un anillo cuando la sección lo pide ——— */
const NP = innerWidth < 700 ? 3500 : 7000, portal = { pasa: 0 }, gp = new THREE.BufferGeometry();
gp.setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: NP * 3 }, (_, i) => (Math.random() - 0.5) * [26, 15, 14][i % 3] + [0, 4, -3][i % 3]), 3));
gp.setAttribute("q", new THREE.BufferAttribute(Float32Array.from({ length: NP * 4 }, Math.random), 4));
const polvo = new THREE.Points(gp, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec4 q;uniform float uR,uPx,uK,uD;uniform vec4 uPortal;varying vec3 c;${NEON}
  void main(){ vec3 u=position+vec3(sin(uR*.2+q.x*40.),cos(uR*.17+q.y*40.),sin(uR*.13+q.z*40.))*.5; u*=1.+uD*.35*q.x;
    float R=uPortal.w, an=step(q.w,.66), rad=R*mix(.35+1.5*pow(q.y,.7),1.+(q.y-.5)*abs(q.y-.5)*1.1,an);
    float a=uR*(2.1/(.4+rad/R))+(an>.5?q.z*6.2832:floor(q.z*4.)*1.5708+rad/R*1.5+q.x*.5);
    vec3 p=uPortal.xyz+vec3(cos(a)*rad,sin(a)*rad,(q.x-.5)*.35-max(0.,R-rad)*.7); float va=step(q.x,.93), k=smoothstep(q.y*.5,q.y*.5+.5,uK)*va;
    vec4 v=modelViewMatrix*vec4(mix(u,p,k),1.); gl_Position=projectionMatrix*v; float b=.5+.5*sin(uR*(.8+q.y*2.)+q.z*50.);
    c=mix(mix(neon(q.z),vec3(.8,.88,1.),.4)*b*(q.x>.5?.5:0.),neon(a*.159+rad/R*.2)*.75,k); gl_PointSize=uPx*mix(.05+.07*q.w*q.w,.055,k)/-v.z; }`,
  fragmentShader: "varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-r*r*3.4)*step(r,1.),1.);}" }));
polvo.frustumCulled = false; grupo.add(polvo);

/* ——— Rayos: cintas quebradas entre dos puntos, siempre de cara a la cámara ——— */
const RN = 7, RP = 16, cinta = new Float32Array(RN * RP * 18), tono = new Float32Array(RN * RP * 6), vida = new Float32Array(RN), gr = new THREE.BufferGeometry();
gr.setAttribute("position", new THREE.BufferAttribute(cinta, 3)); gr.setAttribute("h", new THREE.BufferAttribute(tono, 1));
const rayos = new THREE.Mesh(gr, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: 2, blending: THREE.AdditiveBlending,
  vertexShader: "attribute float h;varying float v;void main(){v=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying float v;${NEON}void main(){gl_FragColor=vec4(mix(neon(v),vec3(.85,.95,1.),.5)*1.2,1.);}` }));
rayos.frustumCulled = false; grupo.add(rayos);
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), lado = new THREE.Vector3(), ojo = new THREE.Vector3(), punta = (x, y, z) => new THREE.Vector3(x, y, z), al = (x) => (Math.random() - 0.5) * x;
function trazar(n, a, b, w = 0.028) {
  const largo = a.distanceTo(b) || 1, pts = [];
  for (let i = 0; i <= RP; i++) { const f = i / RP, m = Math.sin(f * Math.PI) * largo * 0.13; pts.push(punta(a.x + (b.x - a.x) * f + al(m), a.y + (b.y - a.y) * f + al(m) , a.z + (b.z - a.z) * f + al(m))); }
  ojo.copy(camara.position); grupo.worldToLocal(ojo); const h = Math.random();
  for (let i = 0; i < RP; i++) { const p = pts[i], s = pts[i + 1], j = (n * RP + i) * 18; lado.subVectors(s, p).cross(v1.subVectors(ojo, p)).normalize().multiplyScalar(w * (1 - (i / RP) * 0.55));
    cinta.set([p.x - lado.x, p.y - lado.y, p.z - lado.z, p.x + lado.x, p.y + lado.y, p.z + lado.z, s.x + lado.x, s.y + lado.y, s.z + lado.z, p.x - lado.x, p.y - lado.y, p.z - lado.z, s.x + lado.x, s.y + lado.y, s.z + lado.z, s.x - lado.x, s.y - lado.y, s.z - lado.z], j); tono.fill(h, j / 3, j / 3 + 6); }
}
// De dónde a dónde salta la corriente en cada sección (null: esta vez, ninguno)
const CORRIENTE = {
  datos: () => Math.random() < 0.3 ? [punta(4.7 + al(0.6), 5.8, -1.1), punta(1.5 + al(5), 2.5 + al(1.5), al(2))] : null,
  areas() {
    const c = datos.cubos.find((q) => q.p === activo); if (!c) return null;
    const k = 0.72, x = c.x + 1.5 * P, y = c.y + 1.5 * P, z = 1.5 * P + 0.75, e = (Math.random() * 4) | 0, f = [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]][e];
    return Math.random() < 0.2 ? [punta(x, y + k, z), punta(x + al(4), y + 1.5 + Math.random(), z)] : [punta(x + f[0] * k, y + f[1] * k, z), punta(x + f[2] * k, y + f[3] * k, z)];
  },
  camino() { const [x, y, z, R] = datos.portal, a = Math.random() * 6.283, s = 0.6 + Math.random() * 0.8; return Math.random() < 0.55 ? [punta(x + Math.cos(a) * R, y + Math.sin(a) * R, z), punta(x + Math.cos(a + s) * R, y + Math.sin(a + s) * R, z)] : null; },
  modelo() { const d = [[-4.3, -2.9], [4.3, -2.9], [-4.3, 2.9], [4.3, 2.9]][(Math.random() * 4) | 0]; return Math.random() < 0.75 ? [punta(d[0] * 0.3, 0.9, d[1] * 0.38), punta(d[0] * 0.75, 0.9, d[1] * 0.75)] : null; },
  contacto() { const [x, y, z, R] = datos.portal, a = Math.random() * 6.283; return Math.random() < 0.3 ? [punta(-1.2, 1 + Math.random() * 5, 0.4), punta(0.3, 1 + Math.random() * 5, 0.4)] : Math.random() < 0.4 ? [punta(x + Math.cos(a) * R, y + Math.sin(a) * R, z), punta(x - Math.cos(a) * R, y - Math.sin(a) * R, z)] : null; }
};
function chispas(dt) {
  if (quieto) { rayos.visible = false; return; }
  for (let n = 0; n < RN; n++) if ((vida[n] -= dt) < 0) {
    vida[n] = 0.05 + Math.random() * 0.1; const c = reloj > 1.3 && CORRIENTE[forma]?.();
    if (c) trazar(n, c[0], c[1]); else cinta.fill(0, n * RP * 18, (n + 1) * RP * 18);
  }
  gr.attributes.position.needsUpdate = gr.attributes.h.needsUpdate = true;
}
const comp = new EffectComposer(render, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 })), brillo = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.5, 0.62);
comp.addPass(new RenderPass(escena, camara)); comp.addPass(brillo); comp.addPass(new OutputPass());

/* ——— Encuadre: el hueco de la sección actual manda ——— */
const hola = document.getElementById("hola"), huecos = [...document.querySelectorAll("section[data-escena]")].map((s) => ({ s, h: s.querySelector(".hueco"), f: s.dataset.escena }));
let bajas = 0;                                     // si el equipo no llega, baja la resolución hasta dos veces
let W = 1, H = 1, densidad = Math.min(devicePixelRatio, 1.5), seccion = null;
const vista = { x: null, y: 0, d: 30, giro: 0, alza: 0.3, medio: 3 };
function medir() {
  W = lienzo.clientWidth; H = lienzo.clientHeight;
  render.setPixelRatio(densidad); render.setSize(W, H, false); comp.setPixelRatio(densidad); comp.setSize(W, H);
  brillo.setSize(W * densidad * 0.5, H * densidad * 0.5); tela.medir(W, H, Math.min(0.5, densidad * 0.45));
  U.uAsp.value = W / H; U.uPx.value = (H * densidad) / (2 * Math.tan((camara.fov * Math.PI) / 360));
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

  U.uR.value = quieto ? 4 : t; U.uD.value *= Math.exp(-dt * 2.6); U.uK.value += (portal.pasa - U.uK.value) * (quieto ? 1 : 1 - Math.exp(-dt * 1.8));
  const [base, liq, ola] = FONDOS[forma]; U.uBase.value.lerp(COL.set(base), k); U.uLiq.value += (liq - U.uLiq.value) * k; U.uOla.value += (ola - U.uOla.value) * k;
  U.uC.value.set(((vista.x / W) * 2 - 1) * U.uAsp.value, 1 - (vista.y / H) * 2); U.uRad.value += (Math.min(r.width, r.height) / H * 0.95 - U.uRad.value) * k;
  chispas(dt);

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

let cuadro = 0;
function dibujar() { if (cuadro++ % 3 === 0 || quieto) render.shadowMap.needsUpdate = true; tela.dibujar(render); comp.render(); }
let previo = 0, lento = 16, n = 0;
function vivir(ms) {
  requestAnimationFrame(vivir);
  if (escenaApi.parar) return;
  const dt = Math.min(0.05, (ms - previo) / 1000 || 0.016); previo = ms;
  const tapa = hola.getBoundingClientRect().bottom;          // mientras la apertura tapa todo, acá no se dibuja nada
  document.body.classList.toggle("en-hola", tapa > 60);
  if (tapa >= H * 1.02) return;
  if (!listo && tapa < H * 0.6) { listo = true; elegir(); cambiar(seccion.f); }
  if (++n > 90) { lento += (dt * 1000 - lento) * 0.03; if (lento > 25 && bajas < 2 && n % 60 === 0) { bajas++; densidad *= 0.84; medir(); } }
  mover(dt, ms / 1000); dibujar();
}
const escenaApi = (window.escenaApi = { parar: false, cambiar, info: () => ({ densidad, lento, forma }), avanzar(s = 3, t0 = 5) { if (!listo) { listo = true; elegir(); cambiar(seccion.f); } for (let i = 0; i < s * 20; i++) mover(0.05, t0 + i * 0.05); dibujar(); } });

if (window.PROYECTOS) { ponerProyectos(window.PROYECTOS); activo = window.ESTADO["proyecto-activo"] ?? -1; area = window.ESTADO.area ?? "Todos"; }
medir();
// Al entrar: primero el desorden, después el gráfico
cambiar("caos"); reloj = 9; mover(0.016, 0);
for (let i = 0; i < N; i++) tinte[i].toArray(cubos.instanceColor.array, i * 3);
document.fonts.ready.then(medir);
render.compileAsync(escena, camara).finally(() => requestAnimationFrame(vivir));

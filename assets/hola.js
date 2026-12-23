// Cuatro aperturas "Hola, soy Estela": 1 líquida · 2 eléctrica · 3 portal · 4 combinación (portal + partículas).
// Todo ocurre en la placa de video: cada partícula conoce sus cuatro lugares y el reloj decide en cuál está.
import * as THREE from "three";
import { NEON } from "./neon.js";
import { Telon } from "./telon.js";
import { EffectComposer } from "./lib/postprocessing/EffectComposer.js";
import { RenderPass } from "./lib/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./lib/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./lib/postprocessing/OutputPass.js";
import { TextGeometry } from "./lib/geometries/TextGeometry.js";
import { Font } from "./lib/loaders/FontLoader.js";

const seccion = document.getElementById("hola"), lienzo = seccion.querySelector("canvas");
const entrar = document.getElementById("entrar"), otra = document.getElementById("otra");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TIEMPOS = { 1: [2.5, 5.2], 2: [2.6, 4.6], 3: [6.4, 8], 4: [4.3, 7.6] };   // segundos: explosión y nombre completo
let modo = 4, [ESTALLA, FIN] = TIEMPOS[4];

let render;
try { render = new THREE.WebGLRenderer({ canvas: lienzo, powerPreference: "high-performance" }); }
catch (e) { seccion.classList.add("plano"); throw e; }
render.toneMapping = THREE.NeutralToneMapping;

const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(40, 1, 0.1, 120), mundo = new THREE.Group();
escena.add(mundo);
const U = {
  uT: { value: 0 }, uR: { value: 0 }, uPx: { value: 1 }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uFuerza: { value: 0 },
  uDestello: { value: 0 }, uLetras: { value: 0 }, uAsp: { value: 1 }, uM: { value: 4 }, uE: { value: 4.3 }, uTexto: { value: null }, uCaja: { value: new THREE.Vector2(1, 1) }, uCaja0: { value: new THREE.Vector2() }
};

/* ——— Fondo: esferas de color líquido que se fusionan. En el modo 1 también forman las letras ——— */
const fondo = new Telon(new THREE.ShaderMaterial({
  uniforms: U, depthTest: false, depthWrite: false,
  vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}",
  fragmentShader: `varying vec2 v;uniform float uR,uT,uE,uM,uDestello,uLetras,uAsp,uFuerza;uniform vec2 uCaja,uCaja0;uniform vec3 uMouse;uniform sampler2D uTexto;${NEON}
  float campo(vec2 p){                                                        // cuánto "líquido" hay en cada punto
    float s=0.,b=max(0.,uT-uE),nace=smoothstep(0.,1.2,uT);
    for(int i=0;i<9;i++){ float k=float(i),t=uR*.55; vec2 q=vec2(sin(t*(.7+k*.11)+k*2.1)*uAsp*.55,cos(t*(.95-k*.07)+k*1.7)*.52)*(1.-.75*smoothstep(1.3,uE,uT)*(1.-step(.001,b)));
      q+=step(.001,b)*vec2(cos(k*.698+.3)*uAsp,sin(k*.698+.3))*(1.-exp(-b*2.4))*(.95+.1*sin(t+k));
      float R=(.15+.07*sin(k*3.))*nace*(1.-.42*smoothstep(0.,1.5,b)); s+=R*R/(dot(p-q,p-q)+.0012); }
    vec2 m=p-uMouse.xy; s+=step(.001,b)*min(uFuerza,1.)*.012/(dot(m,m)+.004);
    float f=smoothstep(.25,2.3,b), olas=(1.-f)*.16+.0035;
    vec2 d=p+olas*vec2(sin(p.y*7.+uR*2.4)+.5*sin(p.y*15.-uR*3.),cos(p.x*6.-uR*2.)+.5*sin(p.x*13.+uR*2.6)); d.y+=(1.-f)*.12*sin(p.x*4.+uR);
    vec2 uv=(d-uCaja0)/uCaja+.5; vec2 x=texture2D(uTexto,uv).rg*step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
    return s+mix(x.g*1.7,x.r*2.,f)*smoothstep(.1,1.5,b);
  }
  void main(){
    vec2 p=v*vec2(uAsp,1.); vec3 col;
    if(uM<1.5){
      float e=.006,F=campo(p); vec2 g=vec2(campo(p+vec2(e,0.))-F,campo(p+vec2(0.,e))-F)/e;
      float cuerpo=smoothstep(.93,1.07,F), hondo=clamp((F-1.)*.9,0.,1.);
      float ras=min(1.,1./max(F,1.)); vec3 n=vec3(-g/(length(g)+.8)*sqrt(ras),sqrt(1.-ras*.98)),L=normalize(vec3(-.45,.7,.75));
      vec3 tinta=neon(p.x*.3+p.y*.16+sin(p.y*3.+uR*.6)*.07+uR*.05);
      float luz=.62+.5*max(dot(n,L),0.),esp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),26.),canto=pow(1.-n.z,1.4);
      vec3 liquido=tinta*luz+esp*vec3(1.)*.75+neon(p.x*.17+.3+uR*.05)*canto*.5;
      vec3 fondoC=vec3(.012,.008,.035)+neon(p.x*.1+p.y*.1+uR*.03+.45)*(.05+.10*pow(.5+.5*sin(p.x*1.4+p.y*2.+uR*.4),3.));
      for(int i=0;i<4;i++){ float k=float(i),y=sin(p.x*(1.3+k*.4)+uR*(.7+k*.2)+k*2.)*.28+(k-1.5)*.42; fondoC+=neon(k*.22+p.x*.12+uR*.06)*(.006/(abs(p.y-y)+.012))*.55; }
      fondoC+=tinta*smoothstep(.15,1.,F)*.32;                                // resplandor alrededor
      col=mix(fondoC,liquido,cuerpo)+tinta*uDestello*.5;
    } else {
      float s=0.; vec3 c=vec3(0.); float t=uR*.22;
      p+=.16*vec2(sin(p.y*2.3+t*3.),cos(p.x*1.9-t*2.6));
      for(int i=0;i<6;i++){ float k=float(i); vec2 q=vec2(sin(t*(.7+k*.13)+k*2.1)*uAsp*.78,cos(t*(.9-k*.09)+k*1.7)*.72); float g=exp(-dot(p-q,p-q)*3.2); s+=g; c+=neon(k*.2+t*.12)*g; }
      col=vec3(.004,.003,.014)+c*(.03+.09*uLetras+uDestello*.2)*min(1.,uAsp/1.3);
      float onda=pow(.5+.5*sin(p.y*5.+sin(p.x*1.7+uR*.5)*2.2+uR*.35),14.);
      col+=neon(p.x*.13+uR*.04)*onda*(.008+.028*uLetras+uDestello*.12);
    }
    col*=1.-.42*smoothstep(.6,1.6,length(v)); gl_FragColor=vec4(col,1.);
  }` }));
escena.add(fondo.malla);

/* ——— Partículas ——— */
const chico = Math.min(innerWidth, innerHeight) < 600, N = chico ? 15000 : 30000;
const geo = new THREE.BufferGeometry(), azar = new Float32Array(N * 4), universo = new Float32Array(N * 3), letra = new Float32Array(N * 3), tipo = new Float32Array(N);
for (let i = 0; i < N; i++) {
  for (let k = 0; k < 4; k++) azar[i * 4 + k] = Math.random();
  const r = 5 + 24 * Math.random() ** 0.7, a = Math.random() * 6.2832, z = Math.random() * 2 - 1, q = Math.sqrt(1 - z * z);
  universo.set([Math.cos(a) * q * r * 1.25, z * r * 0.8, Math.sin(a) * q * r * 0.7 - 5], i * 3);
}
geo.setAttribute("position", new THREE.BufferAttribute(universo, 3));
geo.setAttribute("q", new THREE.BufferAttribute(azar, 4));
geo.setAttribute("letra", new THREE.BufferAttribute(letra, 3));
geo.setAttribute("tipo", new THREE.BufferAttribute(tipo, 1));
const LUGAR = `
attribute vec4 q;attribute vec3 letra;attribute float tipo;uniform float uT,uR,uPx,uFuerza,uE,uM;uniform vec3 uMouse;varying vec3 vC;varying float vA;${NEON}
void main(){
  vec3 u=position; u.x+=sin(uR*.1+q.x*40.)*.5; u.y+=cos(uR*.12+q.y*40.)*.4;
  // portal: espiral que gira más rápido cuanto más adentro, con forma de embudo
  bool P3=uM>2.5&&uM<3.5; float kP=uM<2.5?0.:smoothstep(1.1+q.x*1.1,2.6+q.x*1.1,uT), anillo=step(q.w,.62);
  float rad=mix(1.2+pow(q.y,.6)*6.2, 3.15+(q.y-.5)*(q.y-.5)*sign(q.y-.5)*3.2, anillo);
  rad*=P3?1.+.32*smoothstep(3.4,5.6,uT):1.-.22*smoothstep(3.2,4.2,uT);
  float giro=uT*(3.4/(.6+rad*.55))+ (anillo>.5?q.z*6.2832:floor(q.z*5.)*1.2566+rad*.75+q.x*.5);
  vec3 p=vec3(cos(giro)*rad,sin(giro)*rad,(q.x-.5)*.7-max(0.,3.-rad)*2.4+sin(giro*3.+uT*2.)*.12);
  vec3 pos=mix(u,p,kP);
  // se comprime y estalla
  float aprieta=P3?0.:smoothstep(uE-.35,uE,uT); pos*=mix(1.,.1,aprieta*kP);
  float b=max(0.,uT-uE); vec3 dir=normalize(vec3(q.x-.5,(q.y-.5)*.8,(q.z-.5)*.9)+.0001);
  vec3 fuera=dir*(1.-exp(-b*2.6))*(4.+q.w*13.); fuera.xy+=vec2(-dir.y,dir.x)*b*1.5;
  if(!P3) pos=mix(pos,fuera,step(.0001,b));
  else if(tipo<.5&&q.w>.72) pos+=dir*vec3(1.,1.,.6)*(1.-exp(-b*2.))*(3.+q.y*9.);          // en el portal, parte del polvo sale volando
  // las que escriben el nombre vuelven; el resto queda como polvo
  float kL=tipo<.5?0.:smoothstep(.75+q.x*.8,2.1+q.x*1.1,b); kL=kL*kL*(3.-2.*kL);
  vec3 l=letra; l+=vec3(sin(uR*1.1+letra.y*1.4),cos(uR*.9+letra.x*.9),sin(uR*1.3+letra.x*1.1))*vec3(.025,.05,.07);
  if(P3){ float s=smoothstep(3.1,uE,uT); s=s*s*(3.-2.*s); float g=(1.-s)*2.6; l*=mix(.12,1.,s); l.xy=mat2(cos(g),sin(g),-sin(g),cos(g))*l.xy; l.z-=(1.-s)*16.; }   // el nombre emerge desde el fondo
  float d=length(l.xy-uMouse.xy), e=exp(-d*d*.75)*uFuerza;                    // el mouse dispersa
  l+=vec3(normalize(l.xy-uMouse.xy+.001)*(.5+q.y*1.5),(q.z-.35)*3.4)*e+vec3(q.x-.5,q.w-.5,0.)*e*1.3;
  if(P3&&tipo>.5) kL=smoothstep(2.9+q.x*.5,3.3+q.x*.5,uT);
  vec3 polvo=fuera+vec3(sin(uR*.15+q.x*30.),cos(uR*.13+q.y*30.),0.)*.5;
  pos=mix(tipo<.5&&!P3?mix(pos,polvo,step(.0001,b)):pos,l,kL);
  vec4 v=modelViewMatrix*vec4(pos,1.); gl_Position=projectionMatrix*v;
  float brillo=.55+.45*sin(uR*(1.+q.y*2.5)+q.z*60.);
  vec3 cU=mix(neon(q.z),vec3(.8,.88,1.),.45)*.6, cP=neon(giro*.159+rad*.09-uT*.1)*(P3?.62-.34*smoothstep(3.6,6.,uT):.62);
  vec3 cL=neon(letra.x*.052+letra.y*.06-uR*.045+.12)*(tipo>2.5?1.15:tipo>1.5?.42:.3); cL=mix(cL,vec3(1.),step(.985,q.w)*brillo*.8);
  vC=mix(cU,cP,kP); vC=mix(vC,neon(q.x+q.y)*(.22+.6*smoothstep(0.,.5,b)),step(.0001,b)*exp(-b*.9)*(P3&&tipo>.5?0.:1.)); vC=mix(vC,cL+e*neon(q.x)*.8,kL);
  vA=mix(.4+.6*brillo,.75,kP); vA=mix(vA,tipo<.5?.45*brillo:.9,smoothstep(.6,2.4,b)); vA*=smoothstep(0.,1.2,uT)*smoothstep(.4,1.6,-v.z);
  if(uM<2.5) vA*=smoothstep(.0,.05,b)*exp(-b*(uM<1.5?1.1:.35))+(uM>1.5?.35:0.);
  float tam=mix(.05+.07*q.w*q.w,.045,kL); gl_PointSize=min(uPx*tam/-v.z,uPx*.02);
}`;
const particulas = new THREE.Points(geo, new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: LUGAR,
  fragmentShader: "varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*3.4)*step(r,1.);gl_FragColor=vec4(vC*a*vA,1.);}"
}));
particulas.frustumCulled = false; mundo.add(particulas);

/* ——— Las letras: se dibujan en un lienzo oculto y se leen sus puntos ——— */
let ancho = 11, alto = 5, bordes = [];
function escribir() {
  const alta = innerWidth / innerHeight < 0.85, c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  const renglones = alta ? [["HOLA", 300], ["SOY", 300], ["ESTELA", 330]] : [["HOLA SOY", 200], ["ESTELA", 400]];
  c.width = 1700; c.height = alta ? 1080 : 720; x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic";
  let y = 0;
  renglones.forEach(([t, h]) => { x.font = `800 ${h}px Schibsted, Arial, sans-serif`; x.letterSpacing = `${h * 0.035}px`; y += h * 0.76; x.fillText(t, c.width / 2, y); y += h * 0.24; });
  const D = x.getImageData(0, 0, c.width, c.height).data, en = (i, j) => i >= 0 && j >= 0 && i < c.width && j < c.height && D[(j * c.width + i) * 4 + 3] > 128;
  const lleno = [], borde = []; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
  for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) if (en(i, j)) {
    x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j);
    (en(i - 3, j) && en(i + 3, j) && en(i, j - 3) && en(i, j + 3) ? lleno : borde).push(i, j);
  }
  const k = ancho / (x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, fondoZ = 0.95; alto = (y1 - y0) * k;
  const de = (l) => { const n = ((Math.random() * l.length) / 2) | 0; return [(l[n * 2] - mx + Math.random() * 2) * k, (my - l[n * 2 + 1] + Math.random() * 2) * k]; };
  for (let i = 0; i < N; i++) {
    const s = modo < 3 ? 1 : modo === 3 ? i / N + 0.0 + (i % 5 < 2 ? 1 : 0) : i / N;                               // cara de adelante, contorno, paredes con profundidad y polvo suelto
    if (s < 0.4) { const [a, b] = de(borde); letra.set([a, b, fondoZ / 2], i * 3); tipo[i] = 3; }
    else if (s < 0.66) { const [a, b] = de(borde); letra.set([a, b, fondoZ * (Math.random() - 0.5)], i * 3); tipo[i] = 2; }
    else if (s < 0.86) { const [a, b] = de(lleno); letra.set([a, b, fondoZ / 2], i * 3); tipo[i] = 1; }
    else { letra.set([0, 0, 0], i * 3); tipo[i] = 0; }
  }
  bordes = Array.from({ length: 500 }, () => de(borde));
  textura(c, x1 - x0, x1 + x0, y1 + y0);
  geo.attributes.letra.needsUpdate = geo.attributes.tipo.needsUpdate = true;
}

/* Textura del modo líquido: rojo = letra nítida, verde = letra derretida */
function textura(c, an, sx, sy) {
  const w = 850, h = Math.round((c.height * w) / c.width), m = document.createElement("canvas"), x = m.getContext("2d"); m.width = w; m.height = h; x.drawImage(c, 0, 0, w, h);
  const D = x.getImageData(0, 0, w, h).data, base = new Float32Array(w * h); for (let i = 0; i < w * h; i++) base[i] = D[i * 4 + 3];
  const borrar = (src, R, veces) => { let a = src, b = new Float32Array(w * h);
    for (let v = 0; v < veces; v++) for (const [n1, n2, p1, p2] of [[h, w, w, 1], [w, h, 1, w]]) {
      for (let i = 0; i < n1; i++) { let s = 0; for (let k = 0; k <= R; k++) s += a[i * p1 + k * p2]; for (let j = 0; j < n2; j++) { b[i * p1 + j * p2] = s / (2 * R + 1); if (j + R + 1 < n2) s += a[i * p1 + (j + R + 1) * p2]; if (j - R >= 0) s -= a[i * p1 + (j - R) * p2]; } }
      [a, b] = [b, a === src ? new Float32Array(w * h) : a]; } return a; };
  const n = borrar(base, 2, 2), d = borrar(base, 9, 3), px = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (h - 1 - j) * w + i, q = j * w + i; px[o * 4] = n[q]; px[o * 4 + 1] = Math.min(255, d[q] * 1.3); px[o * 4 + 3] = 255; }
  U.uTexto.value?.dispose(); const t = new THREE.DataTexture(px, w, h); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uTexto.value = t;
  proporcion = { w: c.width / an, h: c.height / an, x: (c.width - sx) / 2 / an, y: (sy - c.height) / 2 / an };
}
let proporcion = { w: 1, h: 1, x: 0, y: 0 };

/* ——— Modo 2: letras macizas con filo de neón. Cada palabra cae con su explosión ——— */
const bloque = new THREE.Group(), filos = { uR: U.uR, f: { value: 0 } }, palabras = [], GOLPES = [0.7, 1.55, 2.6]; mundo.add(bloque);
const metal = new THREE.MeshStandardMaterial({ color: "#1b1650", metalness: 0.75, roughness: 0.3 });
const focos = ["#19d9ff", "#ff2fb0", "#8a4dff"].map((c) => { const l = new THREE.PointLight(c, 0, 40, 1.4); bloque.add(l); return l; });
{ const e = new THREE.Scene(); e.background = new THREE.Color("#0a0730");
  [["#6fe6ff", 5, -7, 5, 5], ["#ff5cc4", 4, 7, 3, 5], ["#ffffff", 5, 0, 9, 3], ["#7a4dff", 5, 0, -8, 4]].forEach(([c, f, x, y, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); });
  const g = new THREE.PMREMGenerator(render); metal.envMap = g.fromScene(e, 0.03).texture; metal.envMapIntensity = 0.9; g.dispose(); }
let tipografia = null, bordes3D = [];
function macizas(alta) {
  if (!tipografia) return;
  palabras.splice(0).forEach((p) => { bloque.remove(p.g); p.g.traverse((o) => o.geometry?.dispose()); });
  const hacer = (t, size) => { const g = new TextGeometry(t, { font: tipografia, size, depth: size * 0.34, curveSegments: 8, bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.018, bevelSegments: 2 }); g.computeBoundingBox(); return g; };
  const G = [hacer("HOLA", 1), hacer("SOY", 1), hacer("ESTELA", 1)], an = G.map((g) => g.boundingBox.max.x - g.boundingBox.min.x), k3 = ancho / an[2];
  const k = alta ? [k3 * 0.98, k3 * 0.98, k3] : [k3 * 0.56, k3 * 0.56, k3], hueco = 0.62, alt = k.map((q) => q * 1.0);
  const filas = alta ? [alt[0], alt[1], alt[2]] : [alt[0], alt[2]], sep = 0.55, total = filas.reduce((a, b) => a + b) + sep * (filas.length - 1);
  const a1 = an[0] * k[0], a2 = an[1] * k[1], junto = a1 + a2 + hueco;
  const y3 = -total / 2, y2 = alta ? y3 + alt[2] + sep : y3 + alt[2] + sep, y1 = alta ? y2 + alt[1] + sep : y2;
  const centro = [[alta ? 0 : -junto / 2 + a1 / 2, y1], [alta ? 0 : junto / 2 - a2 / 2, y2], [0, y3]];
  bordes3D = [];
  G.forEach((g, i) => {
    g.translate(-(g.boundingBox.min.x + g.boundingBox.max.x) / 2, 0, -0.17); g.scale(k[i], k[i], k[i]);
    const gr = new THREE.Group(), li = new THREE.EdgesGeometry(g, 28), lineas = new THREE.LineSegments(li, filo); gr.add(new THREE.Mesh(g, metal), lineas); gr.position.set(centro[i][0], centro[i][1], 0); bloque.add(gr);
    palabras.push({ g: gr, x: centro[i][0], y: centro[i][1] }); const p = li.attributes.position;
    for (let n = 0; n < 170; n++) { const q = (Math.random() * p.count) | 0; if (p.getZ(q) > 0) bordes3D.push([p.getX(q) + centro[i][0], p.getY(q) + centro[i][1], i]); }
  });
}
const filo = new THREE.ShaderMaterial({ uniforms: filos, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: "varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.002*gl_Position.w;}",
  fragmentShader: `varying vec3 p;uniform float uR,f;${NEON}void main(){float c=pow(.5+.5*sin(p.x*1.1+p.y*.7-uR*5.),18.);vec3 k=neon(p.x*.05+p.y*.06-uR*.05+.12);gl_FragColor=vec4((k*(.75+f)+vec3(.8,.92,1.)*c*1.7),1.);}` });
function golpes(dt) {
  let ultimo = -1;
  palabras.forEach((p, i) => { const u = t - GOLPES[i], e = Math.min(1, Math.max(0, (u + 0.42) / 0.42)), k = e * e * e; if (u > 0) ultimo = i;
    p.g.visible = u > -0.42; const vib = u > 0 ? Math.exp(-u * 5) * 0.13 : 0, z = Math.random;
    p.g.position.set(p.x + (z() - 0.5) * vib, p.y + (z() - 0.5) * vib, (1 - k) * lejos * 1.05); p.g.rotation.set((1 - k) * 0.7, (1 - k) * (i - 1) * 0.8, 0); });
  const u = ultimo < 0 ? 9 : t - GOLPES[ultimo], final = suave(3.2, 3.75, t) * (0.45 + 0.55 * Math.exp(-Math.max(0, t - 3.75) * 1.3));
  filos.f.value = Math.exp(-u * 3) * 1.6 + final * 0.9;
  focos.forEach((l, i) => { const a = r * (0.7 + i * 0.2) + i * 2.1; l.position.set(Math.cos(a) * 7, Math.sin(a * 1.3) * 3, 4.2); l.intensity = 40 + Math.exp(-u * 3) * 260 + final * 220; });
  U.uDestello.value = Math.exp(-u * 4) * 0.75 + final * 0.4;
  if (ultimo >= 0) { onda.position.set(palabras[ultimo].x, palabras[ultimo].y + 0.6, -1.5); onda.material.uniforms.b.value = u; onda.visible = u < 2.4; } else onda.visible = false;
  return u;
}

/* ——— Rayos eléctricos: cintas quebradas que saltan entre dos puntos ——— */
const RAYOS = 6, PASOS = 20, cinta = new Float32Array(RAYOS * PASOS * 18), tono = new Float32Array(RAYOS * PASOS * 6);
const gRayo = new THREE.BufferGeometry();
gRayo.setAttribute("position", new THREE.BufferAttribute(cinta, 3)); gRayo.setAttribute("h", new THREE.BufferAttribute(tono, 1));
const rayos = new THREE.Mesh(gRayo, new THREE.ShaderMaterial({
  uniforms: { f: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, side: 2, blending: THREE.AdditiveBlending,
  vertexShader: "attribute float h;varying float v;void main(){v=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying float v;uniform float f;${NEON}void main(){gl_FragColor=vec4(mix(neon(v),vec3(.85,.95,1.),.55)*f*1.25,1.);}` }));
rayos.frustumCulled = false; mundo.add(rayos);
const vidas = new Float32Array(RAYOS);
function trazar(n, a, b, z) {
  const px = [], largo = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / largo, ny = (b[0] - a[0]) / largo; let des = 0;
  for (let i = 0; i <= PASOS; i++) { const t = i / PASOS; des += (Math.random() - 0.5) * largo * 0.1; const o = des * Math.sin(t * Math.PI); px.push([a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o]); }
  const h = Math.random();
  for (let i = 0; i < PASOS; i++) {
    const w = 0.018 * (1 - i / PASOS * 0.6), [x0, y0] = px[i], [x1, y1] = px[i + 1], j = (n * PASOS + i) * 18, X = nx * w, Y = ny * w;
    cinta.set([x0 - X, y0 - Y, z, x0 + X, y0 + Y, z, x1 + X, y1 + Y, z, x0 - X, y0 - Y, z, x1 + X, y1 + Y, z, x1 - X, y1 - Y, z], j); tono.fill(h, j / 3, j / 3 + 6);
  }
}
function electricidad(dt, t) {
  if (modo === 1) { rayos.visible = false; return; } rayos.visible = true;
  const maciza = modo === 2, puntos = maciza ? bordes3D : bordes, portal = !maciza && t > 2 && (modo === 3 || t < ESTALLA), nombre = t > (maciza ? GOLPES[0] : FIN - 1.2) && !(modo === 3);
  const radio = modo === 3 ? 4.15 : 3.1;
  rayos.material.uniforms.f.value = portal ? 0.9 : nombre ? 0.55 + 0.45 * Math.random() : 0;
  if (!portal && !nombre) return;
  for (let n = 0; n < RAYOS; n++) if ((vidas[n] -= dt) < 0) {
    vidas[n] = 0.05 + Math.random() * 0.09;
    if (portal) { const a = Math.random() * 6.283, r = radio, s = 0.5 + Math.random() * 0.7; trazar(n, [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + s) * r, Math.sin(a + s) * r], 0.1); }
    else if (puntos.length && Math.random() < (maciza ? 0.85 : 0.34)) {               // en el nombre, un rayo cada tanto, entre puntos cercanos
      const uno = () => puntos[(Math.random() * puntos.length) | 0], vale = (c) => !maciza || t > GOLPES[c[2]] + 0.05; let a = uno(), b;
      for (let i = 0; i < 20 && !vale(a); i++) a = uno(); b = a;
      if (maciza && U.uFuerza.value > 0.12 && n < 3) b = [U.uMouse.value.x, U.uMouse.value.y];      // los rayos buscan el mouse
      else for (let i = 0; i < 40; i++) { const c = uno(), d = Math.hypot(c[0] - a[0], c[1] - a[1]); if (vale(c) && d > 0.8 && d < (maciza ? 4.2 : 2.8)) { b = c; break; } }
      if (!vale(a)) continue;
      trazar(n, a, b, maciza ? 1.1 : 0.6);
    } else cinta.fill(0, n * PASOS * 18, (n + 1) * PASOS * 18);
  }
  gRayo.attributes.position.needsUpdate = gRayo.attributes.h.needsUpdate = true;
}

/* ——— Onda de choque ——— */
const onda = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { b: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying vec2 v;uniform float b;${NEON}void main(){float r=length(v),a=atan(v.y,v.x);float s=0.;
   for(int i=0;i<3;i++){float k=max(0.,b-float(i)*.14);float R=1.-exp(-k*2.2);s+=exp(-pow((r-R*.92)*(46.-R*18.),2.))*step(.001,k)*exp(-k*1.9);}
   float rayo=pow(.5+.5*sin(a*9.+sin(a*4.)*2.),8.)*exp(-r*3.5)*exp(-b*3.);gl_FragColor=vec4(neon(a*.159+b*.3)*(s*.5+rayo*.3*smoothstep(.05,.25,r))*smoothstep(1.,.85,r),1.);}` }));
onda.scale.setScalar(15); escena.add(onda);

/* ——— Cámara, tamaño y puntero ——— */
const comp = new EffectComposer(render), brillo = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.5, 0.55, 0.2);
comp.addPass(new RenderPass(escena, camara)); comp.addPass(brillo); comp.addPass(new OutputPass());
let bajas = 0;                                     // si el equipo no llega, baja la resolución hasta dos veces
let W = 1, H = 1, densidad = Math.min(devicePixelRatio, chico ? 2 : 1.5), lejos = 14, girada = null;
function medir() {
  W = lienzo.clientWidth; H = lienzo.clientHeight;
  const vertical = innerWidth / innerHeight < 0.85;
  if (vertical !== girada) { girada = vertical; escribir(); macizas(vertical); }
  render.setPixelRatio(densidad); render.setSize(W, H, false); comp.setPixelRatio(densidad); comp.setSize(W, H);
  const fino = W * densidad < 1000 ? 1 : 0.6; brillo.setSize(W * densidad * fino, H * densidad * fino); fondo.medir(W, H, modo === 1 ? densidad : Math.min(0.5, densidad * 0.4));      // las letras líquidas sí van a tamaño real
  camara.aspect = W / H; camara.updateProjectionMatrix();
  const tan = Math.tan((camara.fov * Math.PI) / 360); lejos = Math.max((ancho * 1.3) / (2 * tan * camara.aspect), (alto * 1.75) / (2 * tan));
  const medioAlto = lejos * tan;                              // media pantalla, en unidades del mundo
  U.uCaja.value.set(proporcion.w * ancho, proporcion.h * ancho).divideScalar(medioAlto); U.uCaja0.value.set(proporcion.x * ancho, proporcion.y * ancho).divideScalar(medioAlto);
  U.uPx.value = (H * densidad) / (2 * tan) * Math.min(1.5, Math.max(1, lejos / 14)); U.uAsp.value = W / H;
}
addEventListener("resize", medir);
const raton = { x: 0, y: 0, sx: 0, sy: 0, vel: 0 }, rayo = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), punto = new THREE.Vector3(), nd = new THREE.Vector2();
seccion.addEventListener("pointermove", (e) => {
  const r = lienzo.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
  raton.vel = Math.min(1, raton.vel + Math.hypot(x - raton.x, y - raton.y) * 3.5); raton.x = x; raton.y = y;
}, { passive: true });
seccion.addEventListener("pointerdown", (e) => { if (!e.target.closest("a,button")) raton.golpe = 1; });

/* ——— Reloj ——— */
let t = 0, r = 0, previo = 0, n = 0, lento = 16;
if (quieto) t = 12;
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let avisado = false;
function rotulo() {
  const listo = t > FIN - 0.6, x = listo ? "Ver mi portafolio" : "Saltar intro"; if (entrar.textContent !== x) entrar.textContent = x; otra.hidden = !listo;
  if (listo && !avisado) { avisado = true; dispatchEvent(new Event("hola-lista")); try { sessionStorage.setItem("hola", "1"); } catch { /* no hace falta */ } }
}
function mover(dt) {
  rotulo();
  if (!(quieto && t > 12)) { t += dt; r += dt; } const b = t - ESTALLA;
  U.uT.value = t; U.uR.value = quieto ? 3 : r;
  U.uDestello.value = b > 0 ? Math.exp(-b * 2.4) * Math.min(1, b * 9) : 0; U.uLetras.value = suave(ESTALLA + 0.4, FIN, t);
  onda.position.set(0, 0, 0); onda.material.uniforms.b.value = Math.max(0, b); onda.visible = modo !== 1 && b > 0 && b < 3;
  bloque.visible = modo === 2; let golpe = 9; if (modo === 2) golpe = golpes(dt);
  // la cámara se acerca al portal, retrocede con la explosión y queda flotando frente al nombre
  const z = modo < 3 ? lejos : modo === 3 ? lejos * (1.7 - 0.7 * suave(0.4, 7.4, t)) : b < 0 ? lejos * (1.75 - 0.95 * suave(0.6, ESTALLA, t)) : lejos * (0.8 + 0.2 * suave(0, 1.6, b)), temblor = modo === 2 ? Math.exp(-golpe * 5) * 0.32 : b > 0 ? Math.exp(-b * 4) * 0.16 : 0;
  raton.sx += (raton.x - raton.sx) * Math.min(1, dt * 5); raton.sy += (raton.y - raton.sy) * Math.min(1, dt * 5);
  camara.position.set((Math.random() - 0.5) * temblor, (Math.random() - 0.5) * temblor, z); camara.lookAt(0, 0, 0);
  const f = quieto ? 0 : 1, l = U.uLetras.value;
  mundo.rotation.set((-raton.sy * 0.13 + Math.sin(r * 0.5) * 0.035 * l) * f + (modo === 4 && b < 0 ? -0.22 * suave(1.2, 3, t) : modo === 3 ? -0.2 * suave(1, 3, t) * (1 - suave(4.4, 6.2, t)) : 0) + (modo === 2 ? -0.1 : 0), (raton.sx * 0.3 + Math.sin(r * 0.37) * 0.11 * l) * f, 0);
  mundo.position.y = Math.sin(r * 0.8) * 0.07 * l * f + 0.15 * l;
  mundo.updateMatrixWorld(); camara.updateMatrixWorld();
  nd.set(raton.sx, raton.sy); rayo.setFromCamera(nd, camara);
  if (modo === 1) U.uMouse.value.set(raton.sx * U.uAsp.value, raton.sy, 0);
  else if (rayo.ray.intersectPlane(plano, punto)) U.uMouse.value.copy(mundo.worldToLocal(punto));
  if (raton.golpe) { raton.vel = 1.8; raton.golpe = 0; raton.sx = raton.x; raton.sy = raton.y; }
  raton.vel *= Math.exp(-dt * 1.5); U.uFuerza.value += (raton.vel * f - U.uFuerza.value) * Math.min(1, dt * 7);
  if (!quieto) electricidad(dt, t);
}
function dibujar() { fondo.dibujar(render); comp.render(); }
function vivir(ms) {
  requestAnimationFrame(vivir);
  const dt = Math.min(0.05, (ms - previo) / 1000 || 0.016); previo = ms;
  if (holaApi.parar || seccion.getBoundingClientRect().bottom < 0) return;
  if (++n > 60) { lento += (dt * 1000 - lento) * 0.04; if (lento > 25 && bajas < 2 && n % 45 === 0) { bajas++; densidad *= 0.84; medir(); } }
  mover(dt); dibujar();
}
otra.onclick = () => { elegir((modo % 4) + 1); n = 0; };            // 4 → 1 → 2 → 3 → 4
function elegir(m) {
  modo = m; [ESTALLA, FIN] = TIEMPOS[m]; U.uM.value = m; U.uE.value = ESTALLA; t = quieto ? 12 : 0; raton.vel = 0;
  particulas.visible = true; escribir(); medir();
  brillo.strength = m === 1 ? 0.16 : 0.45;
}
const holaApi = (window.holaApi = { elegir, parar: false, ir(a) { t = Math.max(0, a - 0.5); for (let i = 0; i < 10; i++) mover(0.05); dibujar(); }, raton, info: () => ({ t, densidad, lento, N }) });
Promise.allSettled([document.fonts.load("800 100px Schibsted"), fetch(new URL("letras.json", import.meta.url)).then((q) => q.json()).then((d) => (tipografia = new Font(d)))]).then(() => { medir(); elegir(4); try { if (!quieto && sessionStorage.getItem("hola")) t = ESTALLA + 0.6; } catch { /* sin almacenamiento, se ve completa */ } requestAnimationFrame(vivir); holaApi.listo = true; });

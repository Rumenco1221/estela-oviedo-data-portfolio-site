/* Guarda la app en el dispositivo para que abra sin internet.
   Al cambiar cualquier archivo, subí el número de VERSION
   (y el de app.js?v= acá y en index.html, si cambió app.js). */
const VERSION = 'rosario-de-luz-3';
const A = './lib/three/addons/';
const ARCHIVOS = ['./', './app.js?v=3', './manifest.webmanifest', './iconos/icono.svg', './iconos/icono-192.png',
  './fuentes/marcellus-latin-400-normal.woff2', ...[400, 600, 700].map(p => `./fuentes/mulish-latin-${p}-normal.woff2`),
  './lib/three/three.module.min.js', './lib/three/three.core.min.js',
  ...['EffectComposer', 'RenderPass', 'UnrealBloomPass', 'OutputPass', 'Pass', 'ShaderPass', 'MaskPass'].map(n => `${A}postprocessing/${n}.js`),
  ...['CopyShader', 'LuminosityHighPassShader', 'OutputShader'].map(n => `${A}shaders/${n}.js`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));

// Solo borra versiones viejas de esta app: el resto del sitio comparte el mismo almacenamiento
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('rosario-de-luz-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const { request: r } = e;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {            // la página: primero internet, para recibir las mejoras
    e.respondWith(fetch(r).then(resp => {
      if (resp.ok) { const copia = resp.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put('./', copia))); }
      return resp;
    }).catch(() => caches.open(VERSION).then(c => c.match('./'))));
  } else {                                // el resto: primero lo guardado, para abrir rápido
    e.respondWith(caches.open(VERSION).then(c => c.match(r)).then(g => g || fetch(r)));
  }
});

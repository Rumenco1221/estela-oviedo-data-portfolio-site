/* Lo que convierte la página en una app: instalación, uso sin internet,
   botón "atrás" del celular y pantalla encendida durante el rezo guiado. */
const ver = id => document.getElementById(id);
const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// 1. Sin internet
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('Sin modo offline:', e.message));

// 2. Botón de instalar: solo aparece donde se puede
let pedido = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; ver('instalar').hidden = false; });
addEventListener('appinstalled', () => { pedido = null; ver('instalar').hidden = true; });
const esApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (esApple && !instalada) ver('instalar').hidden = false;
ver('instalar').onclick = async () => {
  if (!pedido) return ver('ayuda').showModal();
  const p = pedido; pedido = null; ver('instalar').hidden = true;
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

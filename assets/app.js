// Portafolio dinámico: los proyectos viven en projects.json → agregar un proyecto = agregar un objeto.
const GITHUB_USER = "estela-oviedo-data"; // ← cambiá por tu usuario de GitHub

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const stats = document.getElementById("stats");
document.getElementById("year").textContent = new Date().getFullYear();

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let todos = [];
function card(p) {
  // Si el proyecto tiene una demo publicada, se muestra un segundo enlace
  const demo = p.demo
    ? `<a class="repo" href="${escapeHtml(p.demo)}" target="_blank" rel="noopener">Ver demo →</a>`
    : "";
  // Repositorios privados: en lugar del enlace (daría 404) se muestra una nota
  const codigo = p.private
    ? `<span class="private">Código privado · disponible bajo solicitud</span>`
    : `<a class="repo" href="${p.code ? escapeHtml(p.code) : `https://github.com/${GITHUB_USER}/${encodeURIComponent(p.repo)}`}" target="_blank" rel="noopener">Ver código →</a>`;
  const imagen = p.image
    ? `<figure><img src="${escapeHtml(p.image)}" alt="Captura de ${escapeHtml(p.name)}" loading="lazy" width="800" height="500"${p.focus ? ` style="--foco:${escapeHtml(p.focus)}"` : ""}></figure>`
    : "";
  return `<article class="card" data-i="${todos.indexOf(p)}">${imagen}<div>
    <span class="area">${escapeHtml(p.area)}</span>
    <h3>${escapeHtml(p.name)}</h3>
    <p>${escapeHtml(p.summary)}</p>
    <div class="metric">${escapeHtml(p.metric)}</div>
    <div class="tags">${p.tech.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>
    <div class="links">${demo}${codigo}</div></div>
  </article>`;
}

// La escena 3D escucha estos avisos; si no hay 3D, la página funciona igual
const ESTADO = (window.ESTADO = {});           // último aviso de cada tipo, por si la escena carga después
const avisar = (tipo, detalle) => { ESTADO[tipo] = detalle; dispatchEvent(new CustomEvent(tipo, { detail: detalle })); };

// Tarjeta más cercana al centro de la pantalla → bloque amarillo en el gráfico
let activa = -1;
function marcar() {
  let mejor = null, min = Infinity;
  grid.querySelectorAll(".card").forEach((c) => {
    const r = c.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
    if (d < min) { min = d; mejor = c; }
  });
  const i = mejor ? +mejor.dataset.i : -1;
  if (i === activa) return;
  activa = i;
  grid.querySelectorAll(".card").forEach((c) => c.classList.toggle("activa", c === mejor));
  avisar("proyecto-activo", i);
}
let pedido = 0;
addEventListener("scroll", () => { pedido ||= requestAnimationFrame(() => { pedido = 0; marcar(); }); }, { passive: true });

// Las tarjetas se inclinan hacia el puntero
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  grid.addEventListener("pointermove", (e) => {
    const c = e.target.closest(".card");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 5}deg`);
    c.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 5}deg`);
  });
  grid.addEventListener("pointerout", (e) => {
    const c = e.target.closest(".card");
    if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
  });
}

function render(projects, area) {
  const list = area === "Todos" ? projects : projects.filter((p) => p.area === area);
  grid.innerHTML = list.map(card).join("");
  filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.area === area));
  activa = -2;
  avisar("area", area);
  marcar();
}

fetch("projects.json")
  .then((r) => r.json())
  .then((projects) => {
    todos = projects;
    window.PROYECTOS = projects;
    const cuantos = (a) => projects.filter((p) => p.area === a).length;
    const areas = ["Todos", ...[...new Set(projects.map((p) => p.area))].sort((a, b) => cuantos(b) - cuantos(a))];
    filters.innerHTML = areas.map((a) => `<button type="button" data-area="${escapeHtml(a)}">${escapeHtml(a)}</button>`).join("");
    filters.addEventListener("click", (e) => {
      if (!e.target.dataset.area) return;
      render(projects, e.target.dataset.area);
      const arriba = grid.getBoundingClientRect().top;      // al filtrar, volver al comienzo de la lista
      if (arriba < 0) scrollBy({ top: arriba - 100 });
    });
    const techs = new Set(projects.flatMap((p) => p.tech));
    stats.innerHTML = `<div><dt>Proyectos</dt><dd>${projects.length}</dd></div>
      <div><dt>Áreas</dt><dd>${areas.length - 1}</dd></div>
      <div><dt>Tecnologías</dt><dd>${techs.size}</dd></div>`;
    avisar("proyectos", projects);
    render(projects, "Todos");
  })
  .catch(() => { grid.innerHTML = "<p>No se pudieron cargar los proyectos. Abrí el sitio con un servidor local (ver README).</p>"; });

// Los títulos se derriten y se ordenan al aparecer (filtro SVG "liquido")
if (matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
  const mapa = document.querySelector("#liquido feDisplacementMap");
  let turno = 0;
  const ver = new IntersectionObserver((lista) => lista.forEach(({ target: h, isIntersecting }) => {
    if (!isIntersecting) return;
    ver.unobserve(h);
    const inicio = performance.now(), mio = ++turno;
    h.style.filter = "url(#liquido)";
    (function paso(ms) {
      const k = Math.min(1, Math.max(0, (ms - inicio) / 1100));
      if (mio === turno) mapa.setAttribute("scale", (90 * (1 - k) ** 3).toFixed(1));
      if (k < 1 && mio === turno) requestAnimationFrame(paso); else h.style.filter = "";
    })(inicio);
  }), { threshold: 0.6 });
  document.querySelectorAll("h2").forEach((h) => ver.observe(h));
}

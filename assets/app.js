// Portafolio dinámico: los proyectos viven en projects.json → agregar un proyecto = agregar un objeto.
const GITHUB_USER = "estela-oviedo-data"; // ← cambiá por tu usuario de GitHub

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const stats = document.getElementById("stats");
document.getElementById("year").textContent = new Date().getFullYear();

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function card(p) {
  // Si el proyecto tiene una demo publicada, se muestra un segundo enlace
  const demo = p.demo
    ? `<a class="repo" href="${escapeHtml(p.demo)}" target="_blank" rel="noopener">Ver demo →</a>`
    : "";
  // Repositorios privados: en lugar del enlace (daría 404) se muestra una nota
  const codigo = p.private
    ? `<span class="private">Código privado · disponible bajo solicitud</span>`
    : `<a class="repo" href="${p.code ? escapeHtml(p.code) : `https://github.com/${GITHUB_USER}/${encodeURIComponent(p.repo)}`}" target="_blank" rel="noopener">Ver código →</a>`;
  return `<article class="card">
    <span class="area">${escapeHtml(p.area)}</span>
    <h3>${escapeHtml(p.name)}</h3>
    <p>${escapeHtml(p.summary)}</p>
    <div class="metric">${escapeHtml(p.metric)}</div>
    <div class="tags">${p.tech.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>
    <div class="links">${demo}${codigo}</div>
  </article>`;
}

function render(projects, area) {
  const list = area === "Todos" ? projects : projects.filter((p) => p.area === area);
  grid.innerHTML = list.map(card).join("");
  filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.area === area));
}

fetch("projects.json")
  .then((r) => r.json())
  .then((projects) => {
    const areas = ["Todos", ...new Set(projects.map((p) => p.area))];
    filters.innerHTML = areas.map((a) => `<button type="button" data-area="${escapeHtml(a)}">${escapeHtml(a)}</button>`).join("");
    filters.addEventListener("click", (e) => e.target.dataset.area && render(projects, e.target.dataset.area));
    const techs = new Set(projects.flatMap((p) => p.tech));
    stats.innerHTML = `<div><dt>Proyectos</dt><dd>${projects.length}</dd></div>
      <div><dt>Áreas</dt><dd>${areas.length - 1}</dd></div>
      <div><dt>Tecnologías</dt><dd>${techs.size}</dd></div>`;
    render(projects, "Todos");
  })
  .catch(() => { grid.innerHTML = "<p>No se pudieron cargar los proyectos. Abrí el sitio con un servidor local (ver README).</p>"; });

<div align="center">

# 🌐 Estela Oviedo · Data Portfolio Site

**Portafolio web en 3D: una apertura con 30.000 partículas y 1.500 cubos que pasan del desorden a un gráfico distinto en cada sección, alimentado por un JSON y publicado automáticamente con GitHub Pages.**

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-deployed-222?style=for-the-badge&logo=github)
![License](https://img.shields.io/badge/license-MIT-gray?style=for-the-badge)

</div>

---

## 🎯 Problema que resuelve

Un perfil de GitHub con muchos repositorios no cuenta una historia: un reclutador entra, ve una lista y se va. Hace falta **una vitrina** que muestre el impacto de cada proyecto en 10 segundos.

## 💡 Solución

Un sitio de una página que lee `projects.json` y genera tarjetas filtrables por área (IA, Power BI, SQL, Automatización, Web). Publicar un proyecto nuevo = agregar un objeto al JSON y hacer `git push`: GitHub Actions valida el JSON y despliega el sitio.

## 🛠️ Tecnologías usadas

`Three.js` · `WebGL` · `HTML5 semántico` · `CSS moderno (variables, grid, clamp)` · `JavaScript vanilla` · `GitHub Actions` · `GitHub Pages`

## ✅ Beneficios

- 📊 El 3D muestra datos reales: una columna por área y un bloque por proyecto, leídos de `projects.json`. Al tocar un bloque se abre su tarjeta.
- ⚡ Sin compilación y sin costo de hosting; Three.js viaja dentro del repositorio.
- 🧱 Si el equipo no tiene WebGL, el sitio se ve completo sin la escena.
- ♿ Accesible: enlace "saltar al contenido", `aria-pressed` en filtros, respeta `prefers-reduced-motion`.
- 🔒 Escapa todo el texto del JSON antes de insertarlo (sin riesgo de XSS).
- 🔁 Despliegue continuo con validación previa.

## 📸 Capturas

![Sitio](docs/screenshot_hero.png)

## ⚙️ Instalación

```bash
git clone https://github.com/estela-oviedo-data/estela-oviedo-data-portfolio-site.git
cd estela-oviedo-data-portfolio-site
python -m http.server 8000      # abrir http://localhost:8000
```

## ▶️ Uso

1. Editá `projects.json` (nombre, repo, área, resumen, tecnologías, métrica y, si querés, `image`, `focus`, `demo` y `code`).
2. Cambiá `GITHUB_USER` en `assets/app.js` por tu usuario.
3. `git add . && git commit -m "feat: nuevo proyecto" && git push`.
4. Primera vez: **Settings › Pages › Source: GitHub Actions**. El sitio queda en `https://TU-USUARIO.github.io/estela-oviedo-data-portfolio-site/`.

## 🏗️ Arquitectura

```
projects.json ──► assets/app.js (fetch + render + filtros) ──► index.html
      │                    └─► assets/escena.js (gráfico 3D) · assets/hola.js (apertura) · assets/neon.js (paleta)
      │
 git push ──► GitHub Actions (valida JSON) ──► GitHub Pages
```

## 🗺️ Roadmap

- [x] Tarjetas filtrables desde JSON + despliegue automático
- [ ] Modo oscuro
- [ ] Sección de publicaciones de LinkedIn
- [ ] Estrellas y última actualización vía API de GitHub
- [ ] Versión en inglés

## 🤝 Contribuciones

*Issues* y *pull requests* bienvenidos.

## 📬 Contacto

**Estela Oviedo** — [LinkedIn](https://www.linkedin.com/in/estela-oviedo-cortez-796303228) · [GitHub](https://github.com/estela-oviedo-data)

---
<sub>Licencia MIT.</sub>

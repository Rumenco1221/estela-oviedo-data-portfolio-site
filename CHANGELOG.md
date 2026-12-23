# Changelog

## [3.1.0] - 2026-12-23
### Added
- Enlace para redes en `demo/`: el mismo portafolio, solo con las demos

## [3.0.0] - 2026-12-23
### Added
- Apertura "Hola, soy Estela" con partículas (`assets/hola.js`): universo, portal, explosión y nombre en neón que responde al mouse
- Otras tres aperturas que se ven con "Ver otra apertura": colores líquidos, letras eléctricas y portal dimensional
- Efectos por sección: esferas líquidas, rayos sobre el proyecto activo, portal en "Sobre mí" y en "Contacto", corriente entre las tablas del Stack
### Changed
- Paleta oscura con neones y títulos con degradado

El diseño azul anterior quedó en la rama `version-2`.

## [2.0.0] - 2026-12-23
### Changed
- Rediseño completo en 3D con Three.js: 1.500 cubos que forman un gráfico distinto en cada sección
- El gráfico de proyectos se arma con `projects.json`: una columna por área y un bloque por proyecto
### Added
- Imagen en cada tarjeta (`image` y `focus` en `projects.json`)
- Versión sin 3D para equipos sin WebGL y respeto por `prefers-reduced-motion`
- Imagen para compartir en redes (`assets/compartir.jpg`)

La versión anterior quedó guardada en la rama `version-1`.

## [1.5.1] - 2026-12-23
### Changed
- Rosario de Luz: botón de instalar siempre visible y pasos para cada dispositivo

## [1.5.0] - 2026-12-23
### Added
- Proyecto Rosario de Luz (app 3D instalable) con demo y código en `demos/rosario-de-luz/`
- Campo opcional `code` en `projects.json` para enlazar el código de un proyecto dentro de una carpeta

## [1.4.0] - 2026-12-23
### Added
- Proyecto Nexus Digital (agencia ficticia en 3D) con demo en vivo en `demos/nexus-digital/`

## [1.3.0] - 2026-12-23
### Added
- Proyecto Leona Café (web 3D para una cafetería) con demo en vivo en `demos/leona-cafe/`

## [1.2.0] - 2026-12-22
### Added
- Proyecto Pupitos Petshop · Inicio 3D (three.js) con demo en vivo

## [1.1.0] - 2026-11-26
### Added
- Proyecto RENALIA (HealthTech) con demo en vivo en `demos/renalia/`
- Soporte para repositorios privados en las tarjetas (`"private": true`)

## [1.0.0] - 2026-11-23
### Added
- Sitio estático accesible
- Proyectos desde projects.json
- Deploy automático con GitHub Actions

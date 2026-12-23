# Rosario de Luz

**Cada cuenta, una oración.** Aplicación web para rezar el Santo Rosario con un rosario 3D que se ilumina al avanzar.

**[Abrir la app](https://estela-oviedo-data.github.io/estela-oviedo-data-portfolio-site/demos/rosario-de-luz/)**

![Rosario de Luz](compartir.jpg)

## Qué hace

- Recorre el rosario completo, cuenta por cuenta, con la oración de cada momento.
- Incluye los 20 misterios (gozosos, luminosos, dolorosos y gloriosos), con meditación, cita bíblica y un dibujo de estrellas para cada uno.
- Propone los misterios que corresponden al día.
- **Guiado:** avanza solo, al ritmo de cada oración, sin que se apague la pantalla.
- Cierre con las intenciones del Papa y de la Iglesia, la Salve, la oración final y oraciones opcionales.
- Música suave generada por el propio navegador.
- Recuerda dónde quedó el rezo. No pide cuenta ni envía datos.

## Es una app instalable (PWA)

Se instala desde el navegador en Android, Windows y Mac con el botón "Instalar app", y en iPhone con Compartir → "Agregar a inicio". Después de la primera visita funciona sin internet.

## Tecnología

Three.js 0.180 · WebGL · GLSL · JavaScript · CSS · Web Audio · Service Worker · Web App Manifest · Wake Lock

No necesita compilación. Para probarla, en esta carpeta:

```bash
npx serve
```

| Archivo | Contenido |
|---|---|
| `index.html` | Textos, lógica del rezo, estilos y escena 3D |
| `app.js` | Instalación, botón atrás, pantalla encendida y accesos directos |
| `sw.js` | Uso sin internet |
| `manifest.webmanifest` | Nombre, íconos y colores de la app |
| `lib/`, `fuentes/` | Three.js (MIT) y tipografías Marcellus y Mulish (OFL) |

## Fuentes

El orden de los misterios, los días y las citas siguen [la página del Santo Rosario de la Santa Sede](https://www.vatican.va/special/rosary/documents/misteri_sp.html). Las meditaciones y la ilustración de la Virgen son originales de este proyecto.

# Portafolio UI/UX — Laura Santana

Proyecto multipágina construido con HTML5, CSS3 y JavaScript Vanilla (ES Modules).

## Ejecutar localmente
`fetch()` necesita un servidor HTTP. Desde esta carpeta ejecuta, por ejemplo:

```bash
python -m http.server 8000
```

Después abre `http://localhost:8000`.

## Estructura
- `index.html`: landing.
- `pages/`: Sobre mí, casos, detalle dinámico, trabajos y contacto.
- `css/`: estilos globales, componentes, animaciones y estilos por página.
- `js/`: servicios de datos, utilidades, componentes compartidos y lógica por página.
- `data/`: dummy data JSON.
- `assets/`: imágenes, texturas, iconos, fuentes y animaciones.

## Tipografías
La identidad del documento especifica **Futurist Extended** y **League Spartan**. Los archivos de fuente no venían incluidos en el PDF, por lo que `assets/fonts/` queda preparado para añadir:
- `Futurist-Extended.woff2`
- `LeagueSpartan-Variable.woff2`

Utiliza archivos con licencia o autorización de uso. Mientras no se agreguen, se aplican fuentes de respaldo; League Spartan también tiene una importación web como alternativa.

## Sustituir placeholders
Edita `data/projects.json`, `data/case-studies.json` y `data/profile.json`. Añade las imágenes a `assets/images/` y registra su ruta en el campo `image`. Los casos se abren mediante `case-detail.html?id=case-01`.

Los textos y proyectos actuales son ficticios de demostración; sustitúyelos por tus proyectos reales antes de publicar. El enlace al CV también requiere agregar `assets/Laura-Santana-CV.pdf`.

## Conectar una API
`js/api.js` centraliza el acceso a datos. Sustituye la función `readJSON()` por solicitudes `fetch()` a tu API, conservando los métodos públicos (`getProjects`, `getCaseStudies`, etc.) para mantener intactos los componentes.

## Accesibilidad y movimiento
Se incluyen navegación por teclado, foco visible, textos alternativos, estados de botones, modales cerrables con Escape y `prefers-reduced-motion`.

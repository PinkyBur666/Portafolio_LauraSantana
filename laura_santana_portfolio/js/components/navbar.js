import { getNavigation } from '../api.js';

const FALLBACK_LINKS = [
  { label: 'Inicio', href: 'index.html', page: 'home' },
  { label: 'Sobre mí', href: 'pages/about.html', page: 'about' },
  { label: 'Casos de estudio', href: 'pages/case-studies.html', page: 'case-studies' },
  { label: 'Trabajos', href: 'pages/projects.html', page: 'projects' },
  { label: 'Contacto', href: 'pages/contact.html', page: 'contact' }
];

export async function renderNavbar() {
  const host = document.querySelector('#site-header');
  if (!host) return;

  let links;
  try {
    links = await getNavigation();
  } catch {
    links = FALLBACK_LINKS;
  }

  const current = document.body.dataset.page || 'home';
  const isHome = current === 'home';
  const prefix = isHome ? '' : '../';

  const resolveHref = (rawHref = 'index.html') => {
    if (/^https?:\/\//.test(rawHref)) return rawHref;
    const clean = rawHref.replace(/^\.?\//, '');
    return `${prefix}${clean}`;
  };

  host.innerHTML = `
    <header class="site-header">
      <a class="brand" href="${prefix}index.html">
        <span class="brand-mark">L</span>Laura Santana
      </a>
      <button class="menu-toggle" aria-label="Abrir menú" aria-expanded="false">☰</button>
      <nav class="nav-links" aria-label="Navegación principal">
        ${links
          .map((link) => {
            const href = resolveHref(link.href);
            const isActive =
              current === link.page ||
              (current === 'case-detail' && link.page === 'case-studies');
            return `<a href="${href}" ${isActive ? 'aria-current="page"' : ''}>${link.label}</a>`;
          })
          .join('')}
      </nav>
    </header>
  `;

  const toggle = host.querySelector('.menu-toggle');
  const nav = host.querySelector('.nav-links');

  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    toggle.textContent = open ? '×' : '☰';
  });
}

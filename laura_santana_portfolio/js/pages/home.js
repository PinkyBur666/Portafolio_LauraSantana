import { initLayout } from '../components/init.js';
import { getProjects, getCaseStudies } from '../api.js';
import { assetPath, escapeHTML, observeReveals, showError } from '../utils.js';

await initLayout();

function initInteractivePhone() {
  const phone = document.querySelector('#interactive-phone');
  if (!phone) return;

  const tabs = phone.querySelectorAll('.phone-tab');
  const views = phone.querySelectorAll('.phone-view');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.target;
      tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      views.forEach((v) => v.classList.toggle('is-active', v.dataset.view === target));
    });
  });

  const themeBtn = document.querySelector('#phone-theme-toggle');
  themeBtn?.addEventListener('click', () => {
    phone.dataset.theme = phone.dataset.theme === 'dark' ? 'light' : 'dark';
  });

  const likeBtn = document.querySelector('#phone-like-btn');
  const likeCount = document.querySelector('#phone-like-count');
  const pctLabel = document.querySelector('#phone-pct');
  const progressBar = document.querySelector('#phone-progress-bar');
  let count = 12;

  likeBtn?.addEventListener('click', () => {
    const liked = likeBtn.getAttribute('aria-pressed') === 'true';
    likeBtn.setAttribute('aria-pressed', String(!liked));
    count += liked ? -1 : 1;
    const pct = liked ? 85 : 100;
    likeCount.textContent = `${liked ? '♡' : '♥'} ${count}`;
    if (pctLabel) pctLabel.textContent = `${pct}%`;
    if (progressBar) progressBar.style.width = `${pct}%`;
  });

  const swatches = phone.querySelectorAll('.swatch');
  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      swatches.forEach((s) => s.classList.toggle('is-selected', s === swatch));
      phone.style.setProperty('--phone-accent', swatch.dataset.accent);
    });
  });
}

function landingProjectCard(item) {
  const slides = Array.isArray(item.images) ? item.images.slice(0, 5) : [];
  const firstSlide = slides[0];
  const accent = firstSlide?.accent || '#C4C3E3';
  const href = `pages/projects.html?id=${encodeURIComponent(item.id)}`;

  return `
    <a class="wire-card reveal" href="${href}" aria-label="Abrir trabajo ${escapeHTML(item.title)}">
      <div class="wire-chrome" aria-hidden="true">
        <span class="wire-dots"><i></i><i></i><i></i></span>
        <span class="wire-chrome-label">${escapeHTML(item.artLabel || 'UI/UX')}</span>
      </div>
      <div class="wire-thumb" style="--wire-accent: ${accent}">
        ${
          firstSlide?.src || item.image
            ? `<img src="${assetPath(firstSlide?.src || item.image)}" alt="${escapeHTML(item.alt || item.title)}" loading="lazy">`
            : `<div class="placeholder-art">${escapeHTML(firstSlide?.label || item.artLabel || item.title)}</div>`
        }
        <span class="wire-count">${slides.length || 1} vistas</span>
      </div>
      <span class="card-meta">${escapeHTML(item.category)}</span>
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.description)}</p>
      <span class="wire-cta">Abrir trabajo <span aria-hidden="true">↗</span></span>
    </a>
  `;
}

initInteractivePhone();

const host = document.querySelector('#home-projects');
try {
  const [projects, cases] = await Promise.all([getProjects(), getCaseStudies()]);
  host.innerHTML = projects.slice(0, 3).map(landingProjectCard).join('');
  observeReveals();

  const featured = cases.find((x) => x.featured) || cases[0];
  if (featured) {
    const url = `pages/case-detail.html?id=${encodeURIComponent(featured.id)}`;
    const mainLink = document.querySelector('#featured-link');
    const phoneLink = document.querySelector('#phone-case-link');
    if (mainLink) mainLink.href = url;
    if (phoneLink) phoneLink.href = url;
  }
} catch (e) {
  showError(host, 'No se pudieron cargar los proyectos. Ejecuta el sitio con un servidor local.');
}

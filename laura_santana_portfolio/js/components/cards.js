import { escapeHTML, assetPath } from '../utils.js';

function pagesPrefix() {
  return document.body.dataset.page === 'home' ? 'pages/' : '';
}

export function projectCard(item) {
  const href = `${pagesPrefix()}projects.html${item.id ? `?id=${encodeURIComponent(item.id)}` : ''}`;
  return `
    <article class="project-card reveal">
      <div class="project-image">
        ${
          item.image
            ? `<img src="${assetPath(item.image)}" alt="${escapeHTML(item.alt || item.title)}" loading="lazy">`
            : `<div class="placeholder-art">${escapeHTML(item.artLabel || 'Proyecto')}</div>`
        }
      </div>
      <p class="card-meta">${escapeHTML(item.category)}</p>
      <h3>${escapeHTML(item.title)}</h3>
      <p class="card-description">${escapeHTML(item.description)}</p>
      <a class="card-link" href="${href}">Explorar trabajo ↗</a>
    </article>
  `;
}

export function caseCard(item) {
  const href = `${pagesPrefix()}case-detail.html?id=${encodeURIComponent(item.id)}`;
  return `
    <article class="case-card reveal">
      <div class="case-image">
        ${
          item.image
            ? `<img src="${assetPath(item.image)}" alt="${escapeHTML(item.alt || item.title)}" loading="lazy">`
            : `<div class="placeholder-art">${escapeHTML(item.artLabel || 'Caso')}</div>`
        }
      </div>
      <p class="card-meta">${escapeHTML(item.category)} · ${escapeHTML(item.year || '')}</p>
      <h3>${escapeHTML(item.title)}</h3>
      <p class="card-description">${escapeHTML(item.shortDescription)}</p>
      <a class="card-link" href="${href}">Explorar caso ↗</a>
    </article>
  `;
}

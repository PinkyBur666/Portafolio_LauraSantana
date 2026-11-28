import { initLayout } from '../components/init.js';
import { getProjects } from '../api.js';
import { assetPath, escapeHTML, getQueryParam, showError } from '../utils.js';

await initLayout();

const gallery = document.querySelector('#project-gallery');
const filters = document.querySelector('#project-filters');
const modal = document.querySelector('#image-modal');
let all = [];

function getSlides(item) {
  if (Array.isArray(item.images) && item.images.length) {
    return item.images.slice(0, 5);
  }
  return [
    {
      src: item.image || '',
      label: item.artLabel || item.title,
      caption: item.description || item.category,
      accent: '#C4C3E3'
    }
  ];
}

function buildCarouselHTML(item, initialIndex = 0, extraClass = '') {
  const slides = getSlides(item);
  const total = slides.length;
  const idx = ((initialIndex % total) + total) % total;

  return `
    <div class="carousel ${extraClass}" data-index="${idx}" data-total="${total}">
      <span class="carousel-counter">${idx + 1} / ${total}</span>
      <div class="carousel-stage">
        ${slides
          .map(
            (s, i) => `
          <div class="carousel-slide ${i === idx ? 'is-active' : ''}" style="--slide-bg: ${s.accent || '#ECEBF8'}">
            ${
              s.src
                ? `<img src="${assetPath(s.src)}" alt="${escapeHTML(s.caption || item.title)}" loading="lazy">`
                : `<div class="slide-placeholder">
                    <span class="slide-chip">${escapeHTML(item.category)}</span>
                    <strong>${escapeHTML(s.label || item.title)}</strong>
                    <span>${escapeHTML(s.caption || '')}</span>
                  </div>`
            }
          </div>
        `
          )
          .join('')}
      </div>
      ${
        total > 1
          ? `
        <button class="carousel-btn carousel-prev" type="button" aria-label="Imagen anterior">‹</button>
        <button class="carousel-btn carousel-next" type="button" aria-label="Imagen siguiente">›</button>
        <div class="carousel-dots" role="tablist" aria-label="Seleccionar imagen del proyecto">
          ${slides
            .map(
              (_, i) =>
                `<button class="carousel-dot ${i === idx ? 'is-active' : ''}" type="button" data-slide="${i}" aria-label="Ver imagen ${i + 1} de ${total}"></button>`
            )
            .join('')}
        </div>
      `
          : ''
      }
    </div>
  `;
}

function buildPhoneMockupHTML(item) {
  const slides = getSlides(item);
  const total = slides.length;
  return `
    <div class="work-phone" aria-label="Mockup móvil de ${escapeHTML(item.title)}">
      <div class="work-phone-screen">
        <div class="work-phone-bar" aria-hidden="true">
          <span class="work-phone-time">9:41</span>
          <span class="work-phone-notch"></span>
          <span class="work-phone-signal">5G ▮▮▮</span>
        </div>
        ${buildCarouselHTML(item, 0, 'phone-carousel')}
        <div class="work-phone-footer" aria-hidden="true">
          <span class="work-phone-homebar"></span>
        </div>
      </div>
    </div>
    <div class="work-desc-card">
      <div class="work-desc-top">
        <span class="card-meta">${escapeHTML(item.category)}</span>
        <span class="work-slide-badge">${total} ${total === 1 ? 'pantalla' : 'pantallas'}</span>
      </div>
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.description)}</p>
      <button class="button button-outline gallery-expand" type="button" data-open="${escapeHTML(item.id)}">
        Ver en grande ↗
      </button>
    </div>
  `;
}

function updateCarousel(carouselEl, nextIndex) {
  const slides = carouselEl.querySelectorAll('.carousel-slide');
  const dots = carouselEl.querySelectorAll('.carousel-dot');
  const counter = carouselEl.querySelector('.carousel-counter');
  const total = slides.length;
  if (!total) return;

  const idx = ((nextIndex % total) + total) % total;
  carouselEl.dataset.index = String(idx);
  slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
  dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  if (counter) counter.textContent = `${idx + 1} / ${total}`;
}

function openModal(item, startIndex = 0) {
  if (!item || !modal) return;
  const panel = modal.querySelector('.modal-panel');
  const oldImg = panel.querySelector(':scope > img');
  if (oldImg) oldImg.remove();
  panel.querySelector('.modal-media')?.remove();
  panel.querySelector('.modal-layout')?.remove();

  const slides = getSlides(item);
  const total = slides.length;

  const layout = document.createElement('div');
  layout.className = 'modal-layout';
  layout.innerHTML = `
    <div class="modal-phone-col">
      <div class="work-phone modal-phone" aria-label="Mockup Android de ${escapeHTML(item.title)}">
        <div class="work-phone-screen">
          <div class="work-phone-bar" aria-hidden="true">
            <span class="work-phone-time">9:41</span>
            <span class="work-phone-notch"></span>
            <span class="work-phone-signal">5G ▮▮▮</span>
          </div>
          ${buildCarouselHTML(item, startIndex, 'modal-carousel')}
          <div class="work-phone-footer" aria-hidden="true">
            <span class="work-phone-homebar"></span>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-info-col">
      <div class="work-desc-top">
        <span class="card-meta">${escapeHTML(item.category)}</span>
        <span class="work-slide-badge">${total} ${total === 1 ? 'pantalla' : 'pantallas'}</span>
      </div>
      <div class="modal-caption">${escapeHTML(item.title)}</div>
      <p class="modal-desc">${escapeHTML(item.description || '')}</p>
      <p class="modal-hint">Desliza sobre la pantalla o usa las flechas para recorrer las vistas.</p>
    </div>
  `;

  panel.querySelector(':scope > .modal-caption')?.remove();
  panel.querySelector(':scope > .modal-desc')?.remove();
  panel.appendChild(layout);

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  modal.querySelector('.modal-close')?.focus();
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

try {
  all = await getProjects();
  const cats = ['Todos', ...new Set(all.map((x) => x.category))];

  filters.innerHTML = cats
    .map(
      (c, i) =>
        `<button class="filter-chip" type="button" data-filter="${escapeHTML(c)}" aria-pressed="${i === 0}">${escapeHTML(c)}</button>`
    )
    .join('');

  function render(cat = 'Todos') {
    const items = cat === 'Todos' ? all : all.filter((x) => x.category === cat);
    gallery.innerHTML =
      items
        .map(
          (item) => `
        <article class="phone-work-item" id="card-${escapeHTML(item.id)}" data-id="${escapeHTML(item.id)}">
          ${buildPhoneMockupHTML(item)}
        </article>
      `
        )
        .join('') || '<p class="empty-state">No hay trabajos en esta categoría todavía.</p>';
  }

  render();

  // Enlace directo desde la landing (?id=project-01): resalta el mockup y lo abre en el modal
  const initialId = getQueryParam('id');
  if (initialId) {
    const target = all.find((x) => String(x.id) === String(initialId));
    if (target) {
      const cardEl = document.querySelector(`#card-${CSS.escape(target.id)}`);
      if (cardEl) {
        cardEl.classList.add('is-highlighted');
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      openModal(target, 0);
    }
  }

  filters.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    filters.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render(b.dataset.filter);
  });

  gallery.addEventListener('click', (e) => {
    const carousel = e.target.closest('.carousel');
    if (carousel) {
      const current = Number(carousel.dataset.index || 0);
      if (e.target.closest('.carousel-prev')) {
        updateCarousel(carousel, current - 1);
        return;
      }
      if (e.target.closest('.carousel-next')) {
        updateCarousel(carousel, current + 1);
        return;
      }
      const dot = e.target.closest('.carousel-dot');
      if (dot) {
        updateCarousel(carousel, Number(dot.dataset.slide));
        return;
      }
      if (e.target.closest('.carousel-stage')) {
        const card = carousel.closest('.phone-work-item');
        const item = all.find((x) => String(x.id) === card?.dataset.id);
        if (item) openModal(item, current);
        return;
      }
    }

    const openBtn = e.target.closest('[data-open]');
    if (openBtn) {
      const card = openBtn.closest('.phone-work-item');
      const item = all.find((x) => String(x.id) === openBtn.dataset.open);
      const current = Number(card?.querySelector('.carousel')?.dataset.index || 0);
      if (item) openModal(item, current);
    }
  });

  // Soporte táctil (swipe horizontal) dentro de cada pantalla de celular
  let touchStartX = 0;
  let touchCarousel = null;
  gallery.addEventListener(
    'touchstart',
    (e) => {
      const c = e.target.closest('.phone-carousel');
      if (!c || e.touches.length !== 1) return;
      touchCarousel = c;
      touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );

  gallery.addEventListener(
    'touchend',
    (e) => {
      if (!touchCarousel || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 36) {
        const current = Number(touchCarousel.dataset.index || 0);
        updateCarousel(touchCarousel, dx < 0 ? current + 1 : current - 1);
      }
      touchCarousel = null;
    },
    { passive: true }
  );

  modal.addEventListener('click', (e) => {
    if (e.target.matches('[data-close], .modal-close')) {
      closeModal();
      return;
    }
    const carousel = e.target.closest('.modal-carousel');
    if (!carousel) return;
    const current = Number(carousel.dataset.index || 0);
    if (e.target.closest('.carousel-prev')) updateCarousel(carousel, current - 1);
    if (e.target.closest('.carousel-next')) updateCarousel(carousel, current + 1);
    const dot = e.target.closest('.carousel-dot');
    if (dot) updateCarousel(carousel, Number(dot.dataset.slide));
  });

  let modalTouchStartX = 0;
  let modalTouchCarousel = null;
  modal.addEventListener(
    'touchstart',
    (e) => {
      const c = e.target.closest('.modal-carousel');
      if (!c || e.touches.length !== 1) return;
      modalTouchCarousel = c;
      modalTouchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );

  modal.addEventListener(
    'touchend',
    (e) => {
      if (!modalTouchCarousel || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - modalTouchStartX;
      if (Math.abs(dx) > 36) {
        const current = Number(modalTouchCarousel.dataset.index || 0);
        updateCarousel(modalTouchCarousel, dx < 0 ? current + 1 : current - 1);
      }
      modalTouchCarousel = null;
    },
    { passive: true }
  );

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    const carousel = modal.querySelector('.modal-carousel');
    if (e.key === 'Escape') closeModal();
    if (carousel && e.key === 'ArrowRight') updateCarousel(carousel, Number(carousel.dataset.index) + 1);
    if (carousel && e.key === 'ArrowLeft') updateCarousel(carousel, Number(carousel.dataset.index) - 1);
  });
} catch (e) {
  showError(gallery, 'No se pudieron cargar los trabajos.');
}

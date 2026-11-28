import { initLayout } from '../components/init.js';
import { getCaseStudies } from '../api.js';
import { caseCard } from '../components/cards.js';
import { observeReveals, showError } from '../utils.js';

await initLayout();

const grid = document.querySelector('#case-grid');
const filters = document.querySelector('#case-filters');

try {
  const items = await getCaseStudies();
  const categories = ['Todos', ...new Set(items.map((x) => x.category))];
  filters.innerHTML = categories
    .map(
      (c, i) =>
        `<button class="filter-chip" type="button" data-filter="${c}" aria-pressed="${i === 0}">${c}</button>`
    )
    .join('');

  function render(category = 'Todos') {
    const filtered = category === 'Todos' ? items : items.filter((x) => x.category === category);
    grid.innerHTML = filtered.length
      ? filtered.map(caseCard).join('')
      : '<p class="empty-state">No hay casos en esta categoría todavía.</p>';
    observeReveals();
  }

  render();

  filters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    filters.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
    render(btn.dataset.filter);
  });
} catch (e) {
  showError(grid, 'No se pudieron cargar los casos. Ejecuta el sitio mediante un servidor local.');
}

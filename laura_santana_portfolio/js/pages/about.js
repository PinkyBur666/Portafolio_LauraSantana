import { initLayout } from '../components/init.js';
import { getProfile } from '../api.js';
import { escapeHTML, observeReveals, showError } from '../utils.js';

await initLayout();

try {
  const data = await getProfile();
  document.querySelector('#experience-list').innerHTML = data.experience
    .map(
      (x) => `
    <article class="info-card reveal">
      <small>${escapeHTML(x.period)}</small>
      <h3>${escapeHTML(x.title)}</h3>
      <p>${escapeHTML(x.description)}</p>
    </article>
  `
    )
    .join('');

  document.querySelector('#skills-list').innerHTML = data.skills
    .map(
      (x, i) => `<span class="skill-tag" style="--r:${i % 2 ? '-2' : '2'}deg">${escapeHTML(x)}</span>`
    )
    .join('');

  observeReveals();
} catch (e) {
  showError(document.querySelector('#experience-list'), 'No se pudo cargar el perfil.');
}

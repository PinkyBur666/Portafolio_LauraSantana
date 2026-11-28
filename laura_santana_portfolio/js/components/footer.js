export function renderFooter() {
  const host = document.querySelector('#site-footer');
  if (!host) return;

  const contactHref = document.body.dataset.page === 'home' ? 'pages/contact.html' : 'contact.html';

  host.innerHTML = `
    <footer class="site-footer">
      <span>© ${new Date().getFullYear()} Laura Santana · Diseñado con intención ✳</span>
      <div class="footer-links">
        <a href="https://www.behance.net/" target="_blank" rel="noreferrer">Behance</a>
        <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn</a>
        <a href="${contactHref}" class="contact-footer-link">Contacto</a>
      </div>
    </footer>
  `;
}

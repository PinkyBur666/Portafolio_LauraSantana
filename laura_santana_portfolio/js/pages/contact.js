import { initLayout } from '../components/init.js';
import { submitWeb3Form } from '../services/web3forms.js';

await initLayout();

const form = document.querySelector('#contact-form');
const submitBtn = document.querySelector('#submit-btn');
const feedback = document.querySelector('#form-feedback');
const copyBtn = document.querySelector('#copy-email');

function setFeedback(message, type = '') {
  feedback.textContent = message;
  feedback.dataset.state = type;
}

// Botón de copiar correo
copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    setFeedback('¡Correo copiado al portapapeles!', 'success');
  } catch {
    setFeedback(`No se pudo copiar automáticamente. Usa ${copyBtn.dataset.email}`, 'error');
  }
});

// Envío del formulario con Web3Forms
form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    setFeedback('Revisa los campos obligatorios antes de enviar.', 'error');
    return;
  }

  const originalLabel = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Enviando...';
  setFeedback('Enviando tu mensaje...', 'loading');

  const result = await submitWeb3Form(form);

  if (result.ok) {
    setFeedback(result.message, 'success');
    form.reset();
    // Reinicia el widget de hCaptcha si está cargado
    if (window.hcaptcha) {
      window.hcaptcha.reset();
    }
  } else {
    setFeedback(result.message, 'error');
  }

  submitBtn.disabled = false;
  submitBtn.textContent = originalLabel;
});
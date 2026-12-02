const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

// Reemplaza este valor con tu Access Key de Web3Forms
export const WEB3FORMS_ACCESS_KEY = 'e12fd587-7b1f-4b9b-bf8a-008694eca177';


/**
 * Adapta un formulario HTML a los requerimientos de la API de Web3Forms
 * e incluye validaciones de seguridad (honeypot + hCaptcha gratuito).
 *
 * @param {HTMLFormElement} form
 * @param {Object} [options]
 * @param {string} [options.accessKey]
 * @param {string} [options.fromName]
 * @param {boolean} [options.requireCaptcha]
 * @returns {Promise<{ ok: boolean, message: string, data?: any }>}
 */
export async function submitWeb3Form(form, options = {}) {
  const {
    accessKey = WEB3FORMS_ACCESS_KEY,
    fromName = 'Portafolio — Laura Santana',
    requireCaptcha = true,
  } = options;

  if (!accessKey || accessKey === 'TU_ACCESS_KEY_AQUI') {
    return {
      ok: false,
      message: 'Falta configurar el Access Key de Web3Forms en js/services/web3forms.js.',
    };
  }

  const formData = new FormData(form);

  // 1. Seguridad Honeypot: si un bot marcó el campo oculto, abortamos silenciosamente
  if (formData.get('botcheck')) {
    return {
      ok: true,
      message: 'Mensaje enviado correctamente.',
    };
  }

  // 2. Seguridad hCaptcha (incluido en el plan gratuito de Web3Forms)
  const hCaptchaToken = formData.get('h-captcha-response');
  if (requireCaptcha && !hCaptchaToken) {
    return {
      ok: false,
      message: 'Por favor, completa la verificación de seguridad (captcha) antes de enviar.',
    };
  }

  // 3. Adaptación del payload a los requerimientos de la API
  const payload = Object.fromEntries(formData.entries());
  payload.access_key = accessKey;
  payload.from_name = fromName;
  payload.subject = payload.subject?.trim()
    ? `[Portafolio] ${payload.subject.trim()}`
    : 'Nuevo mensaje desde el portafolio';

  // Eliminamos el honeypot vacío antes de serializar a JSON
  delete payload.botcheck;

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      return {
        ok: true,
        message: '¡Gracias por escribir! Tu mensaje fue enviado correctamente.',
        data,
      };
    }

    return {
      ok: false,
      message: data.message || 'No se pudo enviar el mensaje. Intenta nuevamente.',
      data,
    };
  } catch (error) {
    return {
      ok: false,
      message: 'Error de conexión al enviar el formulario. Revisa tu internet e inténtalo de nuevo.',
    };
  }
}
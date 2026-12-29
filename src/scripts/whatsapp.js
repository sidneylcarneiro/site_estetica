/**
 * whatsapp.js
 * Montagem segura de URLs do WhatsApp e tratamento do formulário de contato.
 *
 * Regras de segurança aplicadas:
 * - nenhum uso de innerHTML (apenas textContent / DOM APIs);
 * - encodeURIComponent em toda mensagem antes de entrar na URL;
 * - números normalizados para dígitos (a API wa.me não aceita "+");
 * - links externos sempre com target="_blank" + rel="noopener noreferrer".
 */

/** Número fictício de exemplo — troque pelo número real (somente dígitos, com DDI). */
const WHATSAPP_PHONE = '5511999998888';

const GENERIC_MESSAGE = 'Olá! Vim pelo site da Lumière e gostaria de agendar uma avaliação.';

/** Remove caracteres de controle e limita o tamanho — nunca interpola HTML. */
export function sanitizeText(value, maxLength = 600) {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Nome de procedimento: alfanumérico, acentos, espaço e poucos sinais. */
export function sanitizeProcedureName(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/[^0-9A-Za-zÀ-ÖØ-öø-ÿ\s&.+-]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 80);
}

/** Monta a URL do WhatsApp com a mensagem codificada. */
export function buildWhatsAppUrl(message, phone = WHATSAPP_PHONE) {
  const digits = String(phone).replace(/\D/g, '');
  const text = encodeURIComponent(sanitizeText(message));
  return `https://wa.me/${digits}?text=${text}`;
}

/** URL para um procedimento específico (ou mensagem genérica, se vazio). */
export function buildProcedureUrl(procedure) {
  const name = sanitizeProcedureName(procedure);
  const message = name
    ? `Olá! Vim pelo site da Lumière e gostaria de agendar uma avaliação de ${name}.`
    : GENERIC_MESSAGE;
  return buildWhatsAppUrl(message);
}

/**
 * Reescreve todos os links [data-whatsapp] com a URL correta.
 * O HTML já traz um href estático (funciona sem JS); aqui o link passa a ser
 * gerado dinamicamente conforme o data-procedure de cada botão.
 */
export function initWhatsAppLinks() {
  const links = document.querySelectorAll('[data-whatsapp]');

  links.forEach((link) => {
    const procedure = link.dataset.procedure || '';
    link.setAttribute('href', buildProcedureUrl(procedure));
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });

  return links.length;
}

/** Mensagem enviada a partir do formulário de contato. */
function buildFormMessage({ name, phone, procedure, message }) {
  const parts = [`Olá! Meu nome é ${sanitizeText(name, 80)}.`];
  const safeProcedure = sanitizeProcedureName(procedure);

  if (safeProcedure) {
    parts.push(`Tenho interesse em: ${safeProcedure}.`);
  }
  if (phone) {
    parts.push(`Meu WhatsApp para retorno: ${sanitizeText(phone, 20)}.`);
  }
  if (message) {
    parts.push(sanitizeText(message, 500));
  }

  return parts.join(' ');
}

function setStatus(statusElement, message, state) {
  if (!statusElement) {
    return;
  }
  statusElement.textContent = message;
  statusElement.dataset.state = state;
  statusElement.hidden = false;
}

function clearFieldErrors(form) {
  form.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
}

function markInvalidFields(form) {
  form.querySelectorAll('input, select, textarea').forEach((field) => {
    if (field.name === 'website') {
      return;
    }
    if (!field.checkValidity()) {
      field.setAttribute('aria-invalid', 'true');
    }
  });
}

/**
 * Validação no cliente + abertura do WhatsApp com a mensagem formatada.
 * A validação nativa do navegador é mantida como primeira barreira
 * (required, pattern, maxlength) e reforçada aqui antes do envio.
 */
export function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) {
    return;
  }

  const statusElement = document.getElementById('form-status');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFieldErrors(form);

    // Honeypot: campo oculto preenchido indica bot — encerra em silêncio.
    const honeypot = form.elements.namedItem('website');
    if (honeypot && typeof honeypot.value === 'string' && honeypot.value.trim() !== '') {
      return;
    }

    if (!form.checkValidity()) {
      markInvalidFields(form);
      setStatus(statusElement, 'Confira os campos destacados antes de enviar.', 'error');
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid instanceof HTMLElement) {
        firstInvalid.focus();
      }
      return;
    }

    const payload = {
      name: form.elements.namedItem('name').value,
      phone: form.elements.namedItem('phone').value,
      procedure: form.elements.namedItem('procedure').value,
      message: form.elements.namedItem('message').value
    };

    const url = buildWhatsAppUrl(buildFormMessage(payload));
    setStatus(statusElement, 'Tudo certo! Abrimos o WhatsApp com a sua mensagem — é só enviar.', 'success');
    window.open(url, '_blank', 'noopener,noreferrer');
    form.reset();
  });

  form.addEventListener('input', (event) => {
    const field = event.target;
    if (field instanceof HTMLElement && field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
      field.removeAttribute('aria-invalid');
    }
  });
}

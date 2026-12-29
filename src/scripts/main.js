/**
 * main.js
 * Ponto de entrada dos scripts (carregado como ES Module, com defer implícito).
 * Orquestra os módulos de navegação, FAQ, WhatsApp e as animações de entrada.
 */

import { initNavigation } from './navigation.js';
import { initFaq } from './faq.js';
import { initWhatsAppLinks, initContactForm } from './whatsapp.js';

const REVEAL_SELECTOR = [
  '.card',
  '.pillar',
  '.testimonial',
  '.faq__item',
  '.form-card',
  '.info-card',
  '.differentials__figure'
].join(', ');

/**
 * Revela os blocos conforme entram na viewport.
 * - respeita prefers-reduced-motion;
 * - a classe .reveal é adicionada por JS, então sem JS o conteúdo já aparece visível.
 */
function initReveal() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    return;
  }

  const targets = Array.from(document.querySelectorAll(REVEAL_SELECTOR));

  if (targets.length === 0) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries, revealObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );

  targets.forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}

function start() {
  try {
    initNavigation();
    initFaq();
    initWhatsAppLinks();
    initContactForm();
    initReveal();
  } catch (error) {
    // Falha em um módulo não deve impedir o funcionamento dos demais.
    console.error('Erro ao inicializar os módulos da página:', error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}

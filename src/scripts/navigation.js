/**
 * navigation.js
 * Menu mobile (drawer acessível com focus trap), estado do cabeçalho no scroll
 * e marcação da seção ativa na navegação.
 *
 * Sem estilos inline: o estado é sempre uma classe CSS (.is-open, .is-scrolled).
 */

const DESKTOP_MEDIA_QUERY = '(min-width: 960px)';
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initNavigation() {
  const header = document.querySelector('.site-header');
  const toggleButton = document.getElementById('menu-toggle');
  const drawer = document.getElementById('menu-mobile');
  const backdrop = document.getElementById('drawer-backdrop');
  const closeButton = document.getElementById('drawer-close');

  let isOpen = false;
  let lastFocusedElement = null;

  const getFocusable = () =>
    drawer ? Array.from(drawer.querySelectorAll(FOCUSABLE_SELECTOR)) : [];

  function openDrawer() {
    if (!drawer || !toggleButton || isOpen) {
      return;
    }

    lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    isOpen = true;

    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop?.classList.add('is-open');
    toggleButton.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');

    const focusable = getFocusable();
    if (focusable.length > 0) {
      focusable[0].focus();
    }
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!drawer || !isOpen) {
      return;
    }

    isOpen = false;

    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop?.classList.remove('is-open');
    toggleButton?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');

    if (restoreFocus) {
      // Em navegadores que não focam botões via clique (ex.: Safari), o foco
      // volta para o próprio gatilho do menu — nunca fica perdido no <body>.
      const target =
        lastFocusedElement && lastFocusedElement !== document.body ? lastFocusedElement : toggleButton;
      target?.focus();
    }
    lastFocusedElement = null;
  }

  toggleButton?.addEventListener('click', () => {
    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  closeButton?.addEventListener('click', () => closeDrawer());
  backdrop?.addEventListener('click', () => closeDrawer());

  // Fecha o drawer ao escolher um destino de navegação.
  drawer?.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeDrawer({ restoreFocus: false }));
  });

  // Esc fecha e Tab fica contido dentro do drawer enquanto ele está aberto.
  document.addEventListener('keydown', (event) => {
    if (!isOpen) {
      return;
    }

    if (event.key === 'Escape') {
      closeDrawer();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusable = getFocusable();
    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Ao voltar para o layout desktop, garante que o drawer não fique "preso".
  const desktopQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) {
      closeDrawer({ restoreFocus: false });
    }
  });

  // Estado do cabeçalho no scroll (requestAnimationFrame evita reflow em excesso).
  if (header) {
    let ticking = false;

    const updateHeaderState = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateHeaderState);
        }
      },
      { passive: true }
    );

    updateHeaderState();
  }

  // Marca a seção visível na navegação principal (aria-current).
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));

  if ('IntersectionObserver' in window && navLinks.length > 0) {
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href') || ''))
      .filter((section) => section instanceof HTMLElement);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          const currentHash = `#${entry.target.id}`;

          navLinks.forEach((link) => {
            if (link.getAttribute('href') === currentHash) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

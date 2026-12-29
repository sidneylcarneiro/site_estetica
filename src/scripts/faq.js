/**
 * faq.js
 * Acordeão acessível: o estado visual e o estado exposto às tecnologias
 * assistivas são controlados por aria-expanded / aria-hidden (definidos no HTML),
 * mantendo um único item aberto por vez.
 *
 * Nenhum HTML é injetado: apenas classList e atributos ARIA.
 */

const ITEM_SELECTOR = '.faq__item';
const QUESTION_SELECTOR = '.faq__question';
const PANEL_SELECTOR = '.faq__panel';

/**
 * Aplica o estado de expansão em um item do acordeão.
 * @param {HTMLElement} item
 * @param {boolean} expanded
 */
function setExpanded(item, expanded) {
  const button = item.querySelector(QUESTION_SELECTOR);
  const panel = item.querySelector(PANEL_SELECTOR);

  if (!button || !panel) {
    return;
  }

  button.setAttribute('aria-expanded', String(expanded));
  panel.setAttribute('aria-hidden', String(!expanded));
  item.classList.toggle('is-open', expanded);
}

export function initFaq() {
  const items = Array.from(document.querySelectorAll(ITEM_SELECTOR));

  if (items.length === 0) {
    return;
  }

  items.forEach((item, index) => {
    const button = item.querySelector(QUESTION_SELECTOR);

    if (!button) {
      return;
    }

    // Sincroniza o estado inicial (o HTML já vem fechado; isto garante consistência).
    setExpanded(item, button.getAttribute('aria-expanded') === 'true');

    button.addEventListener('click', () => {
      const isExpanded = button.getAttribute('aria-expanded') === 'true';

      // Fecha os demais itens: acordeão previsível e leitura sequencial.
      items.forEach((otherItem) => {
        if (otherItem !== item) {
          setExpanded(otherItem, false);
        }
      });

      setExpanded(item, !isExpanded);
    });

    // Navegação por teclado entre as perguntas (setas, Home e End).
    button.addEventListener('keydown', (event) => {
      const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
      if (!keys.includes(event.key)) {
        return;
      }

      event.preventDefault();

      let targetIndex = index;
      if (event.key === 'ArrowDown') {
        targetIndex = (index + 1) % items.length;
      } else if (event.key === 'ArrowUp') {
        targetIndex = (index - 1 + items.length) % items.length;
      } else if (event.key === 'Home') {
        targetIndex = 0;
      } else if (event.key === 'End') {
        targetIndex = items.length - 1;
      }

      const targetButton = items[targetIndex].querySelector(QUESTION_SELECTOR);
      if (targetButton) {
        targetButton.focus();
      }
    });
  });
}

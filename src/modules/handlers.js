import { state } from './state.js';
import { toggleFavourite } from './favourites.js';

export function attachEventListeners(renderCallback) {
  const app = document.getElementById('app');

  if (app._listenersAttached) return;
  app._listenersAttached = true;

  app.onclick = (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      const tab = tabBtn.dataset.tab;
      if (tab !== state.currentTab) {
        state.currentTab = tab;
        renderCallback();
      }
      return;
    }

    const heart = e.target.closest('.heart-icon');
    if (heart) {
      e.stopPropagation();
      const catId = heart.dataset.id;
      const catUrl = heart.dataset.url;
      heart.classList.toggle('active');
      toggleFavourite(catId, catUrl, renderCallback);
      return;
    }
  };

  app.onmousedown = (e) => {
    const card = e.target.closest('.cat-card');
    if (card) card.classList.add('is-pressed');
  };

  app.onmouseup = (e) => {
    const card = e.target.closest('.cat-card');
    if (card) card.classList.remove('is-pressed');
  };

  app.onmouseleave = (e) => {
    const card = e.target.closest('.cat-card');
    if (card) card.classList.remove('is-pressed');
  };
}

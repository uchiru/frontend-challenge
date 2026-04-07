import { state } from './state.js';
import { toggleFavourite } from './favourites.js';

export function attachTabListeners(renderCallback) {
  document.querySelectorAll('.tab-btn-all, .tab-btn-fav').forEach((btn) => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', (e) => {
      const tab = e.currentTarget.dataset.tab;
      if (tab === state.currentTab) return;
      state.currentTab = tab;
      if (renderCallback) renderCallback();
    });
  });
}

export function attachHeartListeners(renderCallback) {
  document.querySelectorAll('.heart-icon').forEach((heart) => {
    const newHeart = heart.cloneNode(true);
    heart.parentNode.replaceChild(newHeart, heart);
    newHeart.addEventListener('click', (e) => {
      e.stopPropagation();
      const catId = e.currentTarget.dataset.id;
      const catUrl = e.currentTarget.dataset.url;
      toggleFavourite(catId, catUrl, renderCallback);
    });
  });
}

import { state } from './state.js';
import { toggleFavourite } from './favourites.js';

export function attachTabListeners(renderCallback) {
  const tabs = document.querySelectorAll('.tab-btn-all, .tab-btn-fav');
  tabs.forEach((btn) => {
    btn.onclick = (e) => {
      const tab = e.currentTarget.dataset.tab;
      if (tab === state.currentTab) return;
      state.currentTab = tab;
      renderCallback();
    };
  });
}

export function attachHeartListeners(renderCallback) {
  document.querySelectorAll('.heart-icon').forEach((heart) => {
    const isFav = heart.classList.contains('active');

    heart.onmouseenter = () => {
      if (heart.classList.contains('active')) {
        heart.src = './assets/icons/hovered-heart.svg';
      } else {
        heart.src = './assets/icons/hovered-block.svg';
      }
    };

    heart.onmouseleave = () => {
      if (heart.classList.contains('active')) {
        heart.src = './assets/icons/clicked-heart.svg';
      } else {
        heart.src = './assets/icons/hovered-block.svg';
      }
    };

    heart.onclick = (e) => {
      e.stopPropagation();
      const catId = heart.dataset.id;
      const catUrl = heart.dataset.url;

      // Меняем визуально сразу, до вызова render
      if (!heart.classList.contains('active')) {
        heart.src = './assets/icons/clicked-heart.svg';
        heart.classList.add('active');
      } else {
        heart.src = './assets/icons/hovered-block.svg';
        heart.classList.remove('active');
      }

      toggleFavourite(catId, catUrl, renderCallback);
    };
  });
}

export function attachCardListeners() {
  document.querySelectorAll('.cat-card').forEach((card) => {
    card.onmousedown = () => {
      card.style.transform = 'scale(0.98)';
      card.style.boxShadow = '0px 4px 12px rgba(0, 0, 0, 0.3)';
    };
    card.onmouseup = () => {
      card.style.transform = '';
      card.style.boxShadow = '';
    };
    card.onmouseleave = () => {
      card.style.transform = '';
      card.style.boxShadow = '';
    };
  });
}

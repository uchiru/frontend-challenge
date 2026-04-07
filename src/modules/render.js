import { state } from './state.js';
import { isFavourite } from './favourites.js';
import {
  attachTabListeners,
  attachHeartListeners,
  attachCardListeners,
} from './handlers.js';
import { observeLoader } from './observer.js';
import { loadCats } from './api.js';

const app = document.getElementById('app');

export function render() {
  const catsToShow =
    state.currentTab === 'all' ? state.allCats : state.favourites;

  let html = `
    <div class="header">
      <button class="tab-btn-all ${state.currentTab === 'all' ? 'active' : ''}" data-tab="all">Все котики</button>
      <button class="tab-btn-fav ${state.currentTab === 'favourites' ? 'active' : ''}" data-tab="favourites">Любимые котики</button>
    </div>
  `;

  if (catsToShow.length === 0) {
    const message =
      state.currentTab === 'all'
        ? 'Загружаем котиков...'
        : 'Нет любимых котиков';
    html += `<div class="loader">${message}</div>`;
    app.innerHTML = html;
    attachTabListeners(render);
    if (state.currentTab === 'all') loadCats(render);
    return;
  }

  html += `<div class="cats-grid">`;

  for (let cat of catsToShow) {
    const fav = isFavourite(cat.id);
    const heartSrc = fav
      ? './assets/icons/clicked-heart.svg'
      : './assets/icons/hovered-block.svg';
    const activeClass = fav ? 'active' : '';

    html += `
      <div class="cat-card">
        <img src="${cat.url}" alt="cat" class="cat-img">
        <img class="heart-icon ${activeClass}" 
             src="${heartSrc}" 
             data-id="${cat.id}" 
             data-url="${cat.url}">
      </div>
    `;
  }

  html += `</div>`;

  if (state.currentTab === 'all' && state.hasMore) {
    html += `<div class="loader" id="loader">загружаем еще котиков...</div>`;
  }

  app.innerHTML = html;

  attachTabListeners(render);
  attachHeartListeners(render);
  attachCardListeners();

  if (state.currentTab === 'all' && state.hasMore) {
    observeLoader(render);
  }
}

import { state } from './state.js';
import { isFavourite } from './favourites.js';
import { attachTabListeners, attachHeartListeners } from './handlers.js';
import { observeLoader } from './observer.js';
import { loadCats } from './api.js';

const app = document.getElementById('app');

export function render() {
  const catsToShow =
    state.currentTab === 'all' ? state.allCats : state.favourites;

  if (catsToShow.length === 0 && state.currentTab === 'all') {
    app.innerHTML = `
      <div class="header">
        <button class="tab-btn-all active" data-tab="all">Все котики</button>
        <button class="tab-btn-fav" data-tab="favourites">Любимые котики</button>
      </div>
      <div class="loader">Загружаем котиков...</div>
    `;
    loadCats(render);
    return;
  }

  if (catsToShow.length === 0 && state.currentTab === 'favourites') {
    app.innerHTML = `
      <div class="header">
        <button class="tab-btn-all" data-tab="all">Все котики</button>
        <button class="tab-btn-fav active" data-tab="favourites">Любимые котики</button>
      </div>
      <div class="loader">Нет любимых котиков</div>
    `;
    attachTabListeners(render);
    return;
  }

  let html = `
    <div class="header">
      <button class="tab-btn-all ${state.currentTab === 'all' ? 'active' : ''}" data-tab="all">Все котики</button>
      <button class="tab-btn-fav ${state.currentTab === 'favourites' ? 'active' : ''}" data-tab="favourites">Любимые котики</button>
    </div>
    <div class="cats-grid">
  `;

  for (let cat of catsToShow) {
    const catId = cat.id;
    const catUrl = cat.url;
    const fav = isFavourite(catId);
    const heartSrc = fav
      ? './assets/icons/clicked-heart.svg'
      : './assets/icons/hovered-heart.svg';

    html += `
      <div class="cat-card" data-id="${catId}" data-url="${catUrl}">
        <img src="${catUrl}" alt="cat" loading="lazy">
        <img class="heart-icon" src="${heartSrc}" data-id="${catId}" data-url="${catUrl}">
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

  if (state.currentTab === 'all' && state.hasMore) {
    observeLoader(render);
  }
}

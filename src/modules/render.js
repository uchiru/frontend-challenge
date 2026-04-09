import { state } from './state.js';
import { isFavourite } from './favourites.js';
import { observeLoader } from './observer.js';
import { loadCats } from './api.js';

const app = document.getElementById('app');

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function appendCats(newCats) {
  const grid = document.querySelector('.cats-grid');
  if (!grid) {
    render();
    return;
  }

  let html = '';
  for (let cat of newCats) {
    const fav = isFavourite(cat.id);
    const activeClass = fav ? 'active' : '';
    const safeUrl = escapeHtml(cat.url);
    const safeId = escapeHtml(cat.id);

    html += `
      <div class="cat-card">
        <img src="${safeUrl}" alt="cat" class="cat-img" loading="lazy">
        <div class="heart-icon ${activeClass}" 
             data-id="${safeId}" 
             data-url="${safeUrl}"></div>
      </div>
    `;
  }

  grid.insertAdjacentHTML('beforeend', html);

  const loader = document.getElementById('loader');
  if (loader && state.hasMore && state.currentTab === 'all') {
    grid.after(loader);
  }
}

export function render() {
  const catsToShow =
    state.currentTab === 'all' ? state.allCats : state.favourites;

  let html = `
    <div class="header">
      <button class="tab-btn tab-btn-all ${state.currentTab === 'all' ? 'active' : ''}" data-tab="all">Все котики</button>
      <button class="tab-btn tab-btn-fav ${state.currentTab === 'favourites' ? 'active' : ''}" data-tab="favourites">Любимые котики</button>
    </div>
  `;

  if (catsToShow.length === 0) {
    const message =
      state.currentTab === 'all'
        ? 'Загружаем котиков...'
        : 'Нет любимых котиков';
    html += `<div class="loader">${escapeHtml(message)}</div>`;
    app.innerHTML = html;
    if (state.currentTab === 'all') loadCats(render);
    return;
  }

  html += `<div class="cats-grid">`;

  for (let cat of catsToShow) {
    const fav = isFavourite(cat.id);
    const activeClass = fav ? 'active' : '';
    const safeUrl = escapeHtml(cat.url);
    const safeId = escapeHtml(cat.id);

    html += `
      <div class="cat-card">
        <img src="${safeUrl}" alt="cat" class="cat-img" loading="lazy">
        <div class="heart-icon ${activeClass}" 
             data-id="${safeId}" 
             data-url="${safeUrl}"></div>
      </div>
    `;
  }

  html += `</div>`;

  if (state.currentTab === 'all' && state.hasMore) {
    html += `<div class="loader" id="loader">загружаем еще котиков...</div>`;
  }

  app.innerHTML = html;

  if (state.currentTab === 'all' && state.hasMore) {
    observeLoader(render, appendCats);
  }
}

import { state } from './state.js';
import { loadCats } from './api.js';

export function observeLoader(renderCallback) {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const observer = new IntersectionObserver((entries) => {
    if (
      entries[0].isIntersecting &&
      !state.isLoading &&
      state.hasMore &&
      state.currentTab === 'all'
    ) {
      loadCats(renderCallback);
    }
  });

  observer.observe(loader);
}

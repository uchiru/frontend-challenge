import { state } from './state.js';
import { loadCats } from './api.js';

export function observeLoader(renderCallback, appendCallback) {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const observer = new IntersectionObserver(async (entries) => {
    if (
      entries[0].isIntersecting &&
      !state.isLoading &&
      state.hasMore &&
      state.currentTab === 'all'
    ) {
      const newCats = await loadCats(false);
      if (newCats && newCats.length > 0) {
        if (appendCallback) {
          appendCallback(newCats);
        } else if (renderCallback) {
          renderCallback();
        }
      }
    }
  });

  observer.observe(loader);
}

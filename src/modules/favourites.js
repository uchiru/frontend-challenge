import { state, saveFavourites } from './state.js';

export function toggleFavourite(catId, catUrl, renderCallback) {
  const index = state.favourites.findIndex((f) => f.id === catId);
  if (index === -1) {
    state.favourites.push({ id: catId, url: catUrl });
  } else {
    state.favourites.splice(index, 1);
  }
  saveFavourites();
  if (renderCallback) renderCallback();
}

export function isFavourite(catId) {
  return state.favourites.some((f) => f.id === catId);
}

export const state = {
  currentTab: 'all',
  allCats: [],
  favourites: JSON.parse(localStorage.getItem('favourites') || '[]'),
  page: 0,
  isLoading: false,
  hasMore: true,
};

export function saveFavourites() {
  localStorage.setItem('favourites', JSON.stringify(state.favourites));
}

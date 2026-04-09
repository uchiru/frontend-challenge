import { state } from './state.js';

const API_KEY =
  'live_gA1aafj5zp5NcdNkejcSdnPATy1HPlXsCg5U2VGD0p0UEdlTkJkfpDmU5Wn4jB3ny';
const API_URL = 'https://api.thecatapi.com/v1/images/search';

export async function loadCats(shouldRender = true) {
  if (state.isLoading || !state.hasMore) return [];
  state.isLoading = true;

  try {
    const url = `${API_URL}?limit=15&page=${state.page}&api_key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.length === 0) {
      state.hasMore = false;
      return [];
    } else {
      state.allCats.push(...data);
      state.page++;
      if (shouldRender && typeof shouldRender === 'function') {
        shouldRender();
      }
      return data;
    }
  } catch (error) {
    console.error('Ошибка загрузки:', error);
    return [];
  } finally {
    state.isLoading = false;
  }
}

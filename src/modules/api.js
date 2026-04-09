import { state } from './state.js';

const isLocal =
  location.hostname === 'localhost' || location.hostname === '127.0.0.1';

const API_URL = isLocal ? 'https://thecatapi.com' : '/api/cats/images/search';

const API_KEY =
  'live_gA1aafj5zp5NcdNkejcSdnPATy1HPlXsCg5U2VGD0p0UEdlTkJkfpDmU5Wn4jB3ny';

export async function loadCats(renderCallback = true) {
  if (state.isLoading || !state.hasMore) return [];
  state.isLoading = true;

  try {
    // ВАЖНО: убери /images/search отсюда, так как он уже есть в API_URL выше
    const url = `${API_URL}?limit=15&page=${state.page}&api_key=${API_KEY}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const data = await response.json();

    if (data.length === 0) {
      state.hasMore = false;
      return [];
    }

    state.allCats.push(...data);
    state.page++;

    if (typeof renderCallback === 'function') {
      renderCallback();
    }

    return data;
  } catch (error) {
    console.error('Ошибка загрузки:', error);
    return [];
  } finally {
    state.isLoading = false;
  }
}

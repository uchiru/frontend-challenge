import type { CatApiImage, CatImage } from '../types/cats';

const API_URL = 'https://api.thecatapi.com/v1/images/search';
const API_KEY = import.meta.env.VITE_CAT_API_KEY;

const BLOCKED_URL_PATTERNS = ['tumblr'];
const MAX_ATTEMPTS = 8;
const MIN_REQUEST_SIZE = 10;
const MAX_REQUEST_SIZE = 30;

function mapCatImage(item: CatApiImage): CatImage {
  return {
    id: item.id,
    url: item.url,
    width: item.width,
    height: item.height,
  };
}

function isAllowedCatImage(item: CatApiImage): boolean {
  const normalizedUrl = item.url.toLowerCase();

  return !BLOCKED_URL_PATTERNS.some((pattern) => normalizedUrl.includes(pattern));
}

async function fetchCatsChunk(limit: number): Promise<CatImage[]> {
  const params = new URLSearchParams({
    limit: String(limit),
    size: 'small',
    mime_types: 'jpg,png',
  });

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    headers: API_KEY ? { 'x-api-key': API_KEY } : undefined,
  });

  if (!response.ok) {
    throw new Error('Не удалось загрузить котиков');
  }

  const data = (await response.json()) as CatApiImage[];

  return data.filter(isAllowedCatImage).map(mapCatImage);
}

export async function fetchCatsBatch(targetCount: number): Promise<CatImage[]> {
  const collected: CatImage[] = [];
  const seenIds = new Set<string>();

  let attempts = 0;

  while (collected.length < targetCount && attempts < MAX_ATTEMPTS) {
    attempts += 1;

    const remaining = targetCount - collected.length;
    const requestSize = Math.min(
      MAX_REQUEST_SIZE,
      Math.max(MIN_REQUEST_SIZE, remaining * 2),
    );

    const chunk = await fetchCatsChunk(requestSize);

    for (const cat of chunk) {
      if (!seenIds.has(cat.id)) {
        seenIds.add(cat.id);
        collected.push(cat);
      }

      if (collected.length >= targetCount) {
        break;
      }
    }
  }

  return collected.slice(0, targetCount);
}
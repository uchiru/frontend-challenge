import type { FavoriteCat } from '../types/cats';

const STORAGE_KEY = 'favorite-cats';

function isFavoriteCat(value: unknown): value is FavoriteCat {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.url === 'string' &&
    typeof candidate.width === 'number' &&
    typeof candidate.height === 'number' &&
    typeof candidate.addedAt === 'number'
  );
}

export function getStoredFavorites(): FavoriteCat[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);

    if (!rawValue) {
      return [];
    }

    const parsed: unknown = JSON.parse(rawValue);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isFavoriteCat);
  } catch {
    return [];
  }
}

export function saveStoredFavorites(favorites: FavoriteCat[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // ignore storage write errors
  }
}
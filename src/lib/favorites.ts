import { CatImage } from "./catApi";

const STORAGE_KEY = "cat-favorites";

export function getFavorites(): CatImage[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function isFavorite(id: string): boolean {
  return getFavorites().some((cat) => cat.id === id);
}

export function toggleFavorite(cat: CatImage): CatImage[] {
  const favorites = getFavorites();
  const exists = favorites.some((f) => f.id === cat.id);
  const updated = exists
    ? favorites.filter((f) => f.id !== cat.id)
    : [...favorites, cat];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

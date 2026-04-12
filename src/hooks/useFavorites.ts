import { useState, useCallback } from "react";
import { CatImage } from "@/lib/catApi";
import { getFavorites, toggleFavorite, isFavorite } from "@/lib/favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState<CatImage[]>(getFavorites);

  const toggle = useCallback((cat: CatImage) => {
    const updated = toggleFavorite(cat);
    setFavorites(updated);
  }, []);

  const checkFavorite = useCallback(
    (id: string) => favorites.some((f) => f.id === id),
    [favorites]
  );

  return { favorites, toggle, isFavorite: checkFavorite };
}

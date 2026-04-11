import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CatImage, FavoriteCat } from '../types/cat'
import { readStorage, writeStorage } from '../utils/localStorage'

const FAVORITES_STORAGE_KEY = 'cat-pinterest:favorites:v2'

function isFavoriteCat(candidate: unknown): candidate is FavoriteCat {
  if (!candidate || typeof candidate !== 'object') {
    return false
  }

  const cat = candidate as FavoriteCat

  return (
    typeof cat.id === 'string' &&
    typeof cat.url === 'string' &&
    typeof cat.addedAt === 'number'
  )
}

function normalizeFavoriteCats(data: unknown): FavoriteCat[] {
  if (!Array.isArray(data)) {
    return []
  }

  return data
    .filter(isFavoriteCat)
    .sort((firstCat, secondCat) => secondCat.addedAt - firstCat.addedAt)
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteCat[]>(() => {
    const savedData = readStorage<unknown>(FAVORITES_STORAGE_KEY, [])

    return normalizeFavoriteCats(savedData)
  })

  const favoriteIdSet = useMemo(() => new Set(favorites.map((cat) => cat.id)), [favorites])

  useEffect(() => {
    writeStorage(FAVORITES_STORAGE_KEY, favorites)
  }, [favorites])

  const isFavorite = useCallback((catId: string) => favoriteIdSet.has(catId), [favoriteIdSet])

  const toggleFavorite = useCallback((cat: CatImage) => {
    setFavorites((previousFavorites) => {
      const isAlreadyFavorite = previousFavorites.some((favoriteCat) => favoriteCat.id === cat.id)

      if (isAlreadyFavorite) {
        return previousFavorites.filter((favoriteCat) => favoriteCat.id !== cat.id)
      }

      return [{ ...cat, addedAt: Date.now() }, ...previousFavorites]
    })
  }, [])

  const restoreFavorite = useCallback((favoriteCat: FavoriteCat) => {
    setFavorites((previousFavorites) => {
      if (previousFavorites.some((cat) => cat.id === favoriteCat.id)) {
        return previousFavorites
      }

      return normalizeFavoriteCats([...previousFavorites, favoriteCat])
    })
  }, [])

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    restoreFavorite,
  }
}

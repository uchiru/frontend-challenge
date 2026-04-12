export interface CatImage {
  id: string
  url: string
  width?: number
  height?: number
}

export interface FavoriteCat extends CatImage {
  addedAt: number
}

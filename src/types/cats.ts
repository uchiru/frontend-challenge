export type CatImage = {
  id: string;
  url: string;
  width: number;
  height: number;
};

export type FavoriteCat = CatImage & {
  addedAt: number;
};

export type CatApiImage = {
  id: string;
  url: string;
  width: number;
  height: number;
};
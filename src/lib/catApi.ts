const BASE_URL = "https://api.thecatapi.com/v1";

export interface CatImage {
  id: string;
  url: string;
  width: number;
  height: number;
}

export async function fetchCats(page: number, limit = 20): Promise<CatImage[]> {
  const res = await fetch(
    `${BASE_URL}/images/search?limit=${limit}&page=${page}&order=ASC`
  );
  if (!res.ok) throw new Error("Failed to fetch cats");
  return res.json();
}

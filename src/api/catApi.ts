import type { CatImage } from '../types/cat'

const CAT_API_ENDPOINT = 'https://api.thecatapi.com/v1/images/search'
const DEFAULT_BATCH_SIZE = 15
const DEFAULT_MAX_ATTEMPTS = 2
const REQUEST_TIMEOUT_MS = 6500
const CAT_API_KEY = import.meta.env.VITE_CAT_API_KEY?.trim()

interface RawCatImage {
  id: string
  url: string
  width?: number
  height?: number
}

interface FetchUniqueCatsOptions {
  limit?: number
  attempts?: number
  excludeIds: Set<string>
  signal?: AbortSignal
}

function isRawCatImage(item: unknown): item is RawCatImage {
  if (!item || typeof item !== 'object') {
    return false
  }

  const catImage = item as Partial<RawCatImage>

  return typeof catImage.id === 'string' && typeof catImage.url === 'string'
}

export async function fetchCatsBatch(limit = DEFAULT_BATCH_SIZE, signal?: AbortSignal): Promise<CatImage[]> {
  const query = new URLSearchParams({
    limit: String(limit),
    order: 'RANDOM',
    size: 'med',
  })

  const timeoutController = new AbortController()
  const timeoutId = window.setTimeout(() => {
    timeoutController.abort()
  }, REQUEST_TIMEOUT_MS)

  const onParentAbort = () => timeoutController.abort()

  if (signal) {
    if (signal.aborted) {
      timeoutController.abort()
    } else {
      signal.addEventListener('abort', onParentAbort, { once: true })
    }
  }

  let response: Response

  try {
    response = await fetch(`${CAT_API_ENDPOINT}?${query.toString()}`, {
      headers: CAT_API_KEY ? { 'x-api-key': CAT_API_KEY } : undefined,
      signal: timeoutController.signal,
    })
  } catch (requestError) {
    if (requestError instanceof DOMException && requestError.name === 'AbortError' && !signal?.aborted) {
      throw new Error('Cat API request timed out')
    }

    throw requestError
  } finally {
    window.clearTimeout(timeoutId)
    signal?.removeEventListener('abort', onParentAbort)
  }

  if (!response.ok) {
    throw new Error(`TheCatAPI responded with ${response.status}`)
  }

  const payload = (await response.json()) as unknown

  if (!Array.isArray(payload)) {
    return []
  }

  return payload
    .filter(isRawCatImage)
    .map((catImage) => ({
      id: catImage.id,
      url: catImage.url,
      width: typeof catImage.width === 'number' ? catImage.width : undefined,
      height: typeof catImage.height === 'number' ? catImage.height : undefined,
    }))
}

export async function fetchUniqueCats({
  attempts = DEFAULT_MAX_ATTEMPTS,
  excludeIds,
  limit = DEFAULT_BATCH_SIZE,
  signal,
}: FetchUniqueCatsOptions): Promise<CatImage[]> {
  const uniqueCats: CatImage[] = []
  const seenIds = new Set(excludeIds)

  for (let attempt = 0; attempt < attempts && uniqueCats.length < limit; attempt += 1) {
    const batch = await fetchCatsBatch(limit, signal)

    if (batch.length === 0) {
      break
    }

    for (const cat of batch) {
      if (seenIds.has(cat.id)) {
        continue
      }

      seenIds.add(cat.id)
      uniqueCats.push(cat)

      if (uniqueCats.length >= limit) {
        break
      }
    }
  }

  return uniqueCats
}

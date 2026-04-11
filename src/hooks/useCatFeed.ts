import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchUniqueCats } from '../api/catApi'
import type { CatImage } from '../types/cat'

interface UseCatFeedOptions {
  enabled: boolean
  pageSize?: number
}

const DEFAULT_PAGE_SIZE = 15
const IMAGE_PRELOAD_TIMEOUT_MS = 7000

function preloadCatImage(cat: CatImage, signal: AbortSignal): Promise<boolean> {
  if (typeof Image === 'undefined') {
    return Promise.resolve(true)
  }

  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve(false)
      return
    }

    const image = new Image()
    let isSettled = false
    const timeoutId = window.setTimeout(() => {
      settle(false)
    }, IMAGE_PRELOAD_TIMEOUT_MS)

    const onAbort = () => {
      settle(false)
    }

    const settle = (result: boolean) => {
      if (isSettled) {
        return
      }

      isSettled = true
      window.clearTimeout(timeoutId)
      signal.removeEventListener('abort', onAbort)
      image.onload = null
      image.onerror = null
      resolve(result)
    }

    image.onload = () => settle(true)
    image.onerror = () => settle(false)
    signal.addEventListener('abort', onAbort, { once: true })
    image.src = cat.url
  })
}

async function warmUpCats(cats: CatImage[], signal: AbortSignal): Promise<CatImage[]> {
  const readiness = await Promise.all(
    cats.map(async (cat) => ({
      cat,
      loaded: await preloadCatImage(cat, signal),
    })),
  )

  return readiness.filter((item) => item.loaded).map((item) => item.cat)
}

export function useCatFeed({ enabled, pageSize = DEFAULT_PAGE_SIZE }: UseCatFeedOptions) {
  const [cats, setCats] = useState<CatImage[]>([])
  const [isInitialLoading, setIsInitialLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)

  const knownIdsRef = useRef<Set<string>>(new Set())
  const requestInFlightRef = useRef(false)
  const activeRequestRef = useRef<AbortController | null>(null)

  const prefetchedCatsRef = useRef<CatImage[]>([])
  const prefetchTaskRef = useRef<Promise<void> | null>(null)
  const prefetchAbortRef = useRef<AbortController | null>(null)

  const fetchFreshCats = useCallback(
    async (signal: AbortSignal): Promise<CatImage[]> => {
      const fetchedCats = await fetchUniqueCats({
        excludeIds: knownIdsRef.current,
        limit: pageSize,
        signal,
      })

      if (fetchedCats.length === 0) {
        return []
      }

      return warmUpCats(fetchedCats, signal)
    },
    [pageSize],
  )

  const startPrefetch = useCallback(() => {
    if (!enabled || !hasMore || prefetchTaskRef.current || prefetchedCatsRef.current.length > 0) {
      return
    }

    const prefetchController = new AbortController()
    prefetchAbortRef.current = prefetchController

    const prefetchTask = (async () => {
      try {
        const nextCats = await fetchFreshCats(prefetchController.signal)

        if (prefetchController.signal.aborted) {
          return
        }

        if (nextCats.length > 0) {
          prefetchedCatsRef.current = nextCats
        } else if (knownIdsRef.current.size > 0) {
          setHasMore(false)
        }
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return
        }
      } finally {
        if (prefetchAbortRef.current === prefetchController) {
          prefetchAbortRef.current = null
        }

        prefetchTaskRef.current = null
      }
    })()

    prefetchTaskRef.current = prefetchTask
  }, [enabled, fetchFreshCats, hasMore])

  const resolveNextCats = useCallback(
    async (signal: AbortSignal): Promise<CatImage[]> => {
      if (prefetchTaskRef.current) {
        await prefetchTaskRef.current
      }

      if (prefetchedCatsRef.current.length > 0) {
        const prefetchedCats = prefetchedCatsRef.current
        prefetchedCatsRef.current = []
        return prefetchedCats
      }

      return fetchFreshCats(signal)
    },
    [fetchFreshCats],
  )

  const fetchPage = useCallback(
    async (mode: 'initial' | 'more', bypassHasMore = false) => {
      if (!enabled || requestInFlightRef.current) {
        return
      }

      if (mode === 'more' && !bypassHasMore && !hasMore) {
        return
      }

      requestInFlightRef.current = true
      setError(null)

      if (mode === 'initial') {
        setIsInitialLoading(true)
      } else {
        setIsLoadingMore(true)
      }

      const requestController = new AbortController()
      activeRequestRef.current = requestController

      try {
        const newCats =
          mode === 'initial'
            ? await fetchFreshCats(requestController.signal)
            : await resolveNextCats(requestController.signal)

        if (newCats.length === 0) {
          if (knownIdsRef.current.size > 0) {
            setHasMore(false)
          }

          return
        }

        setCats((previousCats) => [...previousCats, ...newCats])
        newCats.forEach((cat) => knownIdsRef.current.add(cat.id))
        startPrefetch()
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return
        }

        setError('Ошибка сети. Не получилось загрузить котиков.')
      } finally {
        requestInFlightRef.current = false

        if (mode === 'initial') {
          setIsInitialLoading(false)
        } else {
          setIsLoadingMore(false)
        }

        if (activeRequestRef.current === requestController) {
          activeRequestRef.current = null
        }
      }
    },
    [enabled, fetchFreshCats, hasMore, resolveNextCats, startPrefetch],
  )

  const loadMore = useCallback(() => {
    void fetchPage('more')
  }, [fetchPage])

  const reload = useCallback(() => {
    activeRequestRef.current?.abort()
    activeRequestRef.current = null
    requestInFlightRef.current = false

    prefetchAbortRef.current?.abort()
    prefetchAbortRef.current = null
    prefetchTaskRef.current = null
    prefetchedCatsRef.current = []
    knownIdsRef.current.clear()

    setCats([])
    setHasMore(true)
    setError(null)
    void fetchPage('initial', true)
  }, [fetchPage])

  useEffect(() => {
    if (enabled) {
      return
    }

    activeRequestRef.current?.abort()
    activeRequestRef.current = null
    requestInFlightRef.current = false

    prefetchAbortRef.current?.abort()
    prefetchAbortRef.current = null
    prefetchTaskRef.current = null
    prefetchedCatsRef.current = []
  }, [enabled])

  useEffect(() => {
    if (!enabled || cats.length > 0 || isInitialLoading || error) {
      return
    }

    void fetchPage('initial', true)
  }, [cats.length, enabled, error, fetchPage, isInitialLoading])

  useEffect(() => {
    if (!enabled || cats.length === 0 || !hasMore) {
      return
    }

    startPrefetch()
  }, [cats.length, enabled, hasMore, startPrefetch])

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
      prefetchAbortRef.current?.abort()
    }
  }, [])

  return {
    cats,
    isInitialLoading,
    isLoadingMore,
    error,
    hasMore,
    loadMore,
    reload,
  }
}

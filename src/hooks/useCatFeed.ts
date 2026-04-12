import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchUniqueCats } from '../api/catApi'
import type { CatImage } from '../types/cat'

interface UseCatFeedOptions {
  enabled: boolean
  pageSize?: number
}

const DEFAULT_PAGE_SIZE = 15
const INITIAL_EMPTY_BATCH_RETRY_COUNT = 4
const LOAD_MORE_EMPTY_BATCH_RETRY_COUNT = 3

export function useCatFeed({ enabled, pageSize = DEFAULT_PAGE_SIZE }: UseCatFeedOptions) {
  const [cats, setCats] = useState<CatImage[]>([])
  const [isInitialLoading, setIsInitialLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasMore = true

  const knownIdsRef = useRef<Set<string>>(new Set())
  const requestInFlightRef = useRef(false)
  const activeRequestRef = useRef<AbortController | null>(null)

  const prefetchedCatsRef = useRef<CatImage[]>([])
  const prefetchControllerRef = useRef<AbortController | null>(null)
  const prefetchInFlightRef = useRef(false)

  const fetchFreshCats = useCallback(
    async (signal: AbortSignal): Promise<CatImage[]> => {
      return fetchUniqueCats({
        excludeIds: knownIdsRef.current,
        limit: pageSize,
        signal,
      })
    },
    [pageSize],
  )

  const clearPrefetch = useCallback(() => {
    prefetchControllerRef.current?.abort()
    prefetchControllerRef.current = null
    prefetchInFlightRef.current = false
    prefetchedCatsRef.current = []
  }, [])

  const startPrefetch = useCallback(() => {
    if (!enabled || prefetchInFlightRef.current || prefetchedCatsRef.current.length > 0) {
      return
    }

    const prefetchController = new AbortController()
    prefetchControllerRef.current = prefetchController
    prefetchInFlightRef.current = true

    void (async () => {
      try {
        const nextCats = await fetchFreshCats(prefetchController.signal)

        if (prefetchController.signal.aborted) {
          return
        }

        const uniquePrefetchedCats = nextCats.filter((cat) => !knownIdsRef.current.has(cat.id))

        if (uniquePrefetchedCats.length > 0) {
          prefetchedCatsRef.current = uniquePrefetchedCats
        }
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return
        }
      } finally {
        if (prefetchControllerRef.current === prefetchController) {
          prefetchControllerRef.current = null
        }

        prefetchInFlightRef.current = false
      }
    })()
  }, [enabled, fetchFreshCats])

  const takePrefetchedCats = useCallback((): CatImage[] => {
    if (prefetchedCatsRef.current.length === 0) {
      return []
    }

    const nextCats = prefetchedCatsRef.current.filter((cat) => !knownIdsRef.current.has(cat.id))
    prefetchedCatsRef.current = []
    return nextCats
  }, [])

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
        let newCats: CatImage[] = mode === 'more' ? takePrefetchedCats() : []
        let attemptsLeft = mode === 'more' ? LOAD_MORE_EMPTY_BATCH_RETRY_COUNT : INITIAL_EMPTY_BATCH_RETRY_COUNT

        while (newCats.length === 0) {
          if (requestController.signal.aborted) {
            return
          }

          newCats = await fetchFreshCats(requestController.signal)

          if (newCats.length > 0 || attemptsLeft <= 0) {
            break
          }

          attemptsLeft -= 1
        }

        if (newCats.length === 0) {
          if (mode === 'initial') {
            setError('Не удалось получить котиков. Попробуйте снова.')
          }

          startPrefetch()
          return
        }

        setCats((previousCats) => [...previousCats, ...newCats])
        newCats.forEach((cat) => knownIdsRef.current.add(cat.id))
        startPrefetch()
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return
        }

        const isOffline = !navigator.onLine
        const isTimeoutError = requestError instanceof Error && requestError.message.toLowerCase().includes('timed out')

        if (mode === 'more') {
          if (isOffline) {
            setError('Нет интернета. Не удалось подгрузить следующую порцию котиков.')
          } else if (isTimeoutError) {
            setError('Сервер котиков не отвечает. Попробуйте подгрузить снова.')
          } else {
            setError('Не удалось подгрузить следующую порцию котиков.')
          }
        } else if (isOffline) {
          setError('Нет интернета. Проверьте соединение и повторите загрузку.')
        } else if (isTimeoutError) {
          setError('Сервер котиков временно не отвечает. Попробуйте снова.')
        } else {
          setError('Не получилось загрузить котиков. Попробуйте снова.')
        }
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
    [enabled, fetchFreshCats, hasMore, startPrefetch, takePrefetchedCats],
  )

  const loadMore = useCallback(() => {
    void fetchPage('more')
  }, [fetchPage])

  const reload = useCallback(() => {
    activeRequestRef.current?.abort()
    activeRequestRef.current = null
    requestInFlightRef.current = false

    clearPrefetch()
    knownIdsRef.current.clear()

    setCats([])
    setError(null)
    void fetchPage('initial', true)
  }, [clearPrefetch, fetchPage])

  useEffect(() => {
    if (!enabled || cats.length > 0 || isInitialLoading) {
      return
    }

    const timerId = window.setTimeout(() => {
      void fetchPage('initial', true)
    }, error ? 900 : 0)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [cats.length, enabled, error, fetchPage, isInitialLoading])

  useEffect(() => {
    if (!enabled || cats.length === 0) {
      return
    }

    startPrefetch()
  }, [cats.length, enabled, startPrefetch])

  useEffect(() => {
    if (enabled) {
      return
    }

    activeRequestRef.current?.abort()
    activeRequestRef.current = null
    requestInFlightRef.current = false
    clearPrefetch()
  }, [clearPrefetch, enabled])

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
      clearPrefetch()
    }
  }, [clearPrefetch])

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

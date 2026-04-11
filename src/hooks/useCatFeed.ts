import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchUniqueCats } from '../api/catApi'
import type { CatImage } from '../types/cat'

interface UseCatFeedOptions {
  enabled: boolean
  pageSize?: number
}

const DEFAULT_PAGE_SIZE = 15

export function useCatFeed({ enabled, pageSize = DEFAULT_PAGE_SIZE }: UseCatFeedOptions) {
  const [cats, setCats] = useState<CatImage[]>([])
  const [isInitialLoading, setIsInitialLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)

  const knownIdsRef = useRef<Set<string>>(new Set())
  const requestInFlightRef = useRef(false)
  const activeRequestRef = useRef<AbortController | null>(null)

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
        const newCats = await fetchUniqueCats({
          excludeIds: knownIdsRef.current,
          limit: pageSize,
          signal: requestController.signal,
        })

        if (newCats.length === 0) {
          if (knownIdsRef.current.size > 0) {
            setHasMore(false)
          }

          return
        }

        setCats((previousCats) => [...previousCats, ...newCats])
        newCats.forEach((cat) => knownIdsRef.current.add(cat.id))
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
    [enabled, hasMore, pageSize],
  )

  const loadMore = useCallback(() => {
    void fetchPage('more')
  }, [fetchPage])

  const reload = useCallback(() => {
    knownIdsRef.current.clear()
    setCats([])
    setHasMore(true)
    void fetchPage('initial', true)
  }, [fetchPage])

  useEffect(() => {
    if (!enabled || cats.length > 0 || isInitialLoading || error) {
      return
    }

    void fetchPage('initial', true)
  }, [cats.length, enabled, error, fetchPage, isInitialLoading])

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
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

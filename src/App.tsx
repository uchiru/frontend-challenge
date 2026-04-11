import { useCallback, useEffect, useRef, useState } from 'react'
import { CatCard } from './components/CatCard'
import { Tabs, type TabId } from './components/Tabs'
import { useCatFeed } from './hooks/useCatFeed'
import { useFavorites } from './hooks/useFavorites'
import type { CatImage, FavoriteCat } from './types/cat'
import { readStorage, writeStorage } from './utils/localStorage'
import './App.css'

const SKELETON_ITEMS = Array.from({ length: 10 }, (_, index) => `skeleton-${index}`)
const ACTIVE_TAB_STORAGE_KEY = 'cat-pinterest:active-tab:v1'

function isTabId(value: unknown): value is TabId {
  return value === 'all' || value === 'favorites'
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    const savedTab = readStorage<unknown>(ACTIVE_TAB_STORAGE_KEY, 'all')

    return isTabId(savedTab) ? savedTab : 'all'
  })
  const [previewCat, setPreviewCat] = useState<CatImage | null>(null)
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine)
  const [undoCandidate, setUndoCandidate] = useState<FavoriteCat | null>(null)
  const [isUndoVisible, setIsUndoVisible] = useState(false)
  const [showScrollTopButton, setShowScrollTopButton] = useState(false)
  const undoTimerRef = useRef<number | null>(null)

  const { cats, error, hasMore, isInitialLoading, isLoadingMore, loadMore, reload } = useCatFeed({
    enabled: activeTab === 'all',
  })
  const { favorites, isFavorite, toggleFavorite, restoreFavorite } = useFavorites()
  const loadTriggerRef = useRef<HTMLDivElement | null>(null)

  const handleTabChange = useCallback((tabId: TabId) => {
    setActiveTab(tabId)
  }, [])

  const handleOpenPreview = useCallback((cat: CatImage) => {
    setPreviewCat(cat)
  }, [])

  const handleClosePreview = useCallback(() => {
    setPreviewCat(null)
  }, [])

  const closeUndoToast = useCallback(() => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current)
      undoTimerRef.current = null
    }

    setIsUndoVisible(false)
    setUndoCandidate(null)
  }, [])

  const handleUndoRemoveFavorite = useCallback(() => {
    if (!undoCandidate || isFavorite(undoCandidate.id)) {
      closeUndoToast()
      return
    }

    restoreFavorite(undoCandidate)
    closeUndoToast()
  }, [closeUndoToast, isFavorite, restoreFavorite, undoCandidate])

  const handleToggleFavorite = useCallback(
    (cat: CatImage) => {
      const wasFavorite = isFavorite(cat.id)
      const currentFavorite = wasFavorite ? favorites.find((favoriteCat) => favoriteCat.id === cat.id) : undefined

      toggleFavorite(cat)

      if (!wasFavorite || !currentFavorite || activeTab !== 'favorites') {
        return
      }

      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current)
      }

      setUndoCandidate(currentFavorite)
      setIsUndoVisible(true)

      undoTimerRef.current = window.setTimeout(() => {
        setIsUndoVisible(false)
        setUndoCandidate(null)
        undoTimerRef.current = null
      }, 4500)
    },
    [activeTab, favorites, isFavorite, toggleFavorite],
  )

  useEffect(() => {
    writeStorage(ACTIVE_TAB_STORAGE_KEY, activeTab)
  }, [activeTab])

  useEffect(() => {
    const onOffline = () => setIsOffline(true)
    const onOnline = () => setIsOffline(false)

    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)

    return () => {
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  useEffect(() => {
    if (!previewCat) {
      return undefined
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewCat(null)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [previewCat])

  useEffect(() => {
    if (activeTab !== 'all') {
      return undefined
    }

    const loadTrigger = loadTriggerRef.current

    if (!loadTrigger) {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore()
        }
      },
      {
        rootMargin: '420px 0px 420px 0px',
      },
    )

    observer.observe(loadTrigger)

    return () => {
      observer.disconnect()
    }
  }, [activeTab, loadMore])

  useEffect(() => {
    if (activeTab !== 'all' || !hasMore || isLoadingMore || isInitialLoading || !!error) {
      return
    }

    const loadTrigger = loadTriggerRef.current

    if (!loadTrigger) {
      return
    }

    const preloadBoundary = window.innerHeight + 380
    const loadTriggerTop = loadTrigger.getBoundingClientRect().top

    if (loadTriggerTop <= preloadBoundary) {
      loadMore()
    }
  }, [activeTab, cats.length, error, hasMore, isInitialLoading, isLoadingMore, loadMore])

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY
      const viewportHeight = window.innerHeight
      const fullHeight = document.documentElement.scrollHeight
      const distanceToBottom = fullHeight - (scrollTop + viewportHeight)

      setShowScrollTopButton(scrollTop > 460)

      if (
        activeTab === 'all' &&
        hasMore &&
        !isLoadingMore &&
        !isInitialLoading &&
        !error &&
        distanceToBottom <= 520
      ) {
        loadMore()
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }, [activeTab, error, hasMore, isInitialLoading, isLoadingMore, loadMore])

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current)
      }
    }
  }, [])

  const visibleCats = activeTab === 'all' ? cats : favorites
  const isAllCatsLoading = activeTab === 'all' && isInitialLoading && cats.length === 0 && !error
  const isFavoritesEmpty = activeTab === 'favorites' && favorites.length === 0

  return (
    <div className="app-shell">
      <header className="topbar">
        <Tabs activeTab={activeTab} onTabChange={handleTabChange} />
      </header>

      <main className="content-area" id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {isOffline && (
          <section className="network-banner" role="status">
            Нет интернета. Проверяем соединение и продолжим загрузку автоматически.
          </section>
        )}

        {activeTab === 'all' && error && cats.length === 0 && (
          <section className="status-card" role="status">
            <p className="status-card__title">Не удалось загрузить котиков</p>
            <p className="status-card__description">Проверьте интернет и попробуйте снова.</p>
            <button className="status-card__action" type="button" onClick={reload}>
              Попробовать снова
            </button>
          </section>
        )}

        {isFavoritesEmpty && (
          <section className="status-card status-card--empty" role="status">
            <p className="status-card__title">Список любимых котиков пока пуст</p>
            <p className="status-card__description">
              Перейдите во вкладку «Все котики» и добавьте понравившихся.
            </p>
          </section>
        )}

        {isAllCatsLoading && (
          <section className="cats-grid" aria-label="Загрузка карточек">
            {SKELETON_ITEMS.map((itemId) => (
              <div className="cat-card cat-card--skeleton" key={itemId} aria-hidden="true" />
            ))}
          </section>
        )}

        {visibleCats.length > 0 && (
          <section className="cats-grid" aria-live="polite">
            {visibleCats.map((cat) => (
              <CatCard
                key={cat.id}
                cat={cat}
                isFavorite={isFavorite(cat.id)}
                onToggleFavorite={handleToggleFavorite}
                onOpenPreview={handleOpenPreview}
              />
            ))}
          </section>
        )}

        {activeTab === 'all' && hasMore && (
          <div className="feed-trigger" ref={loadTriggerRef} aria-hidden="true" />
        )}

        {activeTab === 'all' && (isLoadingMore || (isInitialLoading && cats.length > 0)) && (
          <p className="feed-status">
            <span className="feed-status__spinner" aria-hidden="true" />
            ... загружаем еще котиков ...
          </p>
        )}
      </main>

      {activeTab === 'all' && error && cats.length > 0 && (
        <aside className="top-feed-error" role="status" aria-live="polite">
          <span>{error}</span>
          <button type="button" onClick={loadMore}>
            Повторить
          </button>
        </aside>
      )}

      {isUndoVisible && undoCandidate && (
        <aside className="undo-toast" role="status" aria-live="polite">
          <span>Котик удален из любимых.</span>
          <button className="undo-toast__action" type="button" onClick={handleUndoRemoveFavorite}>
            Отменить
          </button>
          <button className="undo-toast__close" type="button" onClick={closeUndoToast} aria-label="Закрыть уведомление">
            ×
          </button>
        </aside>
      )}

      {showScrollTopButton && (
        <button
          className="scroll-top-button"
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Прокрутить наверх"
        >
          ↑
        </button>
      )}

      {previewCat && (
        <div
          className="preview-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр котика"
          onClick={handleClosePreview}
        >
          <div className="preview-modal" onClick={(event) => event.stopPropagation()}>
            <button className="preview-close" type="button" onClick={handleClosePreview} aria-label="Закрыть">
              ×
            </button>
            <img src={previewCat.url} alt={`Котик ${previewCat.id}`} />
          </div>
        </div>
      )}
    </div>
  )
}

export default App

import { useCallback, useEffect, useRef, useState } from 'react'
import { CatCard } from './components/CatCard'
import { Tabs, type TabId } from './components/Tabs'
import { useCatFeed } from './hooks/useCatFeed'
import { useFavorites } from './hooks/useFavorites'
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
  const { cats, error, hasMore, isInitialLoading, isLoadingMore, loadMore, reload } = useCatFeed({
    enabled: activeTab === 'all',
  })
  const { favorites, isFavorite, toggleFavorite } = useFavorites()
  const [favoritesTabSnapshot, setFavoritesTabSnapshot] = useState(favorites)
  const loadTriggerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    writeStorage(ACTIVE_TAB_STORAGE_KEY, activeTab)
  }, [activeTab])

  const handleTabChange = useCallback(
    (tabId: TabId) => {
      if (tabId === 'favorites' && tabId !== activeTab) {
        setFavoritesTabSnapshot(favorites)
      }

      setActiveTab(tabId)
    },
    [activeTab, favorites],
  )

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
        rootMargin: '900px 0px 900px 0px',
      },
    )

    observer.observe(loadTrigger)

    return () => {
      observer.disconnect()
    }
  }, [activeTab, loadMore])

  const visibleCats = activeTab === 'all' ? cats : favoritesTabSnapshot
  const isAllCatsLoading = activeTab === 'all' && cats.length === 0 && !error
  const isFavoritesEmpty = activeTab === 'favorites' && favoritesTabSnapshot.length === 0

  return (
    <div className="app-shell">
      <header className="topbar">
        <Tabs activeTab={activeTab} onTabChange={handleTabChange} />
      </header>

      <main className="content-area" id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'all' && error && cats.length === 0 && (
          <section className="status-card" role="status">
            <p className="status-card__title">Не удалось загрузить котиков</p>
            <p className="status-card__description">Проверьте интернет и попробуйте снова.</p>
            <button className="status-card__action" type="button" onClick={reload}>
              Попробовать снова
            </button>
          </section>
        )}

        {activeTab === 'all' && error && cats.length > 0 && (
          <section className="inline-error" role="status">
            <span>Не удалось подгрузить следующую порцию котиков.</span>
            <button type="button" onClick={loadMore}>
              Повторить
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
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </section>
        )}

        {activeTab === 'all' && !error && hasMore && (
          <div className="feed-trigger" ref={loadTriggerRef} aria-hidden="true" />
        )}

        {activeTab === 'all' && (isLoadingMore || (isInitialLoading && cats.length > 0)) && (
          <p className="feed-status">
            <span className="feed-status__spinner" aria-hidden="true" />
            ... загружаем еще котиков ...
          </p>
        )}
      </main>
    </div>
  )
}

export default App

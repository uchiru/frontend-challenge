import { useEffect, useRef, useState } from 'react'
import { CatCard } from './components/CatCard'
import { Tabs, type TabId } from './components/Tabs'
import { useCatFeed } from './hooks/useCatFeed'
import { useFavorites } from './hooks/useFavorites'
import './App.css'

const SKELETON_ITEMS = Array.from({ length: 10 }, (_, index) => `skeleton-${index}`)

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('all')
  const { cats, error, hasMore, isInitialLoading, isLoadingMore, loadMore, reload } = useCatFeed({
    enabled: activeTab === 'all',
  })
  const { favorites, isFavorite, toggleFavorite } = useFavorites()
  const loadTriggerRef = useRef<HTMLDivElement | null>(null)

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
        rootMargin: '360px 0px 360px 0px',
      },
    )

    observer.observe(loadTrigger)

    return () => {
      observer.disconnect()
    }
  }, [activeTab, loadMore])

  const visibleCats = activeTab === 'all' ? cats : favorites
  const isAllCatsEmpty = activeTab === 'all' && !isInitialLoading && !error && cats.length === 0
  const isFavoritesEmpty = activeTab === 'favorites' && favorites.length === 0

  return (
    <div className="app-shell">
      <header className="topbar">
        <Tabs activeTab={activeTab} onTabChange={setActiveTab} />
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

        {isAllCatsEmpty && (
          <section className="status-card status-card--empty" role="status">
            <p className="status-card__title">Котики закончились</p>
            <p className="status-card__description">Попробуйте перезагрузить список.</p>
            <button className="status-card__action" type="button" onClick={reload}>
              Обновить
            </button>
          </section>
        )}

        {isInitialLoading && cats.length === 0 && activeTab === 'all' && (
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

        {activeTab === 'all' && isLoadingMore && cats.length > 0 && (
          <p className="feed-status">... загружаем еще котиков ...</p>
        )}
      </main>
    </div>
  )
}

export default App

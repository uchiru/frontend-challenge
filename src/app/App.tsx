import { useCallback, useEffect, useMemo, useState } from 'react';
import AppShell from '../components/layout/AppShell';
import CatsGrid from '../features/cats-feed/CatsGrid';
import { useCatsFeed } from '../features/cats-feed/useCatsFeed';
import FavoritesGrid from '../features/favorites/FavoritesGrid';
import type { CatImage, FavoriteCat } from '../types/cats';
import type { AppTab } from '../types/tabs';
import { getStoredFavorites, saveStoredFavorites } from '../utils/favoritesStorage';

function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('all');
  const [favorites, setFavorites] = useState<FavoriteCat[]>(() => getStoredFavorites());

  const {
    cats,
    initialSkeletonCount,
    isInitialLoading,
    isLoadingMore,
    initialError,
    loadMoreError,
    loadMore,
    retryInitial,
    retryLoadMore,
  } = useCatsFeed(12);

  useEffect(() => {
    saveStoredFavorites(favorites);
  }, [favorites]);

  const favoriteIds = useMemo(() => {
    return new Set(favorites.map((cat) => cat.id));
  }, [favorites]);

  const handleToggleFavorite = useCallback((cat: CatImage) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === cat.id);

      if (exists) {
        return prev.filter((item) => item.id !== cat.id);
      }

      return [{ ...cat, addedAt: Date.now() }, ...prev];
    });
  }, []);

  const goToAllTab = useCallback(() => {
    setActiveTab('all');
  }, []);

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'all' ? (
        <CatsGrid
          cats={cats}
          favoriteIds={favoriteIds}
          initialSkeletonCount={initialSkeletonCount}
          isInitialLoading={isInitialLoading}
          isLoadingMore={isLoadingMore}
          initialError={initialError}
          loadMoreError={loadMoreError}
          onToggleFavorite={handleToggleFavorite}
          onLoadMore={loadMore}
          onRetryInitial={retryInitial}
          onRetryLoadMore={retryLoadMore}
        />
      ) : (
        <FavoritesGrid
          cats={favorites}
          onToggleFavorite={handleToggleFavorite}
          onGoToAll={goToAllTab}
        />
      )}
    </AppShell>
  );
}

export default App;
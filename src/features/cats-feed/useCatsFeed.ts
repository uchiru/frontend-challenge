import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCatsBatch } from '../../services/catsApi';
import type { CatImage } from '../../types/cats';

const DESKTOP_CARD_SIZE = 225;
const DESKTOP_GAP = 48;

function getInitialBatchSize(): number {
  if (typeof window === 'undefined') {
    return 20;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;

  const sidePadding = width <= 767 ? 16 : width <= 1023 ? 32 : 52;
  const topPadding = width <= 767 ? 24 : width <= 1023 ? 32 : 40;
  const headerHeight = width <= 767 ? 52 : 64;

  if (width <= 479) {
    const visibleHeight = Math.max(0, height - headerHeight - topPadding);
    const rows = Math.max(3, Math.ceil((visibleHeight + 16) / (DESKTOP_CARD_SIZE + 16)));

    return rows;
  }

  if (width <= 767) {
    const contentWidth = width - sidePadding * 2;
    const columns = 2;
    const cardHeight = (contentWidth - 16) / 2;
    const visibleHeight = Math.max(0, height - headerHeight - topPadding);
    const rows = Math.max(3, Math.ceil((visibleHeight + 16) / (cardHeight + 16)));

    return columns * rows;
  }

  const contentWidth = width - sidePadding * 2;
  const columns = Math.max(
    1,
    Math.floor((contentWidth + DESKTOP_GAP) / (DESKTOP_CARD_SIZE + DESKTOP_GAP)),
  );

  const visibleHeight = Math.max(0, height - headerHeight - topPadding);
  const rows = Math.max(
    3,
    Math.ceil((visibleHeight + DESKTOP_GAP) / (DESKTOP_CARD_SIZE + DESKTOP_GAP)),
  );

  return columns * rows;
}

function mergeUniqueCats(existing: CatImage[], incoming: CatImage[]): CatImage[] {
  const seen = new Set(existing.map((cat) => cat.id));
  const uniqueIncoming = incoming.filter((cat) => !seen.has(cat.id));

  return [...existing, ...uniqueIncoming];
}

type UseCatsFeedResult = {
  cats: CatImage[];
  initialSkeletonCount: number;
  isInitialLoading: boolean;
  isLoadingMore: boolean;
  initialError: string | null;
  loadMoreError: string | null;
  loadMore: () => void;
  retryInitial: () => void;
  retryLoadMore: () => void;
};

export function useCatsFeed(loadMoreBatchSize = 12): UseCatsFeedResult {
  const [cats, setCats] = useState<CatImage[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [initialError, setInitialError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const didInitRef = useRef(false);
  const initialBatchSizeRef = useRef(getInitialBatchSize());

  const loadInitial = useCallback(async () => {
    setIsInitialLoading(true);
    setInitialError(null);
    setLoadMoreError(null);

    try {
      const firstBatch = await fetchCatsBatch(initialBatchSizeRef.current);
      setCats(firstBatch);
    } catch (error) {
      setInitialError(error instanceof Error ? error.message : 'Не удалось загрузить котиков');
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (isInitialLoading || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const nextBatch = await fetchCatsBatch(loadMoreBatchSize);
      setCats((prev) => mergeUniqueCats(prev, nextBatch));
    } catch (error) {
      setLoadMoreError(error instanceof Error ? error.message : 'Не удалось догрузить котиков');
    } finally {
      setIsLoadingMore(false);
    }
  }, [isInitialLoading, isLoadingMore, loadMoreBatchSize]);

  const retryInitial = useCallback(() => {
    void loadInitial();
  }, [loadInitial]);

  const retryLoadMore = useCallback(() => {
    void loadMore();
  }, [loadMore]);

  useEffect(() => {
    if (didInitRef.current) {
      return;
    }

    didInitRef.current = true;
    void loadInitial();
  }, [loadInitial]);

  return {
    cats,
    initialSkeletonCount: initialBatchSizeRef.current,
    isInitialLoading,
    isLoadingMore,
    initialError,
    loadMoreError,
    loadMore,
    retryInitial,
    retryLoadMore,
  };
}
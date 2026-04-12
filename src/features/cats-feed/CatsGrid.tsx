import { useEffect, useRef } from 'react';
import type { CatImage } from '../../types/cats';
import CatCard from './CatCard';
import styles from './CatsGrid.module.css';

type CatsGridProps = {
  cats: CatImage[];
  favoriteIds: ReadonlySet<string>;
  initialSkeletonCount: number;
  isInitialLoading: boolean;
  isLoadingMore: boolean;
  initialError: string | null;
  loadMoreError: string | null;
  onToggleFavorite: (cat: CatImage) => void;
  onLoadMore: () => void;
  onRetryInitial: () => void;
  onRetryLoadMore: () => void;
};

function CatsGrid({
  cats,
  favoriteIds,
  initialSkeletonCount,
  isInitialLoading,
  isLoadingMore,
  initialError,
  loadMoreError,
  onToggleFavorite,
  onLoadMore,
  onRetryInitial,
  onRetryLoadMore,
}: CatsGridProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sentinelRef.current || isInitialLoading) {
      return;
    }

    const node = sentinelRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      {
        rootMargin: '500px 0px',
      },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [isInitialLoading, onLoadMore]);

  if (isInitialLoading) {
    return (
      <section className={styles.section} aria-label="Список котиков">
        <div className={styles.grid}>
          {Array.from({ length: initialSkeletonCount }).map((_, index) => (
            <div key={index} className={styles.skeletonItem} />
          ))}
        </div>
      </section>
    );
  }

  if (initialError && cats.length === 0) {
    return (
      <section className={styles.statusBlock}>
        <h2 className={styles.statusTitle}>Не удалось загрузить котиков</h2>
        <p className={styles.statusText}>Попробуй ещё раз.</p>
        <button type="button" className={styles.actionButton} onClick={onRetryInitial}>
          Повторить
        </button>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Список котиков">
      <div className={styles.grid}>
        {cats.map((cat) => (
          <CatCard
            key={cat.id}
            cat={cat}
            isFavorite={favoriteIds.has(cat.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>

      {loadMoreError ? (
        <div className={styles.inlineError}>
          <span>Не удалось догрузить котиков.</span>
          <button type="button" className={styles.inlineButton} onClick={onRetryLoadMore}>
            Повторить
          </button>
        </div>
      ) : null}

      {isLoadingMore ? (
        <p className={styles.bottomText}>... загружаем еще котиков ...</p>
      ) : null}

      <div ref={sentinelRef} className={styles.sentinel} />
    </section>
  );
}

export default CatsGrid;
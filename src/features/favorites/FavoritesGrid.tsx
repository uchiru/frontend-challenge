import type { CatImage, FavoriteCat } from '../../types/cats';
import CatCard from '../cats-feed/CatCard';
import styles from './FavoritesGrid.module.css';

type FavoritesGridProps = {
  cats: FavoriteCat[];
  onToggleFavorite: (cat: CatImage) => void;
  onGoToAll: () => void;
};

function FavoritesGrid({ cats, onToggleFavorite, onGoToAll }: FavoritesGridProps) {
  if (cats.length === 0) {
    return (
      <section className={styles.emptyState}>
        <h2 className={styles.emptyTitle}>Любимых котиков пока нет</h2>
        <p className={styles.emptyText}>
          Добавляй понравившиеся карточки в избранное — они появятся здесь.
        </p>
        <button type="button" className={styles.emptyButton} onClick={onGoToAll}>
          Перейти ко всем котикам
        </button>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Любимые котики">
      <div className={styles.grid}>
        {cats.map((cat) => (
          <CatCard
            key={cat.id}
            cat={cat}
            isFavorite
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
}

export default FavoritesGrid;
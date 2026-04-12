import { useEffect, useState } from 'react';
import type { CatImage } from '../../types/cats';
import styles from './CatCard.module.css';

type CatCardProps = {
  cat: CatImage;
  isFavorite: boolean;
  onToggleFavorite: (cat: CatImage) => void;
  alwaysShowFavoriteControl?: boolean;
};

function CatCard({
  cat,
  isFavorite,
  onToggleFavorite,
  alwaysShowFavoriteControl = false,
}: CatCardProps) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setIsImageLoaded(false);
    setHasImageError(false);
  }, [cat.url]);

  return (
    <article className={styles.slot}>
      <div
        className={[
          styles.card,
          isFavorite ? styles.favorite : '',
          alwaysShowFavoriteControl ? styles.showFavoriteUi : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {!isImageLoaded && !hasImageError ? <div className={styles.skeleton} /> : null}

        {hasImageError ? (
          <div className={styles.fallback}>Не удалось загрузить фото</div>
        ) : (
          <img
            className={`${styles.image} ${isImageLoaded ? styles.imageLoaded : ''}`}
            src={cat.url}
            alt="Котик"
            loading="lazy"
            decoding="async"
            onLoad={() => setIsImageLoaded(true)}
            onError={() => {
              setHasImageError(true);
              setIsImageLoaded(true);
            }}
          />
        )}

        <div className={styles.bottomFade} />

        <button
          type="button"
          className={`${styles.favoriteButton} ${isFavorite ? styles.favoriteButtonActive : ''}`}
          aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          onClick={() => onToggleFavorite(cat)}
        >
          <span className={styles.heart} />
        </button>
      </div>
    </article>
  );
}

export default CatCard;
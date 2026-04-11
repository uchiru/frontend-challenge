import { useMemo, useState } from 'react'
import likeFilledActiveIcon from '../assets/icons/like-filled-active.svg'
import likeFilledHoverIcon from '../assets/icons/like-filled-hover.svg'
import likeOutlineIcon from '../assets/icons/like-outline.svg'
import type { CatImage } from '../types/cat'

interface CatCardProps {
  cat: CatImage
  isFavorite: boolean
  onToggleFavorite: (cat: CatImage) => void
}

export function CatCard({ cat, isFavorite, onToggleFavorite }: CatCardProps) {
  const [imageBroken, setImageBroken] = useState(false)
  const [isFavoriteButtonFocused, setIsFavoriteButtonFocused] = useState(false)

  const favoriteIcon = useMemo(() => {
    if (isFavorite) {
      return likeFilledActiveIcon
    }

    if (isFavoriteButtonFocused) {
      return likeFilledHoverIcon
    }

    return likeOutlineIcon
  }, [isFavorite, isFavoriteButtonFocused])

  return (
    <article className={`cat-card${isFavorite ? ' cat-card--favorite' : ''}`}>
      <div className="cat-card__media">
        {!imageBroken ? (
          <img
            className="cat-card__image"
            src={cat.url}
            alt={`Котик ${cat.id}`}
            loading="lazy"
            onError={() => setImageBroken(true)}
          />
        ) : (
          <div className="cat-card__fallback">Изображение недоступно</div>
        )}

        <button
          className="favorite-button"
          type="button"
          aria-label={isFavorite ? 'Убрать котика из любимых' : 'Добавить котика в любимые'}
          data-favorite={String(isFavorite)}
          onMouseEnter={() => setIsFavoriteButtonFocused(true)}
          onMouseLeave={() => setIsFavoriteButtonFocused(false)}
          onFocus={() => setIsFavoriteButtonFocused(true)}
          onBlur={() => setIsFavoriteButtonFocused(false)}
          onClick={() => onToggleFavorite(cat)}
        >
          <img className="favorite-button__icon" src={favoriteIcon} alt="" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

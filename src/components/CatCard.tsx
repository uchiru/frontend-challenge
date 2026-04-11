import { useEffect, useState } from 'react'
import likeFilledActiveIcon from '../assets/icons/like-filled-active.svg'
import likeOutlineIcon from '../assets/icons/like-outline.svg'
import type { CatImage } from '../types/cat'

interface CatCardProps {
  cat: CatImage
  isFavorite: boolean
  onToggleFavorite: (cat: CatImage) => void
  onOpenPreview: (cat: CatImage) => void
}

export function CatCard({ cat, isFavorite, onToggleFavorite, onOpenPreview }: CatCardProps) {
  const [imageBroken, setImageBroken] = useState(false)
  const [imageVersion, setImageVersion] = useState(0)
  const favoriteIcon = isFavorite ? likeFilledActiveIcon : likeOutlineIcon
  const imageSrc = `${cat.url}${imageVersion > 0 ? `${cat.url.includes('?') ? '&' : '?'}v=${imageVersion}` : ''}`

  useEffect(() => {
    if (!imageBroken) {
      return
    }

    const onOnline = () => {
      setImageBroken(false)
      setImageVersion((previousVersion) => previousVersion + 1)
    }

    window.addEventListener('online', onOnline)

    return () => {
      window.removeEventListener('online', onOnline)
    }
  }, [imageBroken])

  return (
    <article className="cat-card">
      <div className="cat-card__media">
        <button
          className="cat-card__open"
          type="button"
          onClick={() => onOpenPreview(cat)}
          aria-label={`Открыть котика ${cat.id}`}
        >
          {!imageBroken ? (
            <img
              className="cat-card__image"
              src={imageSrc}
              alt={`Котик ${cat.id}`}
              loading="lazy"
              onLoad={() => setImageBroken(false)}
              onError={() => setImageBroken(true)}
            />
          ) : (
            <div className="cat-card__fallback">
              <span>Изображение недоступно</span>
              <button
                className="cat-card__retry"
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  setImageBroken(false)
                  setImageVersion((previousVersion) => previousVersion + 1)
                }}
              >
                Повторить
              </button>
            </div>
          )}
        </button>

        <button
          className="favorite-button"
          type="button"
          aria-label={isFavorite ? 'Убрать котика из любимых' : 'Добавить котика в любимые'}
          data-favorite={String(isFavorite)}
          onClick={(event) => {
            onToggleFavorite(cat)
            event.currentTarget.blur()
          }}
        >
          <img className="favorite-button__icon" src={favoriteIcon} alt="" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

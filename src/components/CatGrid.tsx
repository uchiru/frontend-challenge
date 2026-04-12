import { CatImage } from "@/lib/catApi";
import { CatCard } from "./CatCard";

interface CatGridProps {
  cats: CatImage[];
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (cat: CatImage) => void;
}

export function CatGrid({ cats, isFavorite, onToggleFavorite }: CatGridProps) {
  if (cats.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-lg">Пока нет котиков 🐱</p>
      </div>
    );
  }

  return (
    <div className="masonry-grid">
      {cats.map((cat) => (
        <CatCard
          key={cat.id}
          cat={cat}
          isFavorite={isFavorite(cat.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}

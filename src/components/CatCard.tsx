import { Heart } from "lucide-react";
import { CatImage } from "@/lib/catApi";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface CatCardProps {
  cat: CatImage;
  isFavorite: boolean;
  onToggleFavorite: (cat: CatImage) => void;
}

export function CatCard({ cat, isFavorite, onToggleFavorite }: CatCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const [animating, setAnimating] = useState(false);

  const handleToggle = () => {
    setAnimating(true);
    onToggleFavorite(cat);
    setTimeout(() => setAnimating(false), 300);
  };

  if (errored) return null;

  return (
    <div className="masonry-item animate-fade-in">
      <div className="group relative overflow-hidden rounded-lg bg-card shadow-sm hover:shadow-md transition-shadow">
        {!loaded && (
          <div className="w-full bg-muted animate-pulse" style={{ paddingBottom: "75%" }} />
        )}
        <img
          src={cat.url}
          alt="Котик"
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={cn("w-full block", !loaded && "absolute top-0 left-0")}
        />
        <button
          onClick={handleToggle}
          className={cn(
            "absolute top-2 right-2 p-2 rounded-full bg-card/80 backdrop-blur-sm",
            "opacity-0 group-hover:opacity-100 transition-opacity",
            "hover:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isFavorite && "opacity-100"
          )}
          aria-label={isFavorite ? "Удалить из избранного" : "Добавить в избранное"}
        >
          <Heart
            className={cn(
              "h-5 w-5 transition-colors",
              isFavorite
                ? "fill-favorite text-favorite"
                : "text-muted-foreground",
              animating && "animate-heart-pop"
            )}
          />
        </button>
      </div>
    </div>
  );
}

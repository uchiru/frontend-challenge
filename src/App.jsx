import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

const HeartIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

function App() {
  const [activeTab, setActiveTab] = useState("all");
  const [allCats, setAllCats] = useState([]);
  const [favoriteCats, setFavoriteCats] = useState(() => {
    const saved = localStorage.getItem("favoriteCats");
    return saved ? JSON.parse(saved) : [];
  });
  const [isLoading, setIsLoading] = useState(false);

  const loaderRef = useRef(null);

  /**
   * функция для получения списка всех котов
   */
  const fetchCats = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const response = await fetch(
        "https://api.thecatapi.com/v1/images/search?limit=10",
      );
      const data = await response.json();
      setAllCats((prev) => [...prev, ...data]);
    } catch (error) {
      console.error("Ошибка загрузки котиков:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  useEffect(() => {
    fetchCats();
  }, []);

  useEffect(() => {
    localStorage.setItem("favoriteCats", JSON.stringify(favoriteCats));
  }, [favoriteCats]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && activeTab === "all" && !isLoading) {
          fetchCats();
        }
      },
      { rootMargin: "100px" },
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => {
      if (loaderRef.current) {
        observer.unobserve(loaderRef.current);
      }
    };
  }, [activeTab, isLoading, fetchCats]);

  /**
   * функция для лайка котов
   */
  const toggleFavorite = (cat) => {
    const isFavorite = favoriteCats.some((fav) => fav.id === cat.id);
    if (isFavorite) {
      setFavoriteCats((prev) => prev.filter((fav) => fav.id !== cat.id));
    } else {
      setFavoriteCats((prev) => [...prev, cat]);
    }
  };

  const displayedCats = activeTab === "all" ? allCats : favoriteCats;

  return (
    <>
      <header className="header">
        <div className="tabs-container">
          <button
            className={`tab ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            Все котики
          </button>
          <button
            className={`tab ${activeTab === "favorites" ? "active" : ""}`}
            onClick={() => setActiveTab("favorites")}
          >
            Любимые котики
          </button>
        </div>
      </header>

      <main className="main-content">
        <div className="cats-grid">
          {displayedCats.map((cat) => {
            const isLiked = favoriteCats.some((fav) => fav.id === cat.id);
            return (
              <div key={cat.id} className="cat-card">
                <img src={cat.url} alt="Cat" loading="lazy" />
                <button
                  className={`like-btn ${isLiked ? "liked" : ""}`}
                  onClick={() => toggleFavorite(cat)}
                >
                  <HeartIcon />
                </button>
              </div>
            );
          })}
        </div>

        <div
          ref={loaderRef}
          className="loader"
          style={{ display: activeTab === "all" ? "block" : "none" }}
        >
          {isLoading ? "... загружаем еще котиков ..." : ""}
        </div>
      </main>
    </>
  );
}

export default App;

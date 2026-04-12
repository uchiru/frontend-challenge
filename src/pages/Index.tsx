import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { fetchCats, CatImage } from "@/lib/catApi";
import { useFavorites } from "@/hooks/useFavorites";
import { CatGrid } from "@/components/CatGrid";
import { AppHeader } from "@/components/AppHeader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

export default function Index() {
  const { favorites, toggle, isFavorite } = useFavorites();
  const [tab, setTab] = useState("all");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
  } = useInfiniteQuery({
    queryKey: ["cats"],
    queryFn: ({ pageParam = 0 }) => fetchCats(pageParam, 20),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length > 0 ? allPages.length : undefined,
    initialPageParam: 0,
  });

  const allCats: CatImage[] = data?.pages.flat() ?? [];

  // Бесконечная прокрутка
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tab !== "all") return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [tab, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container py-6">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all">Все котики</TabsTrigger>
            <TabsTrigger value="favorites">
              Избранные{favorites.length > 0 && ` (${favorites.length})`}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center py-20 text-destructive">
                <p>Произошла ошибка. Попробуйте снова.</p>
              </div>
            ) : (
              <>
                <CatGrid
                  cats={allCats}
                  isFavorite={isFavorite}
                  onToggleFavorite={toggle}
                />
                <div ref={sentinelRef} className="h-4" />
                {isFetchingNextPage && (
                  <div className="flex justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="favorites">
            <CatGrid
              cats={favorites}
              isFavorite={isFavorite}
              onToggleFavorite={toggle}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

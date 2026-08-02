"use client";

import { useState, useEffect, useCallback } from "react";
import Header from "@/components/common/Header";
import MovieGrid from "@/components/movie/MovieGrid";
import { Movie } from "@/types/movie";
import { tmdbAPI } from "@/lib/api/tmdb";

export default function PopularPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMovies = useCallback(async (pageNum: number) => {
    if (pageNum === 1) setIsLoading(true);
    else setIsLoadingMore(true);

    const res = await tmdbAPI.getPopularMovies(pageNum);
    if (res.success && res.data) {
      setMovies((prev) =>
        pageNum === 1 ? res.data! : [...prev, ...res.data!],
      );
      setHasMore(res.data.length > 0);
      setError(null);
    } else {
      setError(res.error || "Could not load movies");
    }
    setIsLoading(false);
    setIsLoadingMore(false);
  }, []);

  useEffect(() => {
    loadMovies(1);
  }, [loadMovies]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadMovies(nextPage);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {error ? (
          <div className="py-20 flex flex-col items-center text-center">
            <div className="text-6xl mb-4">🎬</div>
            <p className="text-xl text-gray-300">{error}</p>
          </div>
        ) : (
          <>
            <MovieGrid
              movies={movies}
              isLoading={isLoading}
              title="Popular Now"
              subtitle="Trending movies everyone is watching"
            />

            {!isLoading && hasMore && movies.length > 0 && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors disabled:opacity-50"
                >
                  {isLoadingMore ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

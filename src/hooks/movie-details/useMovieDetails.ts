import { useEffect, useState } from "react";
import { tmdbAPI } from "@/lib/api/tmdb";
import { MovieDetail } from "@/types/movie";

export function useMovieDetails(movieId: number) {
  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!movieId) return;
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);
      const res = await tmdbAPI.getMovieDetails(movieId);
      if (cancelled) return;
      if (res.success && res.data) {
        setMovie(res.data);
      } else {
        setError(res.error || "Could not load this movie");
      }
      setIsLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [movieId]);

  return { movie, isLoading, error };
}

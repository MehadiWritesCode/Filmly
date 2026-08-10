import { useEffect, useState } from "react";
import { Genre } from "@/types/movie";
import { MediaTab } from "@/types/upcoming";
import { tmdbAPI } from "@/lib/api/tmdb";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";

export function useUpcomingGenres(activeTab: MediaTab) {
  const [movieGenres, setMovieGenres] = useState<Genre[]>([]);
  const [tvGenres, setTvGenres] = useState<Genre[]>([]);

  useEffect(() => {
    tmdbAPI.getGenres().then((res) => {
      if (res.success && res.data) setMovieGenres(res.data);
    });
    tmdbTVAPI.getTVGenres().then((res) => {
      if (res.success && res.data) setTvGenres(res.data);
    });
  }, []);

  const genres = activeTab === "movie" ? movieGenres : tvGenres;

  return { movieGenres, tvGenres, genres };
}

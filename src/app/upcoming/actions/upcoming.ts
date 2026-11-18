// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { tmdbAPI } from "@/lib/api/tmdb";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";
import {
  GridItem,
  MediaTab,
  SortValue,
  normalizeMovie,
  normalizeTV,
  todayISO,
} from "@/types/upcoming";

export type FetchUpcomingParams = {
  activeTab: MediaTab;
  pageNum: number;
  searchQuery: string;
  sortBy: SortValue;
  selectedGenres: number[];
  selectedProviderId: string;
  yearFrom: string;
  yearTo: string;
  minRating: number;
};

export type FetchUpcomingResult = {
  success: boolean;
  items: GridItem[];
  error: string;
};

export async function fetchUpcomingPage({
  activeTab,
  pageNum,
  searchQuery,
  sortBy,
  selectedGenres,
  selectedProviderId,
  yearFrom,
  yearTo,
  minRating,
}: FetchUpcomingParams): Promise<FetchUpcomingResult> {
  const trimmedQuery = searchQuery.trim();
  const today = todayISO();

  if (activeTab === "movie") {
    const res = trimmedQuery
      ? await tmdbAPI.searchMovies({ query: trimmedQuery, page: pageNum })
      : await tmdbAPI.discoverMovies({
          page: pageNum,
          sort_by: sortBy,
          with_genres: selectedGenres.length
            ? selectedGenres.join(",")
            : undefined,
          with_companies: selectedProviderId || undefined,
          "primary_release_date.gte": yearFrom ? `${yearFrom}-01-01` : today,
          "primary_release_date.lte": yearTo ? `${yearTo}-12-31` : undefined,
          "vote_average.gte": minRating > 0 ? minRating : undefined,
        });

    let items = res.data ? res.data.map(normalizeMovie) : [];
    // Client-side safety filter: keep only future releases when
    // searching (search endpoint can't be date-bounded server-side).
    if (trimmedQuery) {
      items = items.filter((i) => i.release_date && i.release_date >= today);
    }

    return { success: res.success, items, error: res.error || "" };
  }

  const res = trimmedQuery
    ? await tmdbTVAPI.searchTVShows(trimmedQuery, pageNum)
    : await tmdbTVAPI.discoverTVShows({
        page: pageNum,
        sort_by: sortBy,
        with_genres: selectedGenres.length
          ? selectedGenres.join(",")
          : undefined,
        with_networks: selectedProviderId || undefined,
        "first_air_date.gte": yearFrom ? `${yearFrom}-01-01` : today,
        "first_air_date.lte": yearTo ? `${yearTo}-12-31` : undefined,
        "vote_average.gte": minRating > 0 ? minRating : undefined,
      });

  let items = res.data ? res.data.map(normalizeTV) : [];
  if (trimmedQuery) {
    items = items.filter((i) => i.release_date && i.release_date >= today);
  }

  return { success: res.success, items, error: res.error || "" };
}

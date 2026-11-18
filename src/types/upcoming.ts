// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { Movie } from "@/types/movie";
import { TVShow } from "@/types/tv";

export type MediaTab = "movie" | "tv";

export type SortValue =
  | "popularity.desc"
  | "vote_average.desc"
  | "release_date.desc"
  | "release_date.asc"
  | "original_title.asc";

// Normalizes Movie and TVShow into one shape MovieGrid can render.
export type GridItem = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  popularity: number;
  media_type: MediaTab;
};

export type TabResultState = {
  items: GridItem[];
  page: number;
  hasMore: boolean;
};

export function normalizeMovie(m: Movie): GridItem {
  return {
    id: m.id,
    title: m.title,
    poster_path: m.poster_path,
    release_date: m.release_date,
    vote_average: m.vote_average,
    popularity: m.popularity,
    media_type: "movie",
  };
}

export function normalizeTV(t: TVShow): GridItem {
  return {
    id: t.id,
    title: t.name,
    poster_path: t.poster_path,
    release_date: t.first_air_date,
    vote_average: t.vote_average,
    popularity: t.popularity,
    media_type: "tv",
  };
}

// Today's date in YYYY-MM-DD, used as the lower bound for "upcoming".
export function todayISO() {
  return new Date().toISOString().split("T")[0];
}

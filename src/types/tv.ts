// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import {
  Genre,
  ProductionCompany,
  Credits,
  Video,
  ReviewsResponse,
} from "./movie";

// TV Show (list item — from popular/top_rated/search results)
export interface TVShow {
  id: number;
  name: string;
  original_name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  origin_country?: string[];
  original_language?: string;
  media_type?: string;
}

// Creator (show runner)
export interface Creator {
  id: number;
  name: string;
  profile_path: string | null;
}

// Network (broadcaster/platform)
export interface Network {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

// Season summary (appears inside TV show details — no episodes list)
export interface SeasonSummary {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
  vote_average?: number;
}

// Full TV Show details
export interface TVShowDetail extends TVShow {
  tagline?: string;
  status: string;
  in_production: boolean;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  genres: Genre[];
  created_by: Creator[];
  networks: Network[];
  production_companies: ProductionCompany[];
  seasons: SeasonSummary[];
  last_air_date?: string;
  homepage?: string;
  credits?: Credits;
  similar?: { results: TVShow[] };
  videos?: { results: Video[] };
  reviews?: ReviewsResponse;
}

// Episode (from a season's detail endpoint)
export interface Episode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  still_path: string | null;
  vote_average: number;
  runtime: number | null;
}

// Full Season details (episodes list)
export interface SeasonDetail {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  air_date: string | null;
  poster_path: string | null;
  episodes: Episode[];
}

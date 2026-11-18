// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

// Movie type from TMDB
export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  media_type?: string;
  original_language?: string;
}

// Movie detail with extra info
export interface MovieDetail extends Movie {
  budget: number;
  revenue: number;
  runtime: number;
  status: string;
  tagline: string;
  genres: Genre[];
  production_companies: ProductionCompany[];
  spoken_languages?: {
    iso_639_1: string;
    name: string;
    english_name?: string;
  }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  cast?: Cast[];
  credits?: Credits;
  similar?: Movie[];
  videos?: { results: Video[] };
  images?: MovieImages;
  reviews?: ReviewsResponse;
  keywords?: KeywordsResponse;
  release_dates?: ReleaseDatesResponse;
  "watch/providers"?: WatchProvidersResponse;
  imdb_id?: string;
}

// Genre type
export interface Genre {
  id: number;
  name: string;
}

// Cast member
export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

// Credits
export interface Credits {
  cast: Cast[];
  crew: CrewMember[];
}

// Crew member
export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

// Production Company
export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

// Video (trailer, teaser, etc.)
export interface Video {
  id: string;
  key: string; // YouTube video key
  name: string;
  site: string; // "YouTube"
  type: string; // "Trailer", "Teaser", "Clip", etc.
  official: boolean;
}

// TMDB API Response
export interface TMDBResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

// OMDb Rating
export interface OMDbRating {
  imdbID: string;
  Title: string;
  Year: string;
  imdbRating: string;
  Metascore: string;
  Ratings: {
    Source: string;
    Value: string;
  }[];
}

// Search query type
export interface SearchQuery {
  query: string;
  page?: number;
  language?: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Extended movie with ratings
export interface MovieWithRatings extends MovieDetail {
  imdbRating?: string;
  metascore?: string;
}

// Image object (used in movie images response)
export interface ImageInfo {
  aspect_ratio: number;
  height: number;
  width: number;
  file_path: string;
  vote_average: number;
  vote_count: number;
  iso_639_1: string | null;
}

// Movie Images response
export interface MovieImages {
  id?: number;
  backdrops: ImageInfo[];
  posters: ImageInfo[];
  logos: ImageInfo[];
}

// Watch Providers
export interface WatchProviderInfo {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority?: number;
}

export interface WatchProviderRegion {
  link?: string;
  flatrate?: WatchProviderInfo[];
  rent?: WatchProviderInfo[];
  buy?: WatchProviderInfo[];
}

export interface WatchProvidersResponse {
  id?: number;
  results: Record<string, WatchProviderRegion>;
}

// Reviews
export interface Review {
  id: string;
  author: string;
  content: string;
  created_at: string;
  author_details: {
    name?: string;
    username?: string;
    avatar_path?: string | null;
    rating?: number | null;
  };
}

export interface ReviewsResponse {
  id?: number;
  page?: number;
  results: Review[];
  total_pages?: number;
  total_results?: number;
}

// Keywords
export interface Keyword {
  id: number;
  name: string;
}

export interface KeywordsResponse {
  id?: number;
  keywords: Keyword[];
}

// Release Dates / Certification
export interface ReleaseDateItem {
  certification: string;
  iso_639_1?: string;
  release_date: string;
  type: number;
  note?: string;
}

export interface ReleaseDatesResult {
  iso_3166_1: string;
  release_dates: ReleaseDateItem[];
}

export interface ReleaseDatesResponse {
  id?: number;
  results: ReleaseDatesResult[];
}

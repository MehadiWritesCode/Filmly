// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import axios from "axios";
import { TVShow, TVShowDetail, SeasonDetail } from "../../types/tv";
import { ApiResponse, TMDBResponse, Genre } from "../../types/movie";

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

const handleError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.status_message || error.message;
  }
  return error instanceof Error ? error.message : "An error occurred";
};

interface TVListResponse {
  page: number;
  results: TVShow[];
  total_pages: number;
  total_results: number;
}

interface TVGenreListResponse {
  genres: Genre[];
}

interface DiscoverTVParams {
  page?: number;
  sort_by?: string;
  with_genres?: string;
  with_networks?: string;
  "first_air_date.gte"?: string;
  "first_air_date.lte"?: string;
  "vote_average.gte"?: number;
}

export const tmdbTVAPI = {
  // Popular TV shows
  getPopularTVShows: async (page = 1): Promise<ApiResponse<TVShow[]>> => {
    try {
      const response = await tmdbClient.get<TVListResponse>("/tv/popular", {
        params: { page },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Top rated TV shows
  getTopRatedTVShows: async (page = 1): Promise<ApiResponse<TVShow[]>> => {
    try {
      const response = await tmdbClient.get<TVListResponse>("/tv/top_rated", {
        params: { page },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Currently airing / on the air
  getOnTheAirTVShows: async (page = 1): Promise<ApiResponse<TVShow[]>> => {
    try {
      const response = await tmdbClient.get<TVListResponse>("/tv/on_the_air", {
        params: { page },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Airing today
  getAiringTodayTVShows: async (page = 1): Promise<ApiResponse<TVShow[]>> => {
    try {
      const response = await tmdbClient.get<TVListResponse>(
        "/tv/airing_today",
        { params: { page } },
      );
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Trending TV (this week)
  getTrendingTVShows: async (page = 1): Promise<ApiResponse<TVShow[]>> => {
    try {
      const response = await tmdbClient.get<TVListResponse>(
        "/trending/tv/week",
        { params: { page } },
      );
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Search TV shows
  searchTVShows: async (
    query: string,
    page = 1,
  ): Promise<ApiResponse<TVShow[]>> => {
    try {
      if (!query.trim()) {
        return { success: false, error: "Search query cannot be empty" };
      }
      const response = await tmdbClient.get<TVListResponse>("/search/tv", {
        params: { query, page },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Discover TV shows with filters/sorting (used for "upcoming" tab)
  discoverTVShows: async (
    params: DiscoverTVParams,
  ): Promise<ApiResponse<TVShow[]>> => {
    try {
      const response = await tmdbClient.get<TVListResponse>("/discover/tv", {
        params,
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // TV genre list
  getTVGenres: async (): Promise<ApiResponse<Genre[]>> => {
    try {
      const response =
        await tmdbClient.get<TVGenreListResponse>("/genre/tv/list");
      return { success: true, data: response.data.genres };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Full TV show details (credits, similar, videos, reviews)
  getTVShowDetails: async (
    tvId: number,
  ): Promise<ApiResponse<TVShowDetail>> => {
    try {
      const response = await tmdbClient.get<TVShowDetail>(`/tv/${tvId}`, {
        params: {
          append_to_response: "credits,similar,videos,reviews",
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Full season details, including the episode list
  getSeasonDetails: async (
    tvId: number,
    seasonNumber: number,
  ): Promise<ApiResponse<SeasonDetail>> => {
    try {
      const response = await tmdbClient.get<SeasonDetail>(
        `/tv/${tvId}/season/${seasonNumber}`,
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },
};

export default tmdbTVAPI;

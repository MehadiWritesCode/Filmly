// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import axios from "axios";
import {
  Movie,
  MovieDetail,
  TMDBResponse,
  SearchQuery,
  ApiResponse,
  Credits,
  MovieImages,
  Genre,
  WatchProvidersResponse,
  ReviewsResponse,
  KeywordsResponse,
  ReleaseDatesResponse,
} from "../../types/movie";

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

// Error handler
const handleError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.status_message || error.message;
  }
  return error instanceof Error ? error.message : "An error occurred";
};

// Params for discoverMovies — mirrors TMDB's /discover/movie query params
export interface DiscoverMoviesParams {
  page?: number;
  sort_by?:
    | "popularity.desc"
    | "vote_average.desc"
    | "release_date.desc"
    | "release_date.asc"
    | "original_title.asc";
  with_genres?: string;
  "primary_release_date.gte"?: string;
  "primary_release_date.lte"?: string;
  "vote_average.gte"?: number;
  "vote_count.gte"?: number; // filters out 0-vote noise from top-rated sorts
  with_companies?: string;
}

export const tmdbAPI = {
  // Get popular movies
  getPopularMovies: async (page = 1): Promise<ApiResponse<Movie[]>> => {
    try {
      const response = await tmdbClient.get<TMDBResponse>("/movie/popular", {
        params: { page },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get upcoming movies
  getUpcomingMovies: async (page = 1): Promise<ApiResponse<Movie[]>> => {
    try {
      const response = await tmdbClient.get<TMDBResponse>("/movie/upcoming", {
        params: { page },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get now playing movies
  getNowPlayingMovies: async (page = 1): Promise<ApiResponse<Movie[]>> => {
    try {
      const response = await tmdbClient.get<TMDBResponse>(
        "/movie/now_playing",
        { params: { page } },
      );
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get top rated movies
  getTopRatedMovies: async (page = 1): Promise<ApiResponse<Movie[]>> => {
    try {
      const response = await tmdbClient.get<TMDBResponse>("/movie/top_rated", {
        params: { page },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Search movies
  searchMovies: async ({
    query,
    page = 1,
    language = "en-US",
  }: SearchQuery): Promise<ApiResponse<Movie[]>> => {
    try {
      if (!query.trim()) {
        return { success: false, error: "Search query cannot be empty" };
      }

      const response = await tmdbClient.get<TMDBResponse>("/search/movie", {
        params: { query, page, language },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get movie details by ID (with credits, similar, videos, images,
  // watch providers, reviews, keywords, and release dates/certification)
  getMovieDetails: async (
    movieId: number,
  ): Promise<ApiResponse<MovieDetail>> => {
    try {
      const response = await tmdbClient.get<MovieDetail>(`/movie/${movieId}`, {
        params: {
          append_to_response:
            "credits,similar,videos,images,watch/providers,reviews,keywords,release_dates",
          include_image_language: "en,null",
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get movie credits (cast & crew)
  getMovieCredits: async (movieId: number): Promise<ApiResponse<Credits>> => {
    try {
      const response = await tmdbClient.get<Credits>(
        `/movie/${movieId}/credits`,
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get movie images
  getMovieImages: async (
    movieId: number,
  ): Promise<ApiResponse<MovieImages>> => {
    try {
      const response = await tmdbClient.get<MovieImages>(
        `/movie/${movieId}/images`,
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get movie recommendations
  getRecommendations: async (
    movieId: number,
  ): Promise<ApiResponse<Movie[]>> => {
    try {
      const response = await tmdbClient.get<TMDBResponse>(
        `/movie/${movieId}/recommendations`,
      );
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get trending movies
  getTrendingMovies: async (page = 1): Promise<ApiResponse<Movie[]>> => {
    try {
      const response = await tmdbClient.get<TMDBResponse>(
        "/trending/movie/week",
        { params: { page } },
      );
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get all genres
  getGenres: async (): Promise<ApiResponse<Genre[]>> => {
    try {
      const response = await tmdbClient.get<{ genres: Genre[] }>(
        "/genre/movie/list",
      );
      return { success: true, data: response.data.genres };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Discover movies with genre/year/rating filters and custom sort
  discoverMovies: async (
    params: DiscoverMoviesParams,
  ): Promise<ApiResponse<Movie[]>> => {
    try {
      const response = await tmdbClient.get<TMDBResponse>("/discover/movie", {
        params: {
          page: params.page ?? 1,
          sort_by: params.sort_by ?? "popularity.desc",
          with_genres: params.with_genres,
          with_companies: params.with_companies,
          "primary_release_date.gte": params["primary_release_date.gte"],
          "primary_release_date.lte": params["primary_release_date.lte"],
          "vote_average.gte": params["vote_average.gte"],
          "vote_count.gte": params["vote_count.gte"] ?? 20,
        },
      });
      return { success: true, data: response.data.results };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get watch providers (streaming/rent/buy, by region)
  getWatchProviders: async (
    movieId: number,
  ): Promise<ApiResponse<WatchProvidersResponse>> => {
    try {
      const response = await tmdbClient.get<WatchProvidersResponse>(
        `/movie/${movieId}/watch/providers`,
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get user reviews
  getReviews: async (
    movieId: number,
    page = 1,
  ): Promise<ApiResponse<ReviewsResponse>> => {
    try {
      const response = await tmdbClient.get<ReviewsResponse>(
        `/movie/${movieId}/reviews`,
        { params: { page } },
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get keywords
  getKeywords: async (
    movieId: number,
  ): Promise<ApiResponse<KeywordsResponse>> => {
    try {
      const response = await tmdbClient.get<KeywordsResponse>(
        `/movie/${movieId}/keywords`,
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },

  // Get release dates / certifications by country
  getReleaseDates: async (
    movieId: number,
  ): Promise<ApiResponse<ReleaseDatesResponse>> => {
    try {
      const response = await tmdbClient.get<ReleaseDatesResponse>(
        `/movie/${movieId}/release_dates`,
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleError(error) };
    }
  },
};

export default tmdbAPI;

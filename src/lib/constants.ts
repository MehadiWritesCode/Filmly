// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

// Image Configuration
export const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export const POSTER_SIZES = {
  small: "w154",
  medium: "w342",
  large: "w500",
  xlarge: "w780",
} as const;

export const BACKDROP_SIZES = {
  small: "w300",
  medium: "w780",
  large: "w1280",
} as const;

export const PROFILE_SIZES = {
  small: "w45",
  medium: "w185",
  large: "h632",
} as const;

// Genre Map
export const GENRES = {
  28: { name: "Action", color: "#FF6B6B", icon: "⚡" },
  12: { name: "Adventure", color: "#4ECDC4", icon: "🧭" },
  16: { name: "Animation", color: "#FFE66D", icon: "🎨" },
  35: { name: "Comedy", color: "#95E1D3", icon: "😂" },
  80: { name: "Crime", color: "#A29BFE", icon: "🔍" },
  99: { name: "Documentary", color: "#FD79A8", icon: "📹" },
  18: { name: "Drama", color: "#6C5CE7", icon: "🎭" },
  10751: { name: "Family", color: "#00B894", icon: "👨‍👩‍👧‍👦" },
  14: { name: "Fantasy", color: "#A29BFE", icon: "✨" },
  36: { name: "History", color: "#DFE6E9", icon: "📚" },
  27: { name: "Horror", color: "#FF7675", icon: "👻" },
  10402: { name: "Music", color: "#74B9FF", icon: "🎵" },
  9648: { name: "Mystery", color: "#00CEC9", icon: "🔎" },
  10749: { name: "Romance", color: "#FD79A8", icon: "💕" },
  878: { name: "Science Fiction", color: "#00D2FC", icon: "🚀" },
  10770: { name: "TV Movie", color: "#55EFC4", icon: "📺" },
  53: { name: "Thriller", color: "#FF7675", icon: "😱" },
  10752: { name: "War", color: "#636E72", icon: "⚔️" },
  37: { name: "Western", color: "#D4A574", icon: "🤠" },
} as const;

export type GenreId = keyof typeof GENRES;

// Pagination
export const PAGE_SIZE = 20;
export const MAX_PAGES = 50;

// Cache Configuration
export const CACHE_DURATION = {
  short: 5 * 60 * 1000, // 5 minutes
  medium: 30 * 60 * 1000, // 30 minutes
  long: 24 * 60 * 60 * 1000, // 24 hours
} as const;

// API Configuration
export const API_CONFIG = {
  timeout: 10000,
  retries: 3,
  retryDelay: 1000,
} as const;

// Movie Status
export const MOVIE_STATUS = {
  RUMORED: "Rumored",
  PLANNED: "Planned",
  IN_PRODUCTION: "In Production",
  POST_PRODUCTION: "Post Production",
  RELEASED: "Released",
  CANCELED: "Canceled",
} as const;

// Rating Ranges
export const RATING_RANGES = {
  EXCELLENT: { min: 8, max: 10, label: "Excellent", color: "#00B894" },
  GOOD: { min: 6, max: 7.99, label: "Good", color: "#74B9FF" },
  AVERAGE: { min: 4, max: 5.99, label: "Average", color: "#FFE66D" },
  POOR: { min: 0, max: 3.99, label: "Poor", color: "#FF7675" },
} as const;

// Animation Timings
export const ANIMATION_TIMINGS = {
  fast: 150,
  normal: 300,
  slow: 500,
  verySlow: 800,
} as const;

// Breakpoints
export const BREAKPOINTS = {
  mobile: "640px",
  tablet: "768px",
  desktop: "1024px",
  wide: "1280px",
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  popular: "/movie/popular",
  upcoming: "/movie/upcoming",
  nowPlaying: "/movie/now_playing",
  topRated: "/movie/top_rated",
  trending: "/trending/movie/week",
  search: "/search/movie",
  genres: "/genre/movie/list",
  movieDetail: (id: number) => `/movie/${id}`,
  credits: (id: number) => `/movie/${id}/credits`,
  similar: (id: number) => `/movie/${id}/similar`,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NO_RESULTS: "No movies found. Try another search.",
  NETWORK_ERROR: "Network error. Please check your connection.",
  API_ERROR: "Failed to fetch data. Please try again later.",
  INVALID_INPUT: "Please provide a valid input.",
  TIMEOUT: "Request timeout. Please try again.",
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  SEARCH_COMPLETE: "Search complete",
  LOADING: "Loading...",
  LOADED: "Loaded successfully",
} as const;

// Placeholder Images
export const PLACEHOLDERS = {
  poster: "/images/placeholder-poster.jpg",
  backdrop: "/images/placeholder-backdrop.jpg",
  avatar: "/images/placeholder-avatar.jpg",
} as const;

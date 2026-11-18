"use client";
// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useState, useEffect, useRef, useCallback } from "react";
import { Movie } from "../types/movie";
import { TVShow } from "../types/tv";
import { ApiResponse } from "../types/movie";
import { tmdbAPI } from "../lib/api/tmdb";
import { tmdbTVAPI } from "../lib/api/tmdb-tv";

export interface CategoryData<T> {
  title: string;
  subtitle: string;
  data: T[];
  loading: boolean;
  page: number;
  hasMore: boolean;
}

export type SortOption = "popularity" | "rating" | "release_date";

export const MOVIE_GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 10770, name: "TV Movie" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

export const TV_GENRES = [
  { id: 10759, name: "Action & Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 10762, name: "Kids" },
  { id: 9648, name: "Mystery" },
  { id: 10763, name: "News" },
  { id: 10764, name: "Reality" },
  { id: 10765, name: "Sci-Fi & Fantasy" },
  { id: 10766, name: "Soap" },
  { id: 10767, name: "Talk" },
  { id: 10768, name: "War & Politics" },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Rating" },
  { value: "release_date", label: "Latest Release" },
];

export function useHomeData() {
  const [activeTab, setActiveTab] = useState<"movies" | "tv">("movies");

  // Filter & Sort States
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("popularity");

  // Combined / filtered display states
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [allTVShows, setAllTVShows] = useState<TVShow[]>([]);
  const [displayedMovies, setDisplayedMovies] = useState<Movie[]>([]);
  const [displayedTVShows, setDisplayedTVShows] = useState<TVShow[]>([]);

  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  // Refs
  const observerTarget = useRef<HTMLDivElement>(null);
  const movieObserverRef = useRef<IntersectionObserver | null>(null);
  const tvObserverRef = useRef<IntersectionObserver | null>(null);

  const [categories, setCategories] = useState<{
    popular: CategoryData<Movie>;
    upcoming: CategoryData<Movie>;
    nowPlaying: CategoryData<Movie>;
    topRated: CategoryData<Movie>;
  }>({
    popular: {
      title: "Popular Now",
      subtitle: "Trending movies everyone is watching",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
    upcoming: {
      title: "Coming Soon",
      subtitle: "Movies releasing soon",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
    nowPlaying: {
      title: "Now Playing",
      subtitle: "In theaters right now",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
    topRated: {
      title: "Top Rated",
      subtitle: "Highest rated films of all time",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
  });

  const [tvCategories, setTVCategories] = useState<{
    popular: CategoryData<TVShow>;
    topRated: CategoryData<TVShow>;
    onTheAir: CategoryData<TVShow>;
    airingToday: CategoryData<TVShow>;
  }>({
    popular: {
      title: "Popular Shows",
      subtitle: "TV series everyone is watching",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
    topRated: {
      title: "Top Rated Shows",
      subtitle: "Highest rated series of all time",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
    onTheAir: {
      title: "On The Air",
      subtitle: "Currently airing series",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
    airingToday: {
      title: "Airing Today",
      subtitle: "New episodes today",
      data: [],
      loading: true,
      page: 1,
      hasMore: true,
    },
  });

  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  // Filter & Sort Logic
  const filterAndSortData = <T extends Movie | TVShow>(
    data: T[],
    genres: number[],
    sort: SortOption,
    isMovie: boolean,
  ): T[] => {
    let filtered = [...data];

    if (genres.length > 0) {
      filtered = filtered.filter((item) => {
        const itemGenres = item.genre_ids || [];
        return genres.some((genreId) => itemGenres.includes(genreId));
      });
    }

    filtered.sort((a, b) => {
      switch (sort) {
        case "rating":
          return (b.vote_average || 0) - (a.vote_average || 0);
        case "release_date":
          const dateA = isMovie
            ? new Date((a as Movie).release_date || "").getTime()
            : new Date((a as TVShow).first_air_date || "").getTime();
          const dateB = isMovie
            ? new Date((b as Movie).release_date || "").getTime()
            : new Date((b as TVShow).first_air_date || "").getTime();
          return dateB - dateA;
        case "popularity":
        default:
          return (b.popularity || 0) - (a.popularity || 0);
      }
    });

    return filtered;
  };

  // Recompute combined movie list whenever categories/filter/sort change
  useEffect(() => {
    const data = [
      ...categories.popular.data,
      ...categories.upcoming.data,
      ...categories.nowPlaying.data,
      ...categories.topRated.data,
    ];
    const uniqueMovies = Array.from(
      new Map(data.map((m) => [m.id, m])).values(),
    );
    const sorted = filterAndSortData(
      uniqueMovies,
      selectedGenres,
      sortBy,
      true,
    ) as Movie[];
    setAllMovies(sorted);
    setDisplayedMovies(sorted);
  }, [categories, selectedGenres, sortBy]);

  // Recompute combined TV list whenever categories/filter/sort change
  useEffect(() => {
    const data = [
      ...tvCategories.popular.data,
      ...tvCategories.onTheAir.data,
      ...tvCategories.airingToday.data,
      ...tvCategories.topRated.data,
    ];
    const uniqueShows = Array.from(
      new Map(data.map((t) => [t.id, t])).values(),
    );
    const sorted = filterAndSortData(
      uniqueShows,
      selectedGenres,
      sortBy,
      false,
    ) as TVShow[];
    setAllTVShows(sorted);
    setDisplayedTVShows(sorted);
  }, [tvCategories, selectedGenres, sortBy]);

  const hasMoreMovies = Object.values(categories).some((c) => c.hasMore);
  const hasMoreTV = Object.values(tvCategories).some((c) => c.hasMore);

  // Fetch the next page for every movie category that still has more data
  const loadMoreMovies = useCallback(async () => {
    if (isLoadingMore || !hasMoreMovies) return;
    setIsLoadingMore(true);

    try {
      const fetchers: {
        key: keyof typeof categories;
        fn: (page: number) => Promise<ApiResponse<Movie[]>>;
      }[] = [
        { key: "popular", fn: tmdbAPI.getPopularMovies },
        { key: "upcoming", fn: tmdbAPI.getUpcomingMovies },
        { key: "nowPlaying", fn: tmdbAPI.getNowPlayingMovies },
        { key: "topRated", fn: tmdbAPI.getTopRatedMovies },
      ];

      const results = await Promise.all(
        fetchers.map(async ({ key, fn }) => {
          const cat = categories[key];
          if (!cat.hasMore) {
            return { key, data: [] as Movie[], page: cat.page, hasMore: false };
          }
          const nextPage = cat.page + 1;
          const res = await fn(nextPage);
          const data = res.success ? res.data || [] : [];
          return {
            key,
            data,
            page: nextPage,
            hasMore: res.success && data.length > 0,
          };
        }),
      );

      setCategories((prev) => {
        const updated = { ...prev };
        results.forEach((r) => {
          updated[r.key] = {
            ...updated[r.key],
            data: [...updated[r.key].data, ...r.data],
            page: r.page,
            hasMore: r.hasMore,
          };
        });
        return updated;
      });
    } catch (error) {
      console.error("Error loading more movies:", error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [categories, isLoadingMore, hasMoreMovies]);

  // Fetch the next page for every TV category that still has more data
  const loadMoreTVShows = useCallback(async () => {
    if (isLoadingMore || !hasMoreTV) return;
    setIsLoadingMore(true);

    try {
      const fetchers: {
        key: keyof typeof tvCategories;
        fn: (page: number) => Promise<ApiResponse<TVShow[]>>;
      }[] = [
        { key: "popular", fn: tmdbTVAPI.getPopularTVShows },
        { key: "topRated", fn: tmdbTVAPI.getTopRatedTVShows },
        { key: "onTheAir", fn: tmdbTVAPI.getOnTheAirTVShows },
        { key: "airingToday", fn: tmdbTVAPI.getAiringTodayTVShows },
      ];

      const results = await Promise.all(
        fetchers.map(async ({ key, fn }) => {
          const cat = tvCategories[key];
          if (!cat.hasMore) {
            return {
              key,
              data: [] as TVShow[],
              page: cat.page,
              hasMore: false,
            };
          }
          const nextPage = cat.page + 1;
          const res = await fn(nextPage);
          const data = res.success ? res.data || [] : [];
          return {
            key,
            data,
            page: nextPage,
            hasMore: res.success && data.length > 0,
          };
        }),
      );

      setTVCategories((prev) => {
        const updated = { ...prev };
        results.forEach((r) => {
          updated[r.key] = {
            ...updated[r.key],
            data: [...updated[r.key].data, ...r.data],
            page: r.page,
            hasMore: r.hasMore,
          };
        });
        return updated;
      });
    } catch (error) {
      console.error("Error loading more TV shows:", error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [tvCategories, isLoadingMore, hasMoreTV]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const options = {
      root: null,
      rootMargin: "200px",
      threshold: 0.1,
    };

    if (activeTab === "movies") {
      movieObserverRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMoreMovies) {
          loadMoreMovies();
        }
      }, options);

      if (observerTarget.current) {
        movieObserverRef.current.observe(observerTarget.current);
      }

      return () => {
        if (movieObserverRef.current && observerTarget.current) {
          movieObserverRef.current.unobserve(observerTarget.current);
        }
      };
    } else {
      tvObserverRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMoreTV) {
          loadMoreTVShows();
        }
      }, options);

      if (observerTarget.current) {
        tvObserverRef.current.observe(observerTarget.current);
      }

      return () => {
        if (tvObserverRef.current && observerTarget.current) {
          tvObserverRef.current.unobserve(observerTarget.current);
        }
      };
    }
  }, [activeTab, hasMoreMovies, hasMoreTV, loadMoreMovies, loadMoreTVShows]);

  const loadAllMovies = async () => {
    try {
      const trendingRes = await tmdbAPI.getTrendingMovies();
      if (trendingRes.success && trendingRes.data) {
        setTrendingMovies(trendingRes.data);
        setTrendingLoading(false);
      }

      const [popular, upcoming, nowPlaying, topRated] = await Promise.all([
        tmdbAPI.getPopularMovies(1),
        tmdbAPI.getUpcomingMovies(1),
        tmdbAPI.getNowPlayingMovies(1),
        tmdbAPI.getTopRatedMovies(1),
      ]);

      setCategories((prev) => ({
        popular: {
          ...prev.popular,
          data: popular.success ? popular.data || [] : [],
          loading: false,
          page: 1,
          hasMore: popular.success && (popular.data?.length ?? 0) > 0,
        },
        upcoming: {
          ...prev.upcoming,
          data: upcoming.success ? upcoming.data || [] : [],
          loading: false,
          page: 1,
          hasMore: upcoming.success && (upcoming.data?.length ?? 0) > 0,
        },
        nowPlaying: {
          ...prev.nowPlaying,
          data: nowPlaying.success ? nowPlaying.data || [] : [],
          loading: false,
          page: 1,
          hasMore: nowPlaying.success && (nowPlaying.data?.length ?? 0) > 0,
        },
        topRated: {
          ...prev.topRated,
          data: topRated.success ? topRated.data || [] : [],
          loading: false,
          page: 1,
          hasMore: topRated.success && (topRated.data?.length ?? 0) > 0,
        },
      }));
    } catch (error) {
      console.error("Error loading movies:", error);
    }
  };

  const loadAllTVShows = async () => {
    try {
      const [popular, topRated, onTheAir, airingToday] = await Promise.all([
        tmdbTVAPI.getPopularTVShows(1),
        tmdbTVAPI.getTopRatedTVShows(1),
        tmdbTVAPI.getOnTheAirTVShows(1),
        tmdbTVAPI.getAiringTodayTVShows(1),
      ]);

      setTVCategories((prev) => ({
        popular: {
          ...prev.popular,
          data: popular.success ? popular.data || [] : [],
          loading: false,
          page: 1,
          hasMore: popular.success && (popular.data?.length ?? 0) > 0,
        },
        topRated: {
          ...prev.topRated,
          data: topRated.success ? topRated.data || [] : [],
          loading: false,
          page: 1,
          hasMore: topRated.success && (topRated.data?.length ?? 0) > 0,
        },
        onTheAir: {
          ...prev.onTheAir,
          data: onTheAir.success ? onTheAir.data || [] : [],
          loading: false,
          page: 1,
          hasMore: onTheAir.success && (onTheAir.data?.length ?? 0) > 0,
        },
        airingToday: {
          ...prev.airingToday,
          data: airingToday.success ? airingToday.data || [] : [],
          loading: false,
          page: 1,
          hasMore: airingToday.success && (airingToday.data?.length ?? 0) > 0,
        },
      }));
    } catch (error) {
      console.error("Error loading TV shows:", error);
    }
  };

  useEffect(() => {
    loadAllMovies();
    loadAllTVShows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close the sort dropdown when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(e.target as Node)
      ) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleGenre = (genreId: number) => {
    setSelectedGenres((prev) =>
      prev.includes(genreId)
        ? prev.filter((id) => id !== genreId)
        : [...prev, genreId],
    );
  };

  const clearFilters = () => {
    setSelectedGenres([]);
    setSortBy("popularity");
  };

  const currentGenres = activeTab === "movies" ? MOVIE_GENRES : TV_GENRES;
  const heroMovie = trendingMovies[0];

  return {
    // tabs
    activeTab,
    setActiveTab,
    // filters
    selectedGenres,
    sortBy,
    setSortBy,
    toggleGenre,
    clearFilters,
    currentGenres,
    // sort menu
    sortMenuOpen,
    setSortMenuOpen,
    sortMenuRef,
    // data
    displayedMovies,
    displayedTVShows,
    allMovies,
    allTVShows,
    trendingMovies,
    trendingLoading,
    heroMovie,
    // pagination / infinite scroll
    isLoadingMore,
    hasMoreMovies,
    hasMoreTV,
    observerTarget,
  };
}

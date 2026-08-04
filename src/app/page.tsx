"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/components/common/Header";
import SearchBar from "@/components/common/SearchBar";
import MovieGrid from "@/components/movie/MovieGrid";
import TVGrid from "@/components/tv/TVGrid";
import { Movie } from "../types/movie";
import { TVShow } from "../types/tv";
import { ApiResponse } from "../types/movie";
import { tmdbAPI } from "../lib/api/tmdb";
import { tmdbTVAPI } from "../lib/api/tmdb-tv";

interface CategoryData<T> {
  title: string;
  subtitle: string;
  data: T[];
  loading: boolean;
  page: number;
  hasMore: boolean;
}

type SortOption = "popularity" | "rating" | "release_date";

const MOVIE_GENRES = [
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

const TV_GENRES = [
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

export default function Home() {
  const router = useRouter();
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
  const filterAndSortData = (
    data: Movie[] | TVShow[],
    genres: number[],
    sort: SortOption,
    isMovie: boolean,
  ): Movie[] | TVShow[] => {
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

  const SORT_OPTIONS: { value: SortOption; label: string }[] = [
    { value: "popularity", label: "Popularity" },
    { value: "rating", label: "Rating" },
    { value: "release_date", label: "Latest Release" },
  ];

  const handleSearch = (query: string) => {
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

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
  const sectionPad = "max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-8 md:py-12";

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-2.5 z-20 opacity-50"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 6px, transparent 6px, transparent 20px)",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-violet-950/25 via-black to-black" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600 rounded-full blur-[120px] opacity-[0.12] animate-[float_11s_ease-in-out_infinite]" />
          <div className="absolute top-0 -left-48 w-96 h-96 bg-fuchsia-600 rounded-full blur-[120px] opacity-[0.07] animate-[float_15s_ease-in-out_infinite_reverse]" />
        </div>

        <div className={`relative ${sectionPad} pt-14 pb-12 md:pt-16 md:pb-16`}>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-14">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              <p className="text-xs font-semibold tracking-[0.25em] text-violet-300/70 uppercase">
                Your Streaming Guide
              </p>
            </div>

            <div className="w-full md:w-80 lg:w-96">
              <SearchBar onSearch={handleSearch} />
            </div>
          </div>

          <div className="max-w-2xl mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4">
              Discover your next
              <br />
              favorite movie or show
            </h1>
            <p className="text-base md:text-lg text-gray-400 leading-relaxed max-w-lg">
              Explore ratings, cast, and everything in between — all in one
              place.
            </p>
          </div>

          {heroMovie && !trendingLoading && (
            <div className="w-full">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-amber-300/80 uppercase mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                Trending This Week
              </p>
              <div className="relative rounded-3xl group cursor-pointer max-w-4xl">
                <div className="relative rounded-3xl overflow-hidden bg-white/[0.04] backdrop-blur-xl border border-white/[0.10] shadow-2xl transition-all duration-500 group-hover:border-white/[0.18] group-hover:-translate-y-1">
                  <div className="relative h-64 md:h-72">
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent z-10" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent z-10" />
                    {heroMovie.backdrop_path && (
                      <Image
                        src={`https://image.tmdb.org/t/p/w1280${heroMovie.backdrop_path}`}
                        alt={heroMovie.title}
                        fill
                        priority
                        sizes="(max-width: 768px) 100vw, 896px"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}
                    <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 md:p-8 gap-3">
                      <h2 className="text-2xl md:text-4xl font-bold text-white leading-tight">
                        {heroMovie.title}
                      </h2>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-amber-200 bg-amber-400/10 border border-amber-400/30">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          {heroMovie.vote_average.toFixed(1)}
                        </span>
                        <span className="text-gray-400 text-sm">
                          {new Date(heroMovie.release_date).getFullYear()}
                        </span>
                      </div>
                      <p className="text-gray-300 line-clamp-2 text-sm md:text-base max-w-2xl">
                        {heroMovie.overview}
                      </p>
                      <div className="flex items-center gap-3 pt-2">
                        <button
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
                          style={{
                            background: "rgba(255, 255, 255, 0.10)",
                            backdropFilter: "blur(16px) saturate(180%)",
                            WebkitBackdropFilter: "blur(16px) saturate(180%)",
                            border: "1px solid rgba(255, 255, 255, 0.18)",
                            boxShadow:
                              "inset 0 1px 0 0 rgba(255, 255, 255, 0.15)",
                          }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                          Watch Trailer
                        </button>
                        <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.06] border border-white/[0.14] hover:bg-white/[0.12] transition-colors">
                          + My List
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="bg-gradient-to-b from-black via-black to-black">
        {/* Movies | TV Shows Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div
            className="inline-flex items-center gap-1 rounded-full p-1.5"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <button
              onClick={() => setActiveTab("movies")}
              className="rounded-full px-6 py-2 text-sm font-semibold transition-all duration-200"
              style={{
                color:
                  activeTab === "movies" ? "#fff" : "rgba(209, 213, 219, 0.75)",
                background:
                  activeTab === "movies"
                    ? "rgba(255, 255, 255, 0.16)"
                    : "transparent",
                boxShadow:
                  activeTab === "movies"
                    ? "inset 0 1px 0 0 rgba(255, 255, 255, 0.18)"
                    : "none",
              }}
            >
              🎬 Movies
            </button>
            <button
              onClick={() => setActiveTab("tv")}
              className="rounded-full px-6 py-2 text-sm font-semibold transition-all duration-200"
              style={{
                color:
                  activeTab === "tv" ? "#fff" : "rgba(209, 213, 219, 0.75)",
                background:
                  activeTab === "tv"
                    ? "rgba(255, 255, 255, 0.16)"
                    : "transparent",
                boxShadow:
                  activeTab === "tv"
                    ? "inset 0 1px 0 0 rgba(255, 255, 255, 0.18)"
                    : "none",
              }}
            >
              📺 TV Shows
            </button>
          </div>
        </div>

        {/* Filter & Sort Section */}
        <div className={sectionPad}>
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4 flex-wrap">
              <label className="text-sm font-semibold text-gray-300">
                Sort By:
              </label>

              <div className="relative" ref={sortMenuRef}>
                <button
                  type="button"
                  onClick={() => setSortMenuOpen((prev) => !prev)}
                  className="flex items-center justify-between gap-3 min-w-[180px] px-4 py-2 rounded-lg bg-white/[0.08] border border-white/[0.12] text-white text-sm hover:bg-white/[0.12] transition-colors"
                >
                  <span>
                    {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
                  </span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`transition-transform duration-200 ${
                      sortMenuOpen ? "rotate-180" : ""
                    }`}
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {sortMenuOpen && (
                  <div
                    className="absolute z-30 mt-2 w-full min-w-[180px] rounded-lg overflow-hidden border border-white/[0.12] shadow-2xl"
                    style={{
                      background: "rgba(20, 20, 24, 0.98)",
                      backdropFilter: "blur(16px)",
                      WebkitBackdropFilter: "blur(16px)",
                    }}
                  >
                    {SORT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setSortBy(option.value);
                          setSortMenuOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                          sortBy === option.value
                            ? "bg-violet-500/25 text-violet-200 font-semibold"
                            : "text-gray-200 hover:bg-white/[0.08]"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {(selectedGenres.length > 0 || sortBy !== "popularity") && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-lg bg-violet-500/20 border border-violet-400/30 text-violet-300 text-sm hover:bg-violet-500/30 transition-colors"
                >
                  Clear Filters
                </button>
              )}

              <span className="text-xs text-gray-400">
                {selectedGenres.length > 0 &&
                  `${selectedGenres.length} genre(s)`}
                {selectedGenres.length > 0 && " | "}
                {activeTab === "movies"
                  ? displayedMovies.length
                  : displayedTVShows.length}{" "}
                loaded
              </span>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-300 mb-3">
                Filter by Genre:
              </p>
              <div className="flex flex-wrap gap-2">
                {currentGenres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => toggleGenre(genre.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      selectedGenres.includes(genre.id)
                        ? "bg-violet-500 text-white border border-violet-600"
                        : "bg-white/[0.06] text-gray-300 border border-white/[0.12] hover:bg-white/[0.12]"
                    }`}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Filtered Content Display */}
        {activeTab === "movies" ? (
          <section className={sectionPad}>
            <MovieGrid
              movies={displayedMovies}
              isLoading={false}
              title={
                selectedGenres.length > 0 ? "Filtered Movies" : "All Movies"
              }
              subtitle={`Sorted by ${sortBy}`}
            />
            {hasMoreMovies && (
              <div
                ref={observerTarget}
                className="flex justify-center items-center py-8"
              >
                {isLoadingMore && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-200" />
                  </div>
                )}
              </div>
            )}
          </section>
        ) : (
          <section className={sectionPad}>
            <TVGrid
              shows={displayedTVShows}
              isLoading={false}
              title={
                selectedGenres.length > 0 ? "Filtered TV Shows" : "All TV Shows"
              }
              subtitle={`Sorted by ${sortBy}`}
            />
            {hasMoreTV && (
              <div
                ref={observerTarget}
                className="flex justify-center items-center py-8"
              >
                {isLoadingMore && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-200" />
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Footer */}
        <footer className="border-t border-white/10 mt-20">
          <div className={`${sectionPad} py-16`}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div>
                <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-widest text-violet-400">
                  About
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Made with <span className="text-violet-300">🎬</span> for
                  movie lovers. Discover, explore, and share your favorite
                  films.
                </p>
              </div>

              <div>
                <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-widest text-violet-400">
                  Creator
                </h3>
                <div className="space-y-2">
                  <p className="text-white font-medium text-sm">
                    Md. Mehadi Hasan
                  </p>
                  <p className="text-gray-400 text-sm">CSE Student</p>
                  <a
                    href="mailto:mehedi.hasan.engr@gmail.com"
                    className="text-violet-400 hover:text-violet-300 transition-colors text-sm font-medium inline-block"
                  >
                    mehedi.hasan.engr@gmail.com
                  </a>
                </div>
              </div>

              <div>
                <h3 className="text-white font-semibold text-sm mb-4 uppercase tracking-widest text-violet-400">
                  Data Source
                </h3>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-violet-600 rounded-md flex items-center justify-center text-white text-xs font-bold">
                    TMDB
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">
                      The Movie Database
                    </p>
                    <p className="text-gray-400 text-xs">
                      Movie data & metadata
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`${sectionPad} py-8 border-t border-white/5`}>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-gray-500 text-xs">
                © 2024 MovieHub. All rights reserved.
              </p>
              <div className="flex gap-6 text-xs">
                <a
                  href="#"
                  className="text-gray-400 hover:text-violet-400 transition-colors"
                >
                  Privacy
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-violet-400 transition-colors"
                >
                  Terms
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-violet-400 transition-colors"
                >
                  Feedback
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

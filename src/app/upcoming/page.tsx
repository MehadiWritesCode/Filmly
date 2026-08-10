"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Header from "@/components/common/Header";
import MovieGrid from "@/components/movie/MovieGrid";
import { Movie, Genre } from "@/types/movie";
import { TVShow } from "@/types/tv";
import { tmdbAPI } from "@/lib/api/tmdb";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";
import { debounce } from "@/lib/utils";

type MediaTab = "movie" | "tv";

type SortValue =
  | "popularity.desc"
  | "vote_average.desc"
  | "release_date.desc"
  | "release_date.asc"
  | "original_title.asc";

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "release_date.desc", label: "Releasing Soonest" },
  { value: "popularity.desc", label: "Most Anticipated" },
  { value: "vote_average.desc", label: "Top Rated" },
  { value: "release_date.asc", label: "Furthest Out" },
  { value: "original_title.asc", label: "Title A–Z" },
];

const SORT_SUBTITLES: Record<SortValue, string> = {
  "release_date.desc": "Releasing soon",
  "popularity.desc": "The most anticipated upcoming titles",
  "vote_average.desc": "Highest rated among upcoming titles",
  "release_date.asc": "Furthest out on the calendar",
  "original_title.asc": "Every upcoming title, alphabetically",
};

const RATING_OPTIONS = [0, 6, 7, 8, 9];

// TMDB network IDs — used with `with_networks` on /discover/tv.
const NETWORKS: { id: number; name: string }[] = [
  { id: 213, name: "Netflix" },
  { id: 49, name: "HBO" },
  { id: 2739, name: "Disney+" },
  { id: 1024, name: "Amazon Prime Video" },
  { id: 2552, name: "Apple TV+" },
  { id: 453, name: "Hulu" },
  { id: 4330, name: "Paramount+" },
  { id: 3353, name: "Peacock" },
  { id: 88, name: "Cartoon Network" },
  { id: 56, name: "Cartoon Network Studios" },
  { id: 71, name: "The CW" },
  { id: 6, name: "NBC" },
  { id: 2, name: "ABC" },
  { id: 16, name: "CBS" },
  { id: 19, name: "FOX" },
  { id: 174, name: "AMC" },
  { id: 4, name: "BBC One" },
  { id: 332, name: "ITV" },
  { id: 84, name: "Adult Swim" },
  { id: 359, name: "Nickelodeon" },
  { id: 13, name: "Comedy Central" },
  { id: 67, name: "Showtime" },
  { id: 318, name: "Starz" },
  { id: 1968, name: "History" },
  { id: 34, name: "TBS" },
  { id: 34294, name: "Crunchyroll" },
  { id: 98, name: "NHK" },
  { id: 2703, name: "ZDF" },
  { id: 883, name: "Discovery Channel" },
  { id: 21, name: "Syfy" },
];

// TMDB production company IDs — used with `with_companies` on /discover/movie.
const COMPANIES: { id: number; name: string }[] = [
  { id: 2, name: "Walt Disney Pictures" },
  { id: 3, name: "Pixar" },
  { id: 420, name: "Marvel Studios" },
  { id: 1, name: "Lucasfilm" },
  { id: 174, name: "Warner Bros. Pictures" },
  { id: 9993, name: "DC Studios" },
  { id: 33, name: "Universal Pictures" },
  { id: 4, name: "Paramount Pictures" },
  { id: 34, name: "Sony Pictures" },
  { id: 5, name: "Columbia Pictures" },
  { id: 25, name: "20th Century Studios" },
  { id: 41077, name: "Netflix" },
  { id: 7295, name: "Amazon Studios" },
  { id: 127928, name: "20th Century Animation" },
  { id: 21, name: "Metro-Goldwyn-Mayer" },
  { id: 1632, name: "Lionsgate" },
  { id: 923, name: "Legendary Pictures" },
  { id: 12, name: "New Line Cinema" },
  { id: 7, name: "DreamWorks Animation" },
  { id: 521, name: "DreamWorks Pictures" },
  { id: 6704, name: "Blumhouse Productions" },
  { id: 491, name: "Studio Ghibli" },
  { id: 882, name: "Village Roadshow Pictures" },
  { id: 14, name: "Miramax" },
  { id: 41, name: "Working Title Films" },
  { id: 10146, name: "Focus Features" },
  { id: 3172, name: "A24" },
  { id: 508, name: "Regency Enterprises" },
  { id: 2, name: "Walt Disney Animation Studios" },
  { id: 61, name: "Fox Searchlight Pictures" },
];

// Normalizes Movie and TVShow into one shape MovieGrid can render.
type GridItem = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  popularity: number;
  media_type: MediaTab;
};

function normalizeMovie(m: Movie): GridItem {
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

function normalizeTV(t: TVShow): GridItem {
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
function todayISO() {
  return new Date().toISOString().split("T")[0];
}

export default function UpcomingPage() {
  const [activeTab, setActiveTab] = useState<MediaTab>("movie");

  // Each tab keeps its own results/pagination so switching tabs doesn't
  // discard progress or refetch unnecessarily.
  const [moviesState, setMoviesState] = useState<{
    items: GridItem[];
    page: number;
    hasMore: boolean;
  }>({ items: [], page: 1, hasMore: true });
  const [tvState, setTvState] = useState<{
    items: GridItem[];
    page: number;
    hasMore: boolean;
  }>({ items: [], page: 1, hasMore: true });

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Genres (movie + TV genre lists differ on TMDB) ─────────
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

  // ── Search ──────────────────────────────────────────────
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const isSearching = searchQuery.trim().length > 0;

  const debouncedSetQuery = useMemo(
    () => debounce((q: string) => setSearchQuery(q), 400),
    [],
  );

  useEffect(() => {
    debouncedSetQuery(searchInput);
  }, [searchInput, debouncedSetQuery]);

  // ── Filters & sort — kept per active tab, since genre id spaces and
  // sort semantics differ between movies and TV ─────────────────────
  // Default sort is popularity.desc: TMDB's discover endpoint returns
  // upcoming titles most reliably this way. release_date.desc is still
  // offered as an explicit user choice ("Releasing Soonest").
  const [sortBy, setSortBy] = useState<SortValue>("popularity.desc");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [yearFromInput, setYearFromInput] = useState("");
  const [yearToInput, setYearToInput] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [providerDropdownOpen, setProviderDropdownOpen] = useState(false);
  // Studio (movie) / Network (TV) filter — single-select dropdown.
  // Empty string means "Any".
  const [selectedProviderId, setSelectedProviderId] = useState<string>("");
  const providerOptions = activeTab === "movie" ? COMPANIES : NETWORKS;
  const providerLabel = activeTab === "movie" ? "Studio" : "Network";

  useEffect(() => {
    const t = setTimeout(() => setYearFrom(yearFromInput.trim()), 500);
    return () => clearTimeout(t);
  }, [yearFromInput]);

  useEffect(() => {
    const t = setTimeout(() => setYearTo(yearToInput.trim()), 500);
    return () => clearTimeout(t);
  }, [yearToInput]);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
  };

  const hasActiveFilters =
    selectedGenres.length > 0 ||
    minRating > 0 ||
    yearFrom !== "" ||
    yearTo !== "" ||
    selectedProviderId !== "" ||
    sortBy !== "popularity.desc";

  const activeFilterCount =
    selectedGenres.length +
    (minRating > 0 ? 1 : 0) +
    (yearFrom !== "" || yearTo !== "" ? 1 : 0) +
    (selectedProviderId !== "" ? 1 : 0) +
    (sortBy !== "popularity.desc" ? 1 : 0);

  const clearFilters = () => {
    setSortBy("popularity.desc");
    setSelectedGenres([]);
    setMinRating(0);
    setYearFromInput("");
    setYearToInput("");
    setYearFrom("");
    setYearTo("");
    setSelectedProviderId("");
  };

  // Switching tabs resets search/filters, since genre ids and the
  // "upcoming" date fields differ between movies and TV.
  const handleTabChange = (tab: MediaTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setSearchInput("");
    setSearchQuery("");
    clearFilters();
  };

  // ── Fetching ──────────────────────────────────────────────
  const fetchPage = useCallback(
    async (pageNum: number, replace: boolean) => {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      const trimmedQuery = searchQuery.trim();
      const today = todayISO();

      let items: GridItem[] = [];
      let success = false;
      let errMsg = "";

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
              "primary_release_date.gte": yearFrom
                ? `${yearFrom}-01-01`
                : today,
              "primary_release_date.lte": yearTo
                ? `${yearTo}-12-31`
                : undefined,
              "vote_average.gte": minRating > 0 ? minRating : undefined,
            });
        success = res.success;
        errMsg = res.error || "";
        items = res.data ? res.data.map(normalizeMovie) : [];
        // Client-side safety filter: keep only future releases when
        // searching (search endpoint can't be date-bounded server-side).
        if (trimmedQuery) {
          items = items.filter(
            (i) => i.release_date && i.release_date >= today,
          );
        }
      } else {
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
        success = res.success;
        errMsg = res.error || "";
        items = res.data ? res.data.map(normalizeTV) : [];
        if (trimmedQuery) {
          items = items.filter(
            (i) => i.release_date && i.release_date >= today,
          );
        }
      }

      if (success) {
        const setState = activeTab === "movie" ? setMoviesState : setTvState;
        setState((prev) => ({
          items: replace ? items : [...prev.items, ...items],
          page: pageNum,
          hasMore: items.length > 0,
        }));
        setError(null);
      } else {
        setError(errMsg || "Could not load titles");
        if (replace) {
          const setState = activeTab === "movie" ? setMoviesState : setTvState;
          setState((prev) => ({ ...prev, items: [], hasMore: false }));
        }
      }
      setIsLoading(false);
      setIsLoadingMore(false);
    },
    [
      activeTab,
      searchQuery,
      sortBy,
      selectedGenres,
      minRating,
      yearFrom,
      yearTo,
      selectedProviderId,
    ],
  );

  // Refetch page 1 whenever tab, search, filters, or sort change.
  useEffect(() => {
    const setState = activeTab === "movie" ? setMoviesState : setTvState;
    setState((prev) => ({ ...prev, items: [], page: 1, hasMore: true }));
    fetchPage(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeTab,
    searchQuery,
    sortBy,
    selectedGenres,
    minRating,
    yearFrom,
    yearTo,
    selectedProviderId,
  ]);

  const current = activeTab === "movie" ? moviesState : tvState;

  // ── Infinite scroll ───────────────────────────────────────
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!current.hasMore || isLoading || isLoadingMore) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPage(current.page + 1, false);
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [current.hasMore, current.page, isLoading, isLoadingMore, fetchPage]);

  const title = isSearching
    ? "Search results"
    : SORT_OPTIONS.find((s) => s.value === sortBy)?.label || "Coming Soon";
  const subtitle = isSearching
    ? `Showing matches for "${searchQuery.trim()}"`
    : SORT_SUBTITLES[sortBy];

  // MovieGrid expects Movie[]; GridItem carries everything it reads
  // (id, title, poster_path, release_date, vote_average) so this cast
  // is safe for both movies and TV shows.
  const gridMovies = current.items as unknown as Movie[];

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Movies / TV Shows tabs */}
        <div className="flex items-center gap-2 mb-6">
          {(["movie", "tv"] as MediaTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`h-9 px-4 rounded-full text-sm font-semibold transition-colors ${
                activeTab === tab
                  ? "bg-violet-600 text-white"
                  : "bg-white/[0.06] border border-white/10 text-gray-300 hover:bg-white/[0.1]"
              }`}
            >
              {tab === "movie" ? "Movies" : "TV Shows"}
            </button>
          ))}
        </div>

        {/* Search bar */}
        <div className="mb-6">
          <div
            className="flex items-center h-12 rounded-full max-w-xl"
            style={{
              background: "rgba(255, 255, 255, 0.07)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <div className="pl-4 pr-2 flex items-center flex-shrink-0">
              <svg
                className="w-4 h-4 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={
                activeTab === "movie"
                  ? "Search upcoming movies..."
                  : "Search upcoming TV shows..."
              }
              className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none pr-4"
            />
            {searchInput && (
              <button
                onClick={() => {
                  setSearchInput("");
                  setSearchQuery("");
                }}
                className="mr-2 w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Clear search"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* ── Mobile: compact "Filters" trigger ─────────────────── */}
        <div className="md:hidden mb-6">
          <button
            onClick={() => setShowMobileFilters(true)}
            disabled={isSearching}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white/[0.06] border border-white/10 text-sm font-semibold disabled:opacity-40"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4h18M6 12h12M10 20h4"
              />
            </svg>
            Filters & sort
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
          {isSearching && (
            <p className="text-xs text-gray-500 mt-2">
              Clear the search to use filters & sorting.
            </p>
          )}
        </div>

        {/* ── Desktop: inline filter bar ────────────────────────── */}
        <div
          className={`hidden md:block mb-8 transition-opacity ${
            isSearching ? "opacity-40 pointer-events-none" : ""
          }`}
        >
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortValue)}
                className="h-9 pl-4 pr-8 rounded-full text-sm font-semibold bg-white/[0.06] border border-white/10 text-gray-200 appearance-none focus:outline-none focus:border-violet-500/50 cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-gray-900"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              <svg
                className="w-3 h-3 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>

            {/* Studio / Network */}
            <div className="relative">
              <select
                value={selectedProviderId}
                onChange={(e) => setSelectedProviderId(e.target.value)}
                className="h-9 pl-4 pr-8 rounded-full text-sm font-semibold bg-white/[0.06] border border-white/10 text-gray-200 appearance-none focus:outline-none focus:border-violet-500/50 cursor-pointer"
              >
                <option value="" className="bg-gray-900">
                  Any {providerLabel.toLowerCase()}
                </option>
                {providerOptions.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-gray-900">
                    {opt.name}
                  </option>
                ))}
              </select>
              <svg
                className="w-3 h-3 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>

            {/* Rating chips */}
            <div className="flex items-center gap-1 h-9 px-1 rounded-full bg-white/[0.04] border border-white/10">
              {RATING_OPTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  className={`h-7 px-3 rounded-full text-xs font-semibold transition-colors ${
                    minRating === r
                      ? "bg-amber-500 text-black"
                      : "text-gray-300 hover:bg-white/[0.08]"
                  }`}
                >
                  {r === 0 ? "Any rating" : `★ ${r}+`}
                </button>
              ))}
            </div>

            {/* Year range */}
            <div className="flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/[0.04] border border-white/10">
              <input
                type="number"
                value={yearFromInput}
                onChange={(e) => setYearFromInput(e.target.value)}
                placeholder="From"
                className="w-16 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
              />
              <span className="text-gray-600 text-xs">–</span>
              <input
                type="number"
                value={yearToInput}
                onChange={(e) => setYearToInput(e.target.value)}
                placeholder="To"
                className="w-16 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
              />
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="h-9 px-3 rounded-full text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Genre chips */}
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => (
              <button
                key={g.id}
                onClick={() => toggleGenre(g.id)}
                className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors ${
                  selectedGenres.includes(g.id)
                    ? "bg-violet-600 text-white"
                    : "bg-white/[0.04] border border-white/10 text-gray-400 hover:bg-white/[0.08]"
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
        </div>

        {/* ── Mobile: filter bottom sheet ───────────────────────── */}
        {showMobileFilters && (
          <div className="md:hidden fixed inset-0 z-50 flex items-end">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowMobileFilters(false)}
            />
            <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl overflow-hidden flex flex-col max-h-[85vh]">
              <div className="flex items-center justify-between p-4 border-b border-white/[0.06] flex-shrink-0">
                <h2 className="text-sm font-semibold">Filters & sort</h2>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="w-7 h-7 rounded-full bg-white/[0.08] flex items-center justify-center text-gray-300"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              <div className="overflow-y-auto overscroll-contain flex-1 p-4 space-y-6">
                {/* Sort */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 mb-2">
                    Sort by
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setSortBy(opt.value)}
                        className={`h-8 px-3 rounded-full text-xs font-medium transition-colors ${
                          sortBy === opt.value
                            ? "bg-violet-600 text-white"
                            : "bg-white/[0.04] border border-white/10 text-gray-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Studio / Network */}

                <div>
                  <p className="text-xs font-semibold text-gray-400 mb-2">
                    {providerLabel}
                  </p>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setProviderDropdownOpen((o) => !o)}
                      className="w-full h-10 px-3 rounded-lg text-sm bg-white/[0.04] border border-white/10 text-white flex items-center justify-between focus:outline-none focus:border-violet-500/50"
                    >
                      <span>
                        {selectedProviderId
                          ? providerOptions.find(
                              (o) => String(o.id) === selectedProviderId,
                            )?.name
                          : `Any ${providerLabel.toLowerCase()}`}
                      </span>
                      <svg
                        className="w-3 h-3 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    {providerDropdownOpen && (
                      <div className="absolute z-10 mt-1 w-full max-h-56 overflow-y-auto rounded-lg bg-gray-900 border border-white/10 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProviderId("");
                            setProviderDropdownOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/10"
                        >
                          Any {providerLabel.toLowerCase()}
                        </button>
                        {providerOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedProviderId(String(opt.id));
                              setProviderDropdownOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10"
                          >
                            {opt.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 mb-2">
                    Minimum rating
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {RATING_OPTIONS.map((r) => (
                      <button
                        key={r}
                        onClick={() => setMinRating(r)}
                        className={`h-8 px-3 rounded-full text-xs font-semibold transition-colors ${
                          minRating === r
                            ? "bg-amber-500 text-black"
                            : "bg-white/[0.04] border border-white/10 text-gray-300"
                        }`}
                      >
                        {r === 0 ? "Any" : `★ ${r}+`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Year range */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 mb-2">
                    Release year
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={yearFromInput}
                      onChange={(e) => setYearFromInput(e.target.value)}
                      placeholder="From"
                      className="flex-1 h-10 px-3 rounded-lg text-sm bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
                    />
                    <span className="text-gray-600">–</span>
                    <input
                      type="number"
                      value={yearToInput}
                      onChange={(e) => setYearToInput(e.target.value)}
                      placeholder="To"
                      className="flex-1 h-10 px-3 rounded-lg text-sm bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
                    />
                  </div>
                </div>

                {/* Genres */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 mb-2">
                    Genres
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {genres.map((g) => (
                      <button
                        key={g.id}
                        onClick={() => toggleGenre(g.id)}
                        className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors ${
                          selectedGenres.includes(g.id)
                            ? "bg-violet-600 text-white"
                            : "bg-white/[0.04] border border-white/10 text-gray-400"
                        }`}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 p-4 border-t border-white/[0.06] flex-shrink-0">
                <button
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                  className="h-10 px-4 rounded-full text-sm font-semibold text-gray-300 bg-white/[0.06] disabled:opacity-40"
                >
                  Clear all
                </button>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="flex-1 h-10 rounded-full text-sm font-semibold bg-violet-600 text-white hover:bg-violet-500 transition-colors"
                >
                  Show results
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Results ────────────────────────────────────────────── */}
        {error && current.items.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center">
            <div className="text-6xl mb-4">🎬</div>
            <p className="text-xl text-gray-300">{error}</p>
          </div>
        ) : !isLoading && current.items.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-xl text-gray-300 mb-2">
              {isSearching
                ? "No upcoming titles found"
                : "No upcoming titles match these filters"}
            </p>
            <p className="text-sm text-gray-500 mb-6">
              {isSearching
                ? "Try a different title or spelling."
                : "Try widening your genre, year, or rating filters."}
            </p>
            {!isSearching && hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <MovieGrid
              movies={gridMovies}
              isLoading={isLoading}
              title={title}
              subtitle={subtitle}
            />

            {/* Infinite scroll sentinel + trailing loader */}
            {!isLoading && current.hasMore && current.items.length > 0 && (
              <div ref={sentinelRef} className="flex justify-center py-10">
                {isLoadingMore && (
                  <div className="w-6 h-6 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
                )}
              </div>
            )}

            {!isLoading && !current.hasMore && current.items.length > 0 && (
              <p className="text-center text-xs text-gray-600 py-10">
                You&apos;ve reached the end of the list.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

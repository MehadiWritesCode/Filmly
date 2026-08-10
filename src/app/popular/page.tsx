"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Header from "@/components/common/Header";
import MovieGrid from "@/components/movie/MovieGrid";
import { Movie } from "@/types/movie";
import { tmdbAPI } from "@/lib/api/tmdb";
import { debounce } from "@/lib/utils";
import { Genre } from "@/types/movie";

type SortValue =
  | "popularity.desc"
  | "vote_average.desc"
  | "release_date.desc"
  | "release_date.asc"
  | "original_title.asc";

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "popularity.desc", label: "Most Popular" },
  { value: "vote_average.desc", label: "Top Rated" },
  { value: "release_date.desc", label: "Newest" },
  { value: "release_date.asc", label: "Oldest" },
  { value: "original_title.asc", label: "Title A–Z" },
];

const SORT_SUBTITLES: Record<SortValue, string> = {
  "popularity.desc": "Trending movies everyone is watching",
  "vote_average.desc": "The highest-rated movies right now",
  "release_date.desc": "Freshly released movies",
  "release_date.asc": "Starting from the earliest releases",
  "original_title.asc": "Every movie, alphabetically",
};

const RATING_OPTIONS = [0, 6, 7, 8, 9];

export default function PopularPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Genres for the filter chips ────────────────────────────
  const [genres, setGenres] = useState<Genre[]>([]);

  useEffect(() => {
    tmdbAPI.getGenres().then((res) => {
      if (res.success && res.data) setGenres(res.data);
    });
  }, []);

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

  // ── Filters & sort (disabled while actively searching, since TMDB's
  // search endpoint doesn't support genre/rating/sort filtering) ───────
  const [sortBy, setSortBy] = useState<SortValue>("popularity.desc");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [yearFromInput, setYearFromInput] = useState("");
  const [yearToInput, setYearToInput] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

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
    sortBy !== "popularity.desc";

  const activeFilterCount =
    selectedGenres.length +
    (minRating > 0 ? 1 : 0) +
    (yearFrom !== "" || yearTo !== "" ? 1 : 0) +
    (sortBy !== "popularity.desc" ? 1 : 0);

  const clearFilters = () => {
    setSortBy("popularity.desc");
    setSelectedGenres([]);
    setMinRating(0);
    setYearFromInput("");
    setYearToInput("");
    setYearFrom("");
    setYearTo("");
  };

  // ── Fetching ──────────────────────────────────────────────
  const fetchPage = useCallback(
    async (pageNum: number, replace: boolean) => {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      const trimmedQuery = searchQuery.trim();
      const res = trimmedQuery
        ? await tmdbAPI.searchMovies({ query: trimmedQuery, page: pageNum })
        : await tmdbAPI.discoverMovies({
            page: pageNum,
            sort_by: sortBy,
            with_genres: selectedGenres.length
              ? selectedGenres.join(",")
              : undefined,
            "primary_release_date.gte": yearFrom
              ? `${yearFrom}-01-01`
              : undefined,
            "primary_release_date.lte": yearTo ? `${yearTo}-12-31` : undefined,
            "vote_average.gte": minRating > 0 ? minRating : undefined,
          });

      if (res.success && res.data) {
        setMovies((prev) => (replace ? res.data! : [...prev, ...res.data!]));
        setHasMore(res.data.length > 0);
        setPage(pageNum);
        setError(null);
      } else {
        setError(res.error || "Could not load movies");
        if (replace) setMovies([]);
        setHasMore(false);
      }
      setIsLoading(false);
      setIsLoadingMore(false);
    },
    [searchQuery, sortBy, selectedGenres, minRating, yearFrom, yearTo],
  );

  // Refetch from page 1 whenever search, filters, or sort change.
  useEffect(() => {
    setMovies([]);
    setHasMore(true);
    fetchPage(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, sortBy, selectedGenres, minRating, yearFrom, yearTo]);

  // ── Infinite scroll ───────────────────────────────────────
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore || isLoading || isLoadingMore) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPage(page + 1, false);
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoading, isLoadingMore, page, fetchPage]);

  const title = isSearching
    ? "Search results"
    : SORT_OPTIONS.find((s) => s.value === sortBy)?.label || "Popular Now";
  const subtitle = isSearching
    ? `Showing matches for "${searchQuery.trim()}"`
    : SORT_SUBTITLES[sortBy];

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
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
              placeholder="Search movies..."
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
        {error && movies.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center">
            <div className="text-6xl mb-4">🎬</div>
            <p className="text-xl text-gray-300">{error}</p>
          </div>
        ) : !isLoading && movies.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-xl text-gray-300 mb-2">
              {isSearching
                ? "No movies found"
                : "No movies match these filters"}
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
              movies={movies}
              isLoading={isLoading}
              title={title}
              subtitle={subtitle}
            />

            {/* Infinite scroll sentinel + trailing loader */}
            {!isLoading && hasMore && movies.length > 0 && (
              <div ref={sentinelRef} className="flex justify-center py-10">
                {isLoadingMore && (
                  <div className="w-6 h-6 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
                )}
              </div>
            )}

            {!isLoading && !hasMore && movies.length > 0 && (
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

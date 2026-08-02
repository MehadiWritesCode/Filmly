"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  FormEvent,
  KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Movie } from "@/types/movie";
import { tmdbAPI } from "@/lib/api/tmdb";
import { debounce } from "@/lib/utils";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";

interface SearchBarProps {
  onSearch?: (query: string) => void;
  placeholder?: string;
  defaultValue?: string;
}

const RECENT_SEARCHES_KEY = "movieflix_recent_searches";
const MAX_RECENT_SEARCHES = 5;

export default function SearchBar({
  onSearch,
  placeholder = "Search for movies, actors, genres...",
  defaultValue = "",
}: SearchBarProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<Movie[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) setRecentSearches(JSON.parse(stored));
    } catch {
      // Ignore malformed localStorage data
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const updated = [
        trimmed,
        ...prev.filter((s) => s.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, MAX_RECENT_SEARCHES);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const removeRecentSearch = (term: string) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((s) => s !== term);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    const res = await tmdbAPI.searchMovies({ query: searchQuery, page: 1 });
    if (res.success && res.data) {
      setSuggestions(res.data.slice(0, 6));
    } else {
      setSuggestions([]);
      setError(res.error || "Something went wrong");
    }
    setIsLoading(false);
  }, []);

  const debouncedFetch = useRef(debounce(fetchSuggestions, 400)).current;

  useEffect(() => {
    if (query.trim()) {
      setIsLoading(true);
      debouncedFetch(query);
    } else {
      setSuggestions([]);
      setIsLoading(false);
    }
    setActiveIndex(-1);
  }, [query, debouncedFetch]);

  const goToSearchPage = (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    setIsOpen(false);
    inputRef.current?.blur();
    if (onSearch) {
      onSearch(trimmed);
    } else {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const goToMovie = (movie: Movie) => {
    saveRecentSearch(movie.title);
    setIsOpen(false);
    setQuery("");
    inputRef.current?.blur();
    router.push(`/movies/${movie.id}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    goToSearchPage(query);
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const showRecent = isOpen && !query.trim() && recentSearches.length > 0;
  const showSuggestions = isOpen && query.trim().length > 0;
  const listLength = showRecent ? recentSearches.length : suggestions.length;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(listLength, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? listLength - 1 : prev - 1));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0) {
        e.preventDefault();
        if (showRecent) {
          goToSearchPage(recentSearches[activeIndex]);
        } else if (showSuggestions) {
          goToMovie(suggestions[activeIndex]);
        }
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div
          className={`flex items-center h-14 rounded-full transition-all duration-200 ${
            isFocused ? "ring-2 ring-violet-500" : "ring-1 ring-white/10"
          }`}
          style={{
            background: "rgba(255, 255, 255, 0.07)",
            backdropFilter: "blur(20px) saturate(180%)",
            WebkitBackdropFilter: "blur(20px) saturate(180%)",
            boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
          }}
        >
          <div className="pl-5 pr-3 flex items-center flex-shrink-0">
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
            ) : (
              <svg
                className={`w-4 h-4 transition-colors duration-200 ${isFocused ? "text-violet-400" : "text-gray-500"}`}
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
            )}
          </div>

          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-autocomplete="list"
            aria-controls="search-suggestions-list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              setIsFocused(true);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 min-w-0 bg-transparent text-sm md:text-base text-white placeholder-gray-500 focus:outline-none"
            autoComplete="off"
          />

          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="my-auto mr-1 w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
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

          <button
            type="submit"
            aria-label="Search"
            className="flex-shrink-0 my-2 mr-2 w-10 h-10 rounded-full
                       flex items-center justify-center
                       bg-gradient-to-br from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500
                       shadow-[0_2px_10px_rgba(139,92,246,0.5)]
                       transition-transform duration-200 active:scale-90"
          >
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </button>
        </div>
      </form>

      {(showRecent || showSuggestions) && (
        <div
          id="search-suggestions-list"
          className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-50 shadow-2xl"
          style={{
            background: "rgba(15, 15, 30, 0.97)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          {showRecent && (
            <div className="py-2">
              <div className="px-4 py-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Recent Searches
                </span>
              </div>
              {recentSearches.map((term, i) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => goToSearchPage(term)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                    activeIndex === i ? "bg-white/10" : "hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-3 text-gray-200 text-sm">
                    <svg
                      className="w-4 h-4 text-gray-500 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {term}
                  </span>
                  <span
                    role="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRecentSearch(term);
                    }}
                    className="text-gray-500 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
                    aria-label={`Remove ${term} from recent searches`}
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
                  </span>
                </button>
              ))}
            </div>
          )}

          {showSuggestions && (
            <div className="py-2">
              {isLoading && suggestions.length === 0 ? (
                <div className="px-4 py-8 flex flex-col items-center gap-2 text-gray-400 text-sm">
                  <div className="w-6 h-6 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
                  Searching...
                </div>
              ) : error ? (
                <div className="px-4 py-8 text-center text-sm text-red-400">
                  {error}
                </div>
              ) : suggestions.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-gray-400">
                  No movies found for &ldquo;{query}&rdquo;
                </div>
              ) : (
                <>
                  {suggestions.map((movie, i) => (
                    <button
                      key={movie.id}
                      type="button"
                      onClick={() => goToMovie(movie)}
                      onMouseEnter={() => setActiveIndex(i)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                        activeIndex === i ? "bg-white/10" : "hover:bg-white/5"
                      }`}
                    >
                      <div className="relative w-10 h-14 flex-shrink-0 rounded-md overflow-hidden bg-gray-800">
                        {movie.poster_path ? (
                          <Image
                            src={`${IMAGE_BASE_URL}/${POSTER_SIZES.small}${movie.poster_path}`}
                            alt={movie.title}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg">
                            🎬
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-white truncate">
                          {movie.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                          <span>
                            {movie.release_date
                              ? new Date(movie.release_date).getFullYear()
                              : "N/A"}
                          </span>
                          {movie.vote_average > 0 && (
                            <span className="flex items-center gap-0.5 text-amber-400">
                              ★ {movie.vote_average.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => goToSearchPage(query)}
                    className="w-full px-4 py-3 text-center text-sm font-semibold text-violet-400 hover:text-violet-300 hover:bg-white/5 transition-colors border-t border-white/10 mt-1"
                  >
                    View all results for &ldquo;{query}&rdquo;
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

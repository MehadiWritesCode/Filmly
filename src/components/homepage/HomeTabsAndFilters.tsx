"use client";
// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { RefObject } from "react";
import { SortOption, SORT_OPTIONS } from "../../hooks/useHomeData";

interface Genre {
  id: number;
  name: string;
}

interface HomeTabsAndFiltersProps {
  activeTab: "movies" | "tv";
  setActiveTab: (tab: "movies" | "tv") => void;

  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  sortMenuOpen: boolean;
  setSortMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  sortMenuRef: RefObject<HTMLDivElement | null>;

  selectedGenres: number[];
  toggleGenre: (genreId: number) => void;
  clearFilters: () => void;
  currentGenres: Genre[];

  displayedCount: number;
  sectionPad: string;
}

export default function HomeTabsAndFilters({
  activeTab,
  setActiveTab,
  sortBy,
  setSortBy,
  sortMenuOpen,
  setSortMenuOpen,
  sortMenuRef,
  selectedGenres,
  toggleGenre,
  clearFilters,
  currentGenres,
  displayedCount,
  sectionPad,
}: HomeTabsAndFiltersProps) {
  return (
    <>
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
              color: activeTab === "tv" ? "#fff" : "rgba(209, 213, 219, 0.75)",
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
              {selectedGenres.length > 0 && `${selectedGenres.length} genre(s)`}
              {selectedGenres.length > 0 && " | "}
              {displayedCount} loaded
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
    </>
  );
}

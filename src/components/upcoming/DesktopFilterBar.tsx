"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { RATING_OPTIONS, SORT_OPTIONS } from "@/constants/upcoming";
import { SortValue } from "@/types/upcoming";
import { FilterBarProps } from "./filterTypes";

type Props = FilterBarProps & {
  isSearching: boolean;
};

export default function DesktopFilterBar({
  filters,
  genres,
  providerOptions,
  providerLabel,
  isSearching,
}: Props) {
  const {
    sortBy,
    setSortBy,
    selectedProviderId,
    setSelectedProviderId,
    minRating,
    setMinRating,
    yearFromInput,
    setYearFromInput,
    yearToInput,
    setYearToInput,
    hasActiveFilters,
    clearFilters,
    selectedGenres,
    toggleGenre,
  } = filters;

  return (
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
              <option key={opt.value} value={opt.value} className="bg-gray-900">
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
  );
}

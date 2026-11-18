"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useState } from "react";
import { RATING_OPTIONS, SORT_OPTIONS } from "@/constants/upcoming";
import { FilterBarProps } from "./filterTypes";

type Props = FilterBarProps & {
  onClose: () => void;
};

export default function MobileFilterSheet({
  filters,
  genres,
  providerOptions,
  providerLabel,
  onClose,
}: Props) {
  const [providerDropdownOpen, setProviderDropdownOpen] = useState(false);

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
    <div className="md:hidden fixed inset-0 z-50 flex items-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between p-4 border-b border-white/[0.06] flex-shrink-0">
          <h2 className="text-sm font-semibold">Filters & sort</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/[0.08] flex items-center justify-center text-gray-300"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain flex-1 p-4 space-y-6">
          {/* Sort */}
          <div>
            <p className="text-xs font-semibold text-gray-400 mb-2">Sort by</p>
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
            <p className="text-xs font-semibold text-gray-400 mb-2">Genres</p>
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
            onClick={onClose}
            className="flex-1 h-10 rounded-full text-sm font-semibold bg-violet-600 text-white hover:bg-violet-500 transition-colors"
          >
            Show results
          </button>
        </div>
      </div>
    </div>
  );
}

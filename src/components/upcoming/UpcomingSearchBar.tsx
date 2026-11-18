"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { MediaTab } from "@/types/upcoming";

type Props = {
  activeTab: MediaTab;
  searchInput: string;
  onChangeInput: (value: string) => void;
  onClear: () => void;
};

export default function UpcomingSearchBar({
  activeTab,
  searchInput,
  onChangeInput,
  onClear,
}: Props) {
  return (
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
          onChange={(e) => onChangeInput(e.target.value)}
          placeholder={
            activeTab === "movie"
              ? "Search upcoming movies..."
              : "Search upcoming TV shows..."
          }
          className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none pr-4"
        />
        {searchInput && (
          <button
            onClick={onClear}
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
  );
}

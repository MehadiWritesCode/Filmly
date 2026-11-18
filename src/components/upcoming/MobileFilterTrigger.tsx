"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

type Props = {
  isSearching: boolean;
  activeFilterCount: number;
  onOpen: () => void;
};

export default function MobileFilterTrigger({
  isSearching,
  activeFilterCount,
  onOpen,
}: Props) {
  return (
    <div className="md:hidden mb-6">
      <button
        onClick={onOpen}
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
  );
}

"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { RefObject } from "react";
import MovieGrid from "@/components/movie/MovieGrid";
import { Movie } from "@/types/movie";
import { GridItem } from "@/types/upcoming";

type Props = {
  items: GridItem[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  isSearching: boolean;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  title: string;
  subtitle: string;
  sentinelRef: RefObject<HTMLDivElement | null>;
};

export default function UpcomingResults({
  items,
  isLoading,
  isLoadingMore,
  hasMore,
  error,
  isSearching,
  hasActiveFilters,
  onClearFilters,
  title,
  subtitle,
  sentinelRef,
}: Props) {
  if (error && items.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center text-center">
        <div className="text-6xl mb-4">🎬</div>
        <p className="text-xl text-gray-300">{error}</p>
      </div>
    );
  }

  if (!isLoading && items.length === 0) {
    return (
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
            onClick={onClearFilters}
            className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>
    );
  }

  // MovieGrid expects Movie[]; GridItem carries everything it reads
  // (id, title, poster_path, release_date, vote_average) so this cast
  // is safe for both movies and TV shows.
  const gridMovies = items as unknown as Movie[];

  return (
    <>
      <MovieGrid
        movies={gridMovies}
        isLoading={isLoading}
        title={title}
        subtitle={subtitle}
      />

      {/* Infinite scroll sentinel + trailing loader */}
      {!isLoading && hasMore && items.length > 0 && (
        <div ref={sentinelRef} className="flex justify-center py-10">
          {isLoadingMore && (
            <div className="w-6 h-6 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
          )}
        </div>
      )}

      {!isLoading && !hasMore && items.length > 0 && (
        <p className="text-center text-xs text-gray-600 py-10">
          You&apos;ve reached the end of the list.
        </p>
      )}
    </>
  );
}

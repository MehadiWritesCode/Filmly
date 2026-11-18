"use client";
// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { RefObject } from "react";
import MovieGrid from "@/components/movie/MovieGrid";
import TVGrid from "@/components/tv/TVGrid";
import { Movie } from "../../types/movie";
import { TVShow } from "../../types/tv";
import { SortOption } from "../../hooks/useHomeData";

interface HomeContentProps {
  activeTab: "movies" | "tv";
  displayedMovies: Movie[];
  displayedTVShows: TVShow[];
  selectedGenres: number[];
  sortBy: SortOption;
  hasMoreMovies: boolean;
  hasMoreTV: boolean;
  isLoadingMore: boolean;
  observerTarget: RefObject<HTMLDivElement | null>;
  sectionPad: string;
}

function InfiniteScrollLoader({
  observerTarget,
  isLoadingMore,
}: {
  observerTarget: RefObject<HTMLDivElement | null>;
  isLoadingMore: boolean;
}) {
  return (
    <div ref={observerTarget} className="flex justify-center items-center py-8">
      {isLoadingMore && (
        <div className="flex items-center gap-2 text-gray-400">
          <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" />
          <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-100" />
          <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-200" />
        </div>
      )}
    </div>
  );
}

export default function HomeContent({
  activeTab,
  displayedMovies,
  displayedTVShows,
  selectedGenres,
  sortBy,
  hasMoreMovies,
  hasMoreTV,
  isLoadingMore,
  observerTarget,
  sectionPad,
}: HomeContentProps) {
  if (activeTab === "movies") {
    return (
      <section className={sectionPad}>
        <MovieGrid
          movies={displayedMovies}
          isLoading={false}
          title={selectedGenres.length > 0 ? "Filtered Movies" : "All Movies"}
          subtitle={`Sorted by ${sortBy}`}
        />
        {hasMoreMovies && (
          <InfiniteScrollLoader
            observerTarget={observerTarget}
            isLoadingMore={isLoadingMore}
          />
        )}
      </section>
    );
  }

  return (
    <section className={sectionPad}>
      <TVGrid
        shows={displayedTVShows}
        isLoading={false}
        title={selectedGenres.length > 0 ? "Filtered TV Shows" : "All TV Shows"}
        subtitle={`Sorted by ${sortBy}`}
      />
      {hasMoreTV && (
        <InfiniteScrollLoader
          observerTarget={observerTarget}
          isLoadingMore={isLoadingMore}
        />
      )}
    </section>
  );
}

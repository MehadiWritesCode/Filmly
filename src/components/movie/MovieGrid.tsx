"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import MovieCard from "./MovieCard";
import { Movie } from "../../types/movie";

interface MovieGridProps {
  movies: Movie[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
  loadingCount?: number;
  emptyMessage?: string;
  columns?: "auto" | "custom";
  customColumnCount?: number;
  className?: string;
}

export default function MovieGrid({
  movies,
  isLoading = false,
  title,
  subtitle,
  loadingCount = 20,
  emptyMessage = "No movies found",
  columns = "auto",
  customColumnCount = 5,
  className = "",
}: MovieGridProps) {
  const gridColsClass =
    columns === "auto"
      ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      : `grid-cols-${customColumnCount}`;

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Header — was .section-title / .section-subtitle */}
      {title && (
        <div>
          <h2 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            {title}
          </h2>
          {subtitle && <p className="text-gray-300 text-lg mb-8">{subtitle}</p>}
        </div>
      )}

      {/* Loading State — was .skeleton */}
      {isLoading && movies.length === 0 ? (
        <div className={`grid ${gridColsClass} gap-3 sm:gap-4 md:gap-6`}>
          {Array.from({ length: loadingCount }).map((_, i) => (
            <div
              key={i}
              className="h-[400px] rounded-2xl bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] animate-pulse"
              style={{ animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>
      ) : movies.length > 0 ? (
        // Movies Grid — dropped .animate-fade-in / .animate-slide-up (custom keyframes no longer defined)
        <div className={`grid ${gridColsClass} gap-3 sm:gap-4 md:gap-6`}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        // Empty State
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="text-6xl mb-4">🎬</div>
          <p className="text-xl text-gray-400">{emptyMessage}</p>
        </div>
      )}

      {/* Load More Indicator */}
      {isLoading && movies.length > 0 && (
        <div className="flex justify-center items-center py-8">
          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" />
            <div
              className="w-2 h-2 rounded-full bg-violet-500 animate-bounce"
              style={{ animationDelay: "100ms" }}
            />
            <div
              className="w-2 h-2 rounded-full bg-violet-500 animate-bounce"
              style={{ animationDelay: "200ms" }}
            />
            <span className="ml-2">Loading more movies...</span>
          </div>
        </div>
      )}
    </div>
  );
}

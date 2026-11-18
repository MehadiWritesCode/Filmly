"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import TVCard from "./TVCards";
import { TVShow } from "../../types/tv";

interface TVGridProps {
  shows: TVShow[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
  loadingCount?: number;
  emptyMessage?: string;
  className?: string;
}

export default function TVGrid({
  shows,
  isLoading = false,
  title,
  subtitle,
  loadingCount = 20,
  emptyMessage = "No TV shows found",
  className = "",
}: TVGridProps) {
  const gridColsClass =
    "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

  return (
    <div className={`space-y-8 ${className}`}>
      {title && (
        <div>
          <h2 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            {title}
          </h2>
          {subtitle && <p className="text-gray-300 text-lg mb-8">{subtitle}</p>}
        </div>
      )}

      {isLoading && shows.length === 0 ? (
        <div className={`grid ${gridColsClass} gap-3 sm:gap-4 md:gap-6`}>
          {Array.from({ length: loadingCount }).map((_, i) => (
            <div
              key={i}
              className="h-[400px] rounded-2xl bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] animate-pulse"
              style={{ animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>
      ) : shows.length > 0 ? (
        <div className={`grid ${gridColsClass} gap-3 sm:gap-4 md:gap-6`}>
          {shows.map((show) => (
            <TVCard key={show.id} show={show} />
          ))}
        </div>
      ) : (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="text-6xl mb-4">📺</div>
          <p className="text-xl text-gray-400">{emptyMessage}</p>
        </div>
      )}

      {isLoading && shows.length > 0 && (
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
            <span className="ml-2">Loading more shows...</span>
          </div>
        </div>
      )}
    </div>
  );
}

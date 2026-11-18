"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Link from "next/link";
import Image from "next/image";
import AddToListButton from "@/components/library/AddToListButton";
import { TVShow } from "@/types/tv";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";
import { SearchResult, ratingKey } from "@/hooks/useMyListData";
import RatingBadge from "./RatingBadge";

interface ListSearchSectionProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchResults: SearchResult[];
  isSearching: boolean;
  searchError: string | null;
  ratings: Record<string, number>;
  openRatingKey: string | null;
  setOpenRatingKey: (
    key: string | null | ((prev: string | null) => string | null),
  ) => void;
  handleSetRating: (
    mediaType: "movie" | "tv",
    mediaId: number,
    value: number,
  ) => void;
  handleItemAdded: () => void;
}

export default function ListSearchSection({
  searchQuery,
  setSearchQuery,
  searchResults,
  isSearching,
  searchError,
  ratings,
  openRatingKey,
  setOpenRatingKey,
  handleSetRating,
  handleItemAdded,
}: ListSearchSectionProps) {
  const showingSearch = searchQuery.trim().length > 0;

  return (
    <>
      {/* Search bar */}
      <div className="mb-10">
        <div
          className="flex items-center h-12 rounded-full max-w-xl"
          style={{
            background: "rgba(255, 255, 255, 0.07)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <div className="pl-4 pr-2 flex items-center flex-shrink-0">
            {isSearching ? (
              <div className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
            ) : (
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
            )}
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search movies or TV shows to add..."
            className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none pr-4"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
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

      {/* Search results */}
      {showingSearch && (
        <section className="mb-16">
          <h2 className="text-lg font-semibold mb-4 text-gray-300">
            Search results for &ldquo;{searchQuery}&rdquo;
          </h2>

          {isSearching && searchResults.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[280px] rounded-2xl bg-white/[0.06] animate-pulse"
                />
              ))}
            </div>
          ) : searchError ? (
            <p className="text-sm text-red-400">{searchError}</p>
          ) : searchResults.length === 0 ? (
            <p className="text-gray-400">No results found.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {searchResults.map((result) => {
                const isMovie = result.type === "movie";
                const title = isMovie
                  ? result.data.title
                  : (result.data as TVShow).name;
                const dateStr = isMovie
                  ? result.data.release_date
                  : (result.data as TVShow).first_air_date;
                const rKey = ratingKey(result.type, result.data.id);

                return (
                  <div
                    key={`${result.type}-${result.data.id}`}
                    className="group relative hover:z-20 focus-within:z-20"
                  >
                    <Link
                      href={`/${isMovie ? "movies" : "tv"}/${result.data.id}`}
                    >
                      <div className="relative rounded-2xl overflow-hidden bg-white/[0.06] border border-white/10 aspect-[2/3]">
                        {result.data.poster_path ? (
                          <Image
                            src={`${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${result.data.poster_path}`}
                            alt={title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 50vw, 20vw"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">
                            {isMovie ? "🎬" : "📺"}
                          </div>
                        )}
                        <span
                          className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            isMovie
                              ? "bg-violet-600/70 text-white"
                              : "bg-blue-600/70 text-white"
                          }`}
                        >
                          {isMovie ? "Movie" : "TV"}
                        </span>
                        <RatingBadge
                          value={ratings[rKey]}
                          isOpen={openRatingKey === rKey}
                          onToggle={() =>
                            setOpenRatingKey((prev) =>
                              prev === rKey ? null : rKey,
                            )
                          }
                          onPick={(v) =>
                            handleSetRating(result.type, result.data.id, v)
                          }
                        />
                      </div>
                    </Link>
                    <p className="text-sm font-medium mt-2 truncate">{title}</p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="text-xs text-gray-400">
                        {dateStr ? new Date(dateStr).getFullYear() : "N/A"}
                      </span>
                      <AddToListButtonCompact
                        mediaId={result.data.id}
                        mediaType={result.type}
                        title={title}
                        posterPath={result.data.poster_path}
                        voteAverage={result.data.vote_average}
                        releaseDate={dateStr || null}
                        onChanged={handleItemAdded}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </>
  );
}

function AddToListButtonCompact(props: {
  mediaId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  voteAverage: number;
  releaseDate: string | null;
  onChanged?: () => void;
}) {
  const { onChanged, ...rest } = props;

  return (
    <div
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onChanged?.();
      }}
    >
      <AddToListButton {...rest} compact isMobileCard={true} />
    </div>
  );
}

"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Movie } from "../../types/movie";
import {
  IMAGE_BASE_URL,
  POSTER_SIZES,
  GENRES,
  RATING_RANGES,
  GenreId,
} from "../../lib/constants";

interface MovieCardProps {
  movie: Movie;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const posterUrl = movie.poster_path
    ? `${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${movie.poster_path}`
    : undefined;

  const isUpcoming = movie.release_date
    ? new Date(movie.release_date) > new Date()
    : false;
  const dateLabel = movie.release_date
    ? isUpcoming
      ? new Date(movie.release_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : new Date(movie.release_date).getFullYear()
    : "N/A";
  const rating = movie.vote_average;

  const getRatingStyle = (rating: number) => {
    if (rating >= RATING_RANGES.EXCELLENT.min) {
      return {
        bg: "bg-emerald-600/20",
        border: "border-emerald-500/40",
        text: "text-emerald-300",
      };
    }
    if (rating >= RATING_RANGES.GOOD.min) {
      return {
        bg: "bg-blue-600/20",
        border: "border-blue-500/40",
        text: "text-blue-300",
      };
    }
    if (rating >= RATING_RANGES.AVERAGE.min) {
      return {
        bg: "bg-amber-600/20",
        border: "border-amber-500/40",
        text: "text-amber-300",
      };
    }
    return {
      bg: "bg-red-600/20",
      border: "border-red-500/40",
      text: "text-red-300",
    };
  };

  const ratingStyle = getRatingStyle(rating);

  const getGenreColor = (genreId: number) => {
    const genre = GENRES[genreId as GenreId];
    return genre?.color || "#8B5CF6";
  };

  const primaryGenre = movie.genre_ids?.[0];

  return (
    <Link href={`/movies/${movie.id}`}>
      <div className="group h-full cursor-pointer">
        {/* Main Card — was .card-hover */}
        <div
          className="h-full flex flex-col overflow-hidden rounded-2xl shadow-2xl
                     bg-white/[0.08] backdrop-blur-xl border border-white/[0.12]
                     transition-all duration-500
                     hover:bg-white/[0.12] hover:-translate-y-2
                     hover:shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)]"
        >
          {/* Image Container */}
          <div className="relative w-full aspect-[2/3] overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900">
            {!imageError && posterUrl ? (
              <Image
                src={posterUrl}
                alt={movie.title}
                fill
                className={`object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-75 ${
                  imageLoaded ? "opacity-100" : "opacity-0"
                }`}
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                onLoadingComplete={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
                priority={false}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600/30 to-blue-600/30">
                <span className="text-4xl">🎬</span>
              </div>
            )}

            {/* Skeleton loader */}
            {!imageLoaded && !imageError && (
              <div className="absolute inset-0 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 animate-pulse" />
            )}

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Genre Badge */}
            {primaryGenre && (
              <div
                className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold text-white opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-md border border-white/20"
                style={{
                  backgroundColor: `${getGenreColor(primaryGenre)}20`,
                  borderColor: `${getGenreColor(primaryGenre)}40`,
                  color: getGenreColor(primaryGenre),
                }}
              >
                {GENRES[primaryGenre as GenreId]?.name || "Movie"}
              </div>
            )}

            {/* Rating now shown once, in the compact footer row below */}

            {/* View Details Button — was .glass-lg, now also carries the overview on hover so it doesn't reserve space below */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/40">
              <p className="text-xs text-gray-200 line-clamp-3">
                {movie.overview || "No description available"}
              </p>
              <div className="rounded-xl px-5 py-2 bg-white/[0.12] backdrop-blur-lg border border-white/[0.15]">
                <span className="text-white font-semibold text-sm">
                  View Details
                </span>
              </div>
            </div>
          </div>

          {/* Content — compact, single line of info under the poster */}
          <div className="p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-violet-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all duration-300">
                {movie.title}
              </h3>
              <p className="text-xs text-gray-400">{dateLabel}</p>
            </div>
            <span
              className={`flex-shrink-0 flex items-center gap-1 text-xs font-bold ${ratingStyle.text}`}
            >
              <span className="text-yellow-400">★</span>
              {rating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

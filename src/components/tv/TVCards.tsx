"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { TVShow } from "../../types/tv";
import {
  IMAGE_BASE_URL,
  POSTER_SIZES,
  RATING_RANGES,
} from "../../lib/constants";

interface TVCardProps {
  show: TVShow;
}

export default function TVCard({ show }: TVCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const posterUrl = show.poster_path
    ? `${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${show.poster_path}`
    : undefined;

  const isUpcoming = show.first_air_date
    ? new Date(show.first_air_date) > new Date()
    : false;
  const dateLabel = show.first_air_date
    ? isUpcoming
      ? new Date(show.first_air_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : new Date(show.first_air_date).getFullYear()
    : "N/A";
  const rating = show.vote_average;

  const getRatingStyle = (rating: number) => {
    if (rating >= RATING_RANGES.EXCELLENT.min) {
      return { text: "text-emerald-300" };
    }
    if (rating >= RATING_RANGES.GOOD.min) {
      return { text: "text-blue-300" };
    }
    if (rating >= RATING_RANGES.AVERAGE.min) {
      return { text: "text-amber-300" };
    }
    return { text: "text-red-300" };
  };

  const ratingStyle = getRatingStyle(rating);

  return (
    <Link href={`/tv/${show.id}`}>
      <div className="group h-full cursor-pointer">
        <div
          className="h-full flex flex-col overflow-hidden rounded-2xl shadow-2xl
                     bg-white/[0.08] backdrop-blur-xl border border-white/[0.12]
                     transition-all duration-500
                     hover:bg-white/[0.12] hover:-translate-y-2
                     hover:shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)]"
        >
          <div className="relative w-full aspect-[2/3] overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900">
            {!imageError && posterUrl ? (
              <Image
                src={posterUrl}
                alt={show.name}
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
                <span className="text-4xl">📺</span>
              </div>
            )}

            {!imageLoaded && !imageError && (
              <div className="absolute inset-0 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 animate-pulse" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* TV badge */}
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold text-white opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-md border border-white/20 bg-blue-600/20 border-blue-500/40 text-blue-300">
              TV Series
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/40">
              <p className="text-xs text-gray-200 line-clamp-3">
                {show.overview || "No description available"}
              </p>
              <div className="rounded-xl px-5 py-2 bg-white/[0.12] backdrop-blur-lg border border-white/[0.15]">
                <span className="text-white font-semibold text-sm">
                  View Details
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-violet-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all duration-300">
                {show.name}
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

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { MovieDetail } from "@/types/movie";
import { Video } from "@/types/movie";

type Props = {
  movie: MovieDetail;
  trailer?: Video;
  copied: boolean;
  onGoBack: () => void;
  onShare: () => void;
  onWatchTrailer: () => void;
};

export default function MovieHero({
  movie,
  trailer,
  copied,
  onGoBack,
  onShare,
  onWatchTrailer,
}: Props) {
  return (
    <section className="relative w-full h-[45vh] md:h-[60vh] overflow-hidden">
      {movie.backdrop_path ? (
        <Image
          src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`}
          alt={movie.title}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-violet-900/40 to-black" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />

      <button
        onClick={onGoBack}
        className="absolute top-6 left-4 sm:left-6 lg:left-8 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white bg-black/40 backdrop-blur-md border border-white/10 hover:bg-black/60 transition-colors"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back
      </button>

      {/* Share button */}
      <div className="absolute top-6 right-4 sm:right-6 lg:right-8 flex items-center gap-2">
        <button
          onClick={onShare}
          aria-label="Share"
          className="relative flex items-center justify-center w-10 h-10 rounded-full text-white bg-black/40 backdrop-blur-md border border-white/10 hover:bg-black/60 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.684 13.342a3 3 0 100 2.684m0-2.684a3 3 0 100-2.684m0 2.684l6.632 3.316m0-6.632L8.684 10.658m6.632 3.316a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0-6.632a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
            />
          </svg>
          {copied && (
            <span className="absolute -bottom-8 right-0 text-xs bg-black/80 px-2 py-1 rounded-md whitespace-nowrap">
              Link copied!
            </span>
          )}
        </button>
      </div>

      {/* Trailer play button */}
      {trailer && (
        <button
          onClick={onWatchTrailer}
          aria-label="Watch trailer"
          className="group absolute inset-0 m-auto w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-full bg-white/90 hover:bg-white text-black transition-transform hover:scale-105 shadow-2xl"
        >
          <svg
            className="w-7 h-7 sm:w-8 sm:h-8 ml-1"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}

      {trailer && (
        <button
          onClick={onWatchTrailer}
          className="absolute bottom-6 right-4 sm:right-6 lg:right-8 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-black/40 backdrop-blur-md border border-white/10 hover:bg-black/60 transition-colors"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          Watch Trailer
        </button>
      )}
    </section>
  );
}

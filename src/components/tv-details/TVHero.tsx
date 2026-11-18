// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { TVShowDetail } from "@/types/tv";
import { Video } from "@/types/movie";

type Props = {
  show: TVShowDetail;
  trailer?: Video;
  onGoBack: () => void;
  onWatchTrailer: () => void;
};

export default function TVHero({
  show,
  trailer,
  onGoBack,
  onWatchTrailer,
}: Props) {
  return (
    <section className="relative w-full h-[45vh] md:h-[60vh] overflow-hidden">
      {show.backdrop_path ? (
        <img
          src={`https://image.tmdb.org/t/p/w1280${show.backdrop_path}`}
          alt={show.name}
          className="w-full h-full object-cover"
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
    </section>
  );
}

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import Link from "next/link";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";
import { MovieDetail, CrewMember } from "@/types/movie";
import AddToListButton from "@/components/library/AddToListButton";
import RatingWidget from "@/components/library/RatingWidget";
import { formatCurrency, formatReleaseDate } from "@/lib/api/movieDetail";

type Props = {
  movie: MovieDetail;
  certification?: string;
  director?: CrewMember;
  writers: CrewMember[];
};

export default function MoviePosterInfo({
  movie,
  certification,
  director,
  writers,
}: Props) {
  const runtimeH = Math.floor((movie.runtime || 0) / 60);
  const runtimeM = (movie.runtime || 0) % 60;
  const formattedReleaseDate = formatReleaseDate(movie.release_date);

  return (
    <div className="relative -mt-24 md:-mt-36 flex flex-col md:flex-row gap-6 md:gap-8 pb-16">
      {/* Poster */}
      <div className="flex-shrink-0 w-40 sm:w-52 md:w-64 mx-auto md:mx-0">
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/[0.12] bg-white/[0.05] aspect-[2/3] relative">
          {movie.poster_path ? (
            <Image
              src={`${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${movie.poster_path}`}
              alt={movie.title}
              fill
              className="object-cover"
              sizes="256px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl">
              🎬
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 pt-2 md:pt-32 text-center md:text-left">
        {movie.tagline && (
          <p className="text-violet-400 text-sm font-medium italic mb-2">
            {movie.tagline}
          </p>
        )}
        <h1 className="text-3xl md:text-5xl font-bold mb-3">{movie.title}</h1>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-5 text-sm text-gray-300">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-violet-600/30 to-purple-600/30 border border-violet-500/30 text-white/90 font-semibold">
            ★ {movie.vote_average.toFixed(1)}
          </span>
          <span>{formattedReleaseDate}</span>
          {movie.runtime ? (
            <span>
              {runtimeH}h {runtimeM}m
            </span>
          ) : null}
          {certification && (
            <span className="px-2 py-0.5 rounded-md border border-white/20 text-xs font-semibold">
              {certification}
            </span>
          )}
          {movie.status && <span>{movie.status}</span>}
          {movie.imdb_id && (
            <Link
              href={`https://www.imdb.com/title/${movie.imdb_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 font-bold text-xs hover:bg-yellow-500/30 transition-colors"
            >
              IMDb
            </Link>
          )}
        </div>

        {movie.genres && movie.genres.length > 0 && (
          <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-6">
            {movie.genres.map((g) => (
              <span
                key={g.id}
                className="px-3 py-1 rounded-full text-xs font-medium text-gray-200 bg-white/[0.06] border border-white/10"
              >
                {g.name}
              </span>
            ))}
          </div>
        )}

        <p className="text-gray-300 leading-relaxed max-w-2xl mx-auto md:mx-0 mb-6">
          {movie.overview || "No overview available."}
        </p>

        {/* Add to List + Rating */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-6">
          <AddToListButton
            mediaId={movie.id}
            mediaType="movie"
            title={movie.title}
            posterPath={movie.poster_path}
            voteAverage={movie.vote_average}
            releaseDate={movie.release_date}
          />
        </div>
        <div className="flex justify-center md:justify-start mb-6">
          <RatingWidget mediaId={movie.id} mediaType="movie" />
        </div>

        {/* Director / Writers */}
        {(director || writers.length > 0) && (
          <div className="flex flex-wrap justify-center md:justify-start gap-8 mb-6 text-sm">
            {director && (
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                  Director
                </p>
                <p className="text-white font-semibold">{director.name}</p>
              </div>
            )}
            {writers.length > 0 && (
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                  Writer{writers.length > 1 ? "s" : ""}
                </p>
                <p className="text-white font-semibold">
                  {writers.map((w) => w.name).join(", ")}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Budget / Revenue */}
        {(movie.budget > 0 || movie.revenue > 0) && (
          <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm">
            {movie.budget > 0 && (
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                  Budget
                </p>
                <p className="text-white font-semibold">
                  {formatCurrency(movie.budget)}
                </p>
              </div>
            )}
            {movie.revenue > 0 && (
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                  Revenue
                </p>
                <p className="text-white font-semibold">
                  {formatCurrency(movie.revenue)}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";
import { TVShowDetail } from "@/types/tv";
import AddToListButton from "@/components/library/AddToListButton";
import RatingWidget from "@/components/library/RatingWidget";
import { formatFirstAirDate } from "@/lib/api/tvDetail";

type Props = {
  show: TVShowDetail;
  runtime: number | null;
};

export default function TVPosterInfo({ show, runtime }: Props) {
  const formattedFirstAir = formatFirstAirDate(show.first_air_date);

  return (
    <div className="relative -mt-24 md:-mt-36 flex flex-col md:flex-row gap-6 md:gap-8 pb-16">
      <div className="flex-shrink-0 w-40 sm:w-52 md:w-64 mx-auto md:mx-0">
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/[0.12] bg-white/[0.05] aspect-[2/3] relative">
          {show.poster_path ? (
            <Image
              src={`${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${show.poster_path}`}
              alt={show.name}
              fill
              className="object-cover"
              sizes="256px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl">
              📺
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 pt-2 md:pt-32 text-center md:text-left">
        {show.tagline && (
          <p className="text-violet-400 text-sm font-medium italic mb-2">
            {show.tagline}
          </p>
        )}
        <h1 className="text-3xl md:text-5xl font-bold mb-3">{show.name}</h1>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-5 text-sm text-gray-300">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-violet-600/30 to-purple-600/30 border border-violet-500/30 text-white/90 font-semibold">
            ★ {show.vote_average.toFixed(1)}
          </span>
          <span>{formattedFirstAir}</span>
          {runtime ? <span>{runtime}min / episode</span> : null}
          <span>
            {show.number_of_seasons} season
            {show.number_of_seasons !== 1 ? "s" : ""} ·{" "}
            {show.number_of_episodes} episodes
          </span>
          {show.status && <span>{show.status}</span>}
          {show.in_production && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
              In Production
            </span>
          )}
        </div>

        {show.genres && show.genres.length > 0 && (
          <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-6">
            {show.genres.map((g) => (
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
          {show.overview || "No overview available."}
        </p>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-6">
          <AddToListButton
            mediaId={show.id}
            mediaType="tv"
            title={show.name}
            posterPath={show.poster_path}
            voteAverage={show.vote_average}
            releaseDate={show.first_air_date}
          />
        </div>
        <div className="flex justify-center md:justify-start mb-6">
          <RatingWidget mediaId={show.id} mediaType="tv" />
        </div>

        {(show.created_by?.length > 0 || show.networks?.length > 0) && (
          <div className="flex flex-wrap justify-center md:justify-start gap-8 text-sm">
            {show.created_by && show.created_by.length > 0 && (
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                  Creator{show.created_by.length > 1 ? "s" : ""}
                </p>
                <p className="text-white font-semibold">
                  {show.created_by.map((c) => c.name).join(", ")}
                </p>
              </div>
            )}
            {show.networks && show.networks.length > 0 && (
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                  Network
                </p>
                <p className="text-white font-semibold">
                  {show.networks.map((n) => n.name).join(", ")}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

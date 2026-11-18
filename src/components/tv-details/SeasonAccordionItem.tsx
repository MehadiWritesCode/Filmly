// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";
import { SeasonSummary, Episode } from "@/types/tv";
import EpisodeRow from "./EpisodeRow";

type Props = {
  season: SeasonSummary;
  isExpanded: boolean;
  episodes?: Episode[];
  isLoading: boolean;
  error?: string;
  onToggle: (seasonNumber: number) => void;
};

export default function SeasonAccordionItem({
  season,
  isExpanded,
  episodes,
  isLoading,
  error,
  onToggle,
}: Props) {
  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
      <button
        onClick={() => onToggle(season.season_number)}
        className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/[0.03] transition-colors"
      >
        <div className="relative w-14 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-white/[0.06]">
          {season.poster_path ? (
            <Image
              src={`${IMAGE_BASE_URL}/${POSTER_SIZES.small}${season.poster_path}`}
              alt={season.name}
              fill
              className="object-cover"
              sizes="56px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xl">
              📺
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold">{season.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {season.episode_count} episodes
            {season.air_date
              ? ` · ${new Date(season.air_date).getFullYear()}`
              : ""}
          </p>
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isExpanded && (
        <div className="border-t border-white/10 p-4 space-y-4">
          {season.overview && (
            <p className="text-sm text-gray-400 leading-relaxed">
              {season.overview}
            </p>
          )}

          {isLoading && (
            <div className="flex items-center gap-2 text-gray-400 text-sm py-4">
              <div className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
              Loading episodes...
            </div>
          )}

          {error && <p className="text-sm text-red-400 py-2">{error}</p>}

          {episodes && episodes.length > 0 && (
            <div className="space-y-3">
              {episodes.map((ep) => (
                <EpisodeRow key={ep.id} episode={ep} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

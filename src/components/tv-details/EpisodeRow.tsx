// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL } from "@/lib/constants";
import { Episode } from "@/types/tv";

type Props = {
  episode: Episode;
};

export default function EpisodeRow({ episode: ep }: Props) {
  return (
    <div className="flex gap-4 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors">
      <div className="relative w-32 sm:w-40 aspect-video flex-shrink-0 rounded-lg overflow-hidden bg-white/[0.06]">
        {ep.still_path ? (
          <Image
            src={`${IMAGE_BASE_URL}/w300${ep.still_path}`}
            alt={ep.name}
            fill
            className="object-cover"
            sizes="160px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lg">
            🎬
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold">
            {ep.episode_number}. {ep.name}
          </p>
          {ep.vote_average > 0 && (
            <span className="flex-shrink-0 text-xs font-bold text-amber-300 flex items-center gap-1">
              ★ {ep.vote_average.toFixed(1)}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          {ep.air_date
            ? new Date(ep.air_date).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "Air date unknown"}
          {ep.runtime ? ` · ${ep.runtime}min` : ""}
        </p>
        <p className="text-xs text-gray-400 mt-2 line-clamp-2">
          {ep.overview || "No description available."}
        </p>
      </div>
    </div>
  );
}

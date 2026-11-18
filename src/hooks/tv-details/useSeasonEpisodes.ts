// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useState } from "react";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";
import { Episode } from "@/types/tv";

export function useSeasonEpisodes(tvId: number) {
  const [expandedSeason, setExpandedSeason] = useState<number | null>(null);
  const [seasonEpisodes, setSeasonEpisodes] = useState<
    Record<number, Episode[]>
  >({});
  const [loadingSeason, setLoadingSeason] = useState<number | null>(null);
  const [seasonError, setSeasonError] = useState<Record<number, string>>({});

  const toggleSeason = async (seasonNumber: number) => {
    if (expandedSeason === seasonNumber) {
      setExpandedSeason(null);
      return;
    }
    setExpandedSeason(seasonNumber);

    if (seasonEpisodes[seasonNumber]) return;

    setLoadingSeason(seasonNumber);
    setSeasonError((prev) => {
      const next = { ...prev };
      delete next[seasonNumber];
      return next;
    });

    const res = await tmdbTVAPI.getSeasonDetails(tvId, seasonNumber);
    if (res.success && res.data) {
      setSeasonEpisodes((prev) => ({
        ...prev,
        [seasonNumber]: res.data!.episodes || [],
      }));
    } else {
      setSeasonError((prev) => ({
        ...prev,
        [seasonNumber]: res.error || "Could not load episodes",
      }));
    }
    setLoadingSeason(null);
  };

  return {
    expandedSeason,
    seasonEpisodes,
    loadingSeason,
    seasonError,
    toggleSeason,
  };
}

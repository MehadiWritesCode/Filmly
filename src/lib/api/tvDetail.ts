// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { TVShowDetail } from "@/types/tv";

export function getTrailer(show: TVShowDetail) {
  const videoResults = show.videos?.results || [];
  return (
    videoResults.find(
      (v) => v.site === "YouTube" && v.type === "Trailer" && v.official,
    ) ||
    videoResults.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videoResults.find((v) => v.site === "YouTube")
  );
}

export function getSeasonsToShow(show: TVShowDetail) {
  const regularSeasons = (show.seasons || []).filter(
    (s) => s.season_number > 0,
  );
  return regularSeasons.length > 0 ? regularSeasons : show.seasons || [];
}

export function getRuntime(show: TVShowDetail) {
  return show.episode_run_time && show.episode_run_time.length > 0
    ? show.episode_run_time[0]
    : null;
}

export function formatFirstAirDate(date?: string) {
  return date
    ? new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Air date unknown";
}

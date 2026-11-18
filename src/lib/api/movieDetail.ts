// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { MovieDetail } from "@/types/movie";

export type ReviewExpandedState = Set<string>;

export function getDirector(movie: MovieDetail) {
  const crew = movie.credits?.crew || [];
  return crew.find((c) => c.job === "Director");
}

export function getWriters(movie: MovieDetail) {
  const crew = movie.credits?.crew || [];
  return crew
    .filter((c) => c.department === "Writing")
    .filter((w, i, arr) => arr.findIndex((x) => x.id === w.id) === i)
    .slice(0, 3);
}

export function getTrailer(movie: MovieDetail) {
  const videoResults = movie.videos?.results || [];
  return (
    videoResults.find(
      (v) => v.site === "YouTube" && v.type === "Trailer" && v.official,
    ) ||
    videoResults.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videoResults.find((v) => v.site === "YouTube")
  );
}

export function getCertification(movie: MovieDetail) {
  const releaseDatesResults = movie.release_dates?.results || [];
  return (
    releaseDatesResults
      .find((r) => r.iso_3166_1 === "US")
      ?.release_dates?.find((rd) => rd.certification)?.certification ||
    releaseDatesResults
      .find((r) => r.release_dates?.some((rd) => rd.certification))
      ?.release_dates?.find((rd) => rd.certification)?.certification
  );
}

export function getProviderRegion(movie: MovieDetail) {
  const providerData = movie["watch/providers"]?.results;
  const providerRegion =
    providerData?.BD ||
    providerData?.US ||
    (providerData ? Object.values(providerData)[0] : undefined);
  const hasProviders =
    !!providerRegion &&
    ((providerRegion.flatrate?.length || 0) > 0 ||
      (providerRegion.rent?.length || 0) > 0 ||
      (providerRegion.buy?.length || 0) > 0);
  return { providerRegion, hasProviders };
}

export function getGalleryImages(movie: MovieDetail) {
  return movie.images?.backdrops && movie.images.backdrops.length > 0
    ? movie.images.backdrops.slice(0, 12)
    : movie.backdrop_path
      ? [
          {
            file_path: movie.backdrop_path,
            aspect_ratio: 1.78,
            height: 720,
            width: 1280,
            vote_average: 0,
            vote_count: 0,
            iso_639_1: null,
          },
        ]
      : [];
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    notation: "compact",
  }).format(amount);
}

export function formatReleaseDate(releaseDate?: string) {
  return releaseDate
    ? new Date(releaseDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Release date unknown";
}

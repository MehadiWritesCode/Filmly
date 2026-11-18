"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import TVGrid from "@/components/tv/TVGrid";
import { useTVDetails } from "@/hooks/tv-details/useTVDetails";
import { useSeasonEpisodes } from "@/hooks/tv-details/useSeasonEpisodes";
import { getTrailer, getSeasonsToShow, getRuntime } from "@/lib/api/tvDetail";
import TVDetailsSkeleton from "@/components/tv-details/TVDetailsSkeleton";
import TVDetailsError from "@/components/tv-details/TVDetailsError";
import TVHero from "@/components/tv-details/TVHero";
import TVPosterInfo from "@/components/tv-details/TVPosterInfo";
import SeasonsSection from "@/components/tv-details/SeasonsSection";
import CastSection from "@/components/tv-details/CastSection";
import TrailerModal from "@/components/tv-details/TrailerModal";

export default function TVDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const tvId = Number(params?.id);

  const { show, isLoading, error } = useTVDetails(tvId);
  const {
    expandedSeason,
    seasonEpisodes,
    loadingSeason,
    seasonError,
    toggleSeason,
  } = useSeasonEpisodes(tvId);

  const [showAllCast, setShowAllCast] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  if (isLoading) return <TVDetailsSkeleton />;
  if (error || !show) {
    return <TVDetailsError error={error} onGoBack={() => router.back()} />;
  }

  const fullCast = show.credits?.cast || [];
  const similar = show.similar?.results || [];
  const trailer = getTrailer(show);
  const runtime = getRuntime(show);
  const seasonsToShow = getSeasonsToShow(show);

  return (
    <div className="min-h-screen">
      <Header />

      <TVHero
        show={show}
        trailer={trailer}
        onGoBack={() => router.back()}
        onWatchTrailer={() => setShowTrailer(true)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <TVPosterInfo show={show} runtime={runtime} />

        <SeasonsSection
          seasons={seasonsToShow}
          expandedSeason={expandedSeason}
          seasonEpisodes={seasonEpisodes}
          loadingSeason={loadingSeason}
          seasonError={seasonError}
          onToggleSeason={toggleSeason}
        />

        <CastSection
          cast={fullCast}
          showAll={showAllCast}
          onToggleShowAll={() => setShowAllCast((v) => !v)}
        />

        {similar.length > 0 && (
          <section className="pb-20">
            <TVGrid
              shows={similar}
              title="You Might Also Like"
              subtitle="Similar shows you may enjoy"
            />
          </section>
        )}
      </div>

      {showTrailer && trailer && (
        <TrailerModal trailer={trailer} onClose={() => setShowTrailer(false)} />
      )}
    </div>
  );
}

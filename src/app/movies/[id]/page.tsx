"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import MovieGrid from "@/components/movie/MovieGrid";
import { useMovieDetails } from "@/hooks/movie-details/useMovieDetails";
import { useShareMovie } from "@/hooks/movie-details/useShareMovie";
import { useExpandedReviews } from "@/hooks/movie-details/useExpandedReviews";
import {
  getDirector,
  getWriters,
  getTrailer,
  getCertification,
  getProviderRegion,
  getGalleryImages,
} from "@/lib/api/movieDetail";
import MovieDetailsSkeleton from "@/components/movieDetails/MovieDetailsSkeleton";
import MovieDetailsError from "@/components/movieDetails/MovieDetailsError";
import MovieHero from "@/components/movieDetails/MovieHero";
import MoviePosterInfo from "@/components/movieDetails/MoviePosterInfo";
import WatchProvidersSection from "@/components/movieDetails/WatchProvidersSection";
import CastSection from "@/components/movieDetails/CastSection";
import ProductionSection from "@/components/movieDetails/ProductionSection";
import GallerySection from "@/components/movieDetails/GallerySection";
import KeywordsSection from "@/components/movieDetails/KeywordsSection";
import ReviewsSection from "@/components/movieDetails/ReviewsSection";
import TrailerModal from "@/components/movieDetails/TrailerModal";
import GalleryLightbox from "@/components/movieDetails/GalleryLightbox";

export default function MovieDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const movieId = Number(params?.id);

  const { movie, isLoading, error } = useMovieDetails(movieId);
  const { copied, handleShare } = useShareMovie(movie);
  const { expandedReviews, toggleReviewExpanded } = useExpandedReviews();

  const [showAllCast, setShowAllCast] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (isLoading) return <MovieDetailsSkeleton />;
  if (error || !movie) {
    return <MovieDetailsError error={error} onGoBack={() => router.back()} />;
  }

  const fullCast = movie.credits?.cast || movie.cast || [];
  const similar = movie.similar || [];
  const trailer = getTrailer(movie);
  const director = getDirector(movie);
  const writers = getWriters(movie);
  const certification = getCertification(movie);
  const { providerRegion, hasProviders } = getProviderRegion(movie);
  const galleryImages = getGalleryImages(movie);
  const reviews = movie.reviews?.results || [];
  const keywords = movie.keywords?.keywords || [];

  return (
    <div className="min-h-screen">
      <Header />

      <MovieHero
        movie={movie}
        trailer={trailer}
        copied={copied}
        onGoBack={() => router.back()}
        onShare={handleShare}
        onWatchTrailer={() => setShowTrailer(true)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MoviePosterInfo
          movie={movie}
          certification={certification}
          director={director}
          writers={writers}
        />

        {hasProviders && (
          <WatchProvidersSection providerRegion={providerRegion} />
        )}

        <CastSection
          cast={fullCast}
          showAll={showAllCast}
          onToggleShowAll={() => setShowAllCast((v) => !v)}
        />

        {movie.production_companies && (
          <ProductionSection companies={movie.production_companies} />
        )}

        <GallerySection
          images={galleryImages}
          movieTitle={movie.title}
          onOpenLightbox={setLightboxIndex}
        />

        <KeywordsSection keywords={keywords} />

        <ReviewsSection
          reviews={reviews}
          expandedReviews={expandedReviews}
          onToggleExpanded={toggleReviewExpanded}
        />

        {similar.length > 0 && (
          <section className="pb-20">
            <MovieGrid
              movies={similar}
              title="You Might Also Like"
              subtitle="Similar movies you may enjoy"
            />
          </section>
        )}
      </div>

      {showTrailer && trailer && (
        <TrailerModal trailer={trailer} onClose={() => setShowTrailer(false)} />
      )}

      {lightboxIndex !== null && (
        <GalleryLightbox
          images={galleryImages}
          index={lightboxIndex}
          movieTitle={movie.title}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}
    </div>
  );
}

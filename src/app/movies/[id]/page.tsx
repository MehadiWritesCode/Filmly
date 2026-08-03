"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/components/common/Header";
import MovieGrid from "@/components/movie/MovieGrid";
import { tmdbAPI } from "@/lib/api/tmdb";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";
import Link from "next/link";
import { MovieDetail, ImageInfo } from "@/types/movie";
import AddToListButton from "@/components/library/AddToListButton";
import RatingWidget from "@/components/library/RatingWidget";
export default function MovieDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const movieId = Number(params?.id);

  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAllCast, setShowAllCast] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(
    new Set(),
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!movieId) return;
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);
      const res = await tmdbAPI.getMovieDetails(movieId);
      if (cancelled) return;
      if (res.success && res.data) {
        setMovie(res.data);
      } else {
        setError(res.error || "Could not load this movie");
      }
      setIsLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [movieId]);

  // Load favorite state from localStorage
  useEffect(() => {
    if (!movie) return;
    try {
      const favs: number[] = JSON.parse(
        localStorage.getItem("favorites") || "[]",
      );
      setIsFavorite(favs.includes(movie.id));
    } catch {
      setIsFavorite(false);
    }
  }, [movie]);

  const toggleFavorite = () => {
    if (!movie) return;
    try {
      const favs: number[] = JSON.parse(
        localStorage.getItem("favorites") || "[]",
      );
      const updated = favs.includes(movie.id)
        ? favs.filter((id) => id !== movie.id)
        : [...favs, movie.id];
      localStorage.setItem("favorites", JSON.stringify(updated));
      setIsFavorite(!isFavorite);
    } catch {
      // localStorage unavailable — ignore
    }
  };

  const handleShare = async () => {
    if (!movie) return;
    const shareData = {
      title: movie.title,
      text: movie.tagline || movie.overview,
      url: typeof window !== "undefined" ? window.location.href : "",
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // user cancelled share — fall through to copy
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — ignore
    }
  };

  const toggleReviewExpanded = (id: string) => {
    setExpandedReviews((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="h-[50vh] rounded-2xl bg-white/[0.06] animate-pulse" />
          <div className="mt-8 space-y-3">
            <div className="h-8 w-1/3 rounded-lg bg-white/[0.06] animate-pulse" />
            <div className="h-4 w-2/3 rounded-lg bg-white/[0.06] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center text-center">
          <div className="text-6xl mb-4">🎬</div>
          <p className="text-xl text-gray-300 mb-6">
            {error || "Movie not found"}
          </p>
          <button
            onClick={() => router.back()}
            className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  const formattedReleaseDate = movie.release_date
    ? new Date(movie.release_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Release date unknown";
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
      notation: "compact",
    }).format(amount);
  const runtimeH = Math.floor((movie.runtime || 0) / 60);
  const runtimeM = (movie.runtime || 0) % 60;
  const fullCast = movie.credits?.cast || movie.cast || [];
  const similar = movie.similar || [];

  // Trailer
  const videoResults = movie.videos?.results || [];
  const trailer =
    videoResults.find(
      (v) => v.site === "YouTube" && v.type === "Trailer" && v.official,
    ) ||
    videoResults.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videoResults.find((v) => v.site === "YouTube");

  // Director & writers
  const crew = movie.credits?.crew || [];
  const director = crew.find((c) => c.job === "Director");
  const writers = crew
    .filter((c) => c.department === "Writing")
    .filter((w, i, arr) => arr.findIndex((x) => x.id === w.id) === i)
    .slice(0, 3);

  // Certification
  const releaseDatesResults = movie.release_dates?.results || [];
  const certification =
    releaseDatesResults
      .find((r) => r.iso_3166_1 === "US")
      ?.release_dates?.find((rd) => rd.certification)?.certification ||
    releaseDatesResults
      .find((r) => r.release_dates?.some((rd) => rd.certification))
      ?.release_dates?.find((rd) => rd.certification)?.certification;

  // Watch providers (prefer BD, fall back to US, then any available region)
  const providerData = movie["watch/providers"]?.results;
  const providerRegion =
    providerData?.BD ||
    providerData?.US ||
    (providerData ? Object.values(providerData)[0] : undefined);
  const hasProviders =
    providerRegion &&
    ((providerRegion.flatrate?.length || 0) > 0 ||
      (providerRegion.rent?.length || 0) > 0 ||
      (providerRegion.buy?.length || 0) > 0);

  // Images gallery (backdrops)
  // Images gallery (backdrops)
  const galleryImages: ImageInfo[] =
    movie.images?.backdrops && movie.images.backdrops.length > 0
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

  // Reviews
  const reviews = movie.reviews?.results || [];

  // Keywords
  const keywords = movie.keywords?.keywords || [];

  return (
    <div className="min-h-screen">
      <Header />

      {/* Backdrop hero */}
      <section className="relative w-full h-[45vh] md:h-[60vh] overflow-hidden">
        {movie.backdrop_path ? (
          <Image
            src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`}
            alt={movie.title}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-violet-900/40 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />

        <button
          onClick={() => router.back()}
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

        {/* Share & Favorite buttons */}
        <div className="absolute top-6 right-4 sm:right-6 lg:right-8 flex items-center gap-2">
          <button
            onClick={handleShare}
            aria-label="Share"
            className="relative flex items-center justify-center w-10 h-10 rounded-full text-white bg-black/40 backdrop-blur-md border border-white/10 hover:bg-black/60 transition-colors"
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
                d="M8.684 13.342a3 3 0 100 2.684m0-2.684a3 3 0 100-2.684m0 2.684l6.632 3.316m0-6.632L8.684 10.658m6.632 3.316a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0-6.632a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
              />
            </svg>
            {copied && (
              <span className="absolute -bottom-8 right-0 text-xs bg-black/80 px-2 py-1 rounded-md whitespace-nowrap">
                Link copied!
              </span>
            )}
          </button>
          <button
            onClick={toggleFavorite}
            aria-label="Toggle favorite"
            className={`flex items-center justify-center w-10 h-10 rounded-full backdrop-blur-md border transition-colors ${
              isFavorite
                ? "bg-pink-500/80 border-pink-400 text-white"
                : "bg-black/40 border-white/10 text-white hover:bg-black/60"
            }`}
          >
            <svg
              className="w-4 h-4"
              fill={isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
        </div>

        {/* Trailer play button */}
        {trailer && (
          <button
            onClick={() => setShowTrailer(true)}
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

        {trailer && (
          <button
            onClick={() => setShowTrailer(true)}
            className="absolute bottom-6 right-4 sm:right-6 lg:right-8 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-black/40 backdrop-blur-md border border-white/10 hover:bg-black/60 transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Watch Trailer
          </button>
        )}
      </section>

      {/* Content — poster overlaps the backdrop */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <h1 className="text-3xl md:text-5xl font-bold mb-3">
              {movie.title}
            </h1>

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

        {/* Watch Providers */}
        {hasProviders && (
          <section className="pb-16">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Where to Watch
            </h2>
            <div className="space-y-6">
              {providerRegion?.flatrate &&
                providerRegion.flatrate.length > 0 && (
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                      Stream
                    </p>
                    <div className="flex flex-wrap gap-4">
                      {providerRegion.flatrate.map((p) => (
                        <div
                          key={p.provider_id}
                          className="flex flex-col items-center gap-1.5 w-16"
                        >
                          {p.logo_path ? (
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10">
                              <Image
                                src={`${IMAGE_BASE_URL}/w92${p.logo_path}`}
                                alt={p.provider_name}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-white/[0.06] border border-white/10" />
                          )}
                          <p className="text-[10px] text-gray-400 text-center truncate w-full">
                            {p.provider_name}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              {providerRegion?.rent && providerRegion.rent.length > 0 && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                    Rent
                  </p>
                  <div className="flex flex-wrap gap-4">
                    {providerRegion.rent.map((p) => (
                      <div
                        key={p.provider_id}
                        className="flex flex-col items-center gap-1.5 w-16"
                      >
                        {p.logo_path ? (
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10">
                            <Image
                              src={`${IMAGE_BASE_URL}/w92${p.logo_path}`}
                              alt={p.provider_name}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-white/[0.06] border border-white/10" />
                        )}
                        <p className="text-[10px] text-gray-400 text-center truncate w-full">
                          {p.provider_name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {providerRegion?.buy && providerRegion.buy.length > 0 && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                    Buy
                  </p>
                  <div className="flex flex-wrap gap-4">
                    {providerRegion.buy.map((p) => (
                      <div
                        key={p.provider_id}
                        className="flex flex-col items-center gap-1.5 w-16"
                      >
                        {p.logo_path ? (
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10">
                            <Image
                              src={`${IMAGE_BASE_URL}/w92${p.logo_path}`}
                              alt={p.provider_name}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-white/[0.06] border border-white/10" />
                        )}
                        <p className="text-[10px] text-gray-400 text-center truncate w-full">
                          {p.provider_name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-4">
              Data provided by JustWatch via TMDB.
            </p>
          </section>
        )}

        {/* Cast */}
        {fullCast.length > 0 && (
          <section className="pb-16">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Top Cast
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {(showAllCast ? fullCast : fullCast.slice(0, 12)).map(
                (member) => (
                  <div key={member.id} className="text-center">
                    <div className="relative aspect-square rounded-full overflow-hidden bg-white/[0.06] border border-white/10 mb-2">
                      {member.profile_path ? (
                        <Image
                          src={`${IMAGE_BASE_URL}/${POSTER_SIZES.small}${member.profile_path}`}
                          alt={member.name}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">
                          🎭
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-medium truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {member.character}
                    </p>
                  </div>
                ),
              )}
            </div>

            {fullCast.length > 12 && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={() => setShowAllCast((v) => !v)}
                  className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors"
                >
                  {showAllCast
                    ? "Show less"
                    : `Show all ${fullCast.length} cast`}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Production Companies */}
        {movie.production_companies &&
          movie.production_companies.length > 0 && (
            <section className="pb-16">
              <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Production
              </h2>
              <div className="flex flex-wrap items-center gap-6">
                {movie.production_companies.map((company) => (
                  <div
                    key={company.id}
                    className="flex flex-col items-center gap-2 w-24 text-center"
                  >
                    {company.logo_path ? (
                      <div className="relative w-20 h-12 bg-white/90 rounded-lg p-2">
                        <Image
                          src={`${IMAGE_BASE_URL}/w200${company.logo_path}`}
                          alt={company.name}
                          fill
                          className="object-contain p-1"
                          sizes="80px"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-12 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-lg">
                        🏢
                      </div>
                    )}
                    <p className="text-[11px] text-gray-400 truncate w-full">
                      {company.name}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* Images Gallery */}
        {galleryImages.length > 0 && (
          <section className="pb-16">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Gallery
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {galleryImages.map((img, i) => (
                <button
                  key={img.file_path + i}
                  onClick={() => setLightboxIndex(i)}
                  className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-white/[0.06] hover:opacity-80 transition-opacity"
                >
                  <Image
                    src={`${IMAGE_BASE_URL}/w500${img.file_path}`}
                    alt={`${movie.title} still ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="300px"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Keywords */}
        {keywords.length > 0 && (
          <section className="pb-16">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Keywords
            </h2>
            <div className="flex flex-wrap gap-2">
              {keywords.map((kw) => (
                <span
                  key={kw.id}
                  className="px-3 py-1.5 rounded-full text-xs font-medium text-gray-300 bg-white/[0.05] border border-white/10"
                >
                  #{kw.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Reviews */}
        {reviews.length > 0 && (
          <section className="pb-16">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Reviews
            </h2>
            <div className="space-y-5">
              {reviews.slice(0, 5).map((review) => {
                const isExpanded = expandedReviews.has(review.id);
                const isLong = review.content.length > 320;
                const displayText =
                  isLong && !isExpanded
                    ? review.content.slice(0, 320) + "…"
                    : review.content;
                return (
                  <div
                    key={review.id}
                    className="p-5 rounded-2xl bg-white/[0.04] border border-white/10"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="relative w-9 h-9 rounded-full overflow-hidden bg-violet-600/40 flex items-center justify-center flex-shrink-0">
                        {review.author_details.avatar_path &&
                        !review.author_details.avatar_path.startsWith(
                          "/http",
                        ) ? (
                          <Image
                            src={`${IMAGE_BASE_URL}/w45${review.author_details.avatar_path}`}
                            alt={review.author}
                            fill
                            className="object-cover"
                            sizes="36px"
                          />
                        ) : (
                          <span className="text-sm font-semibold">
                            {review.author.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{review.author}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(review.created_at).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            },
                          )}
                        </p>
                      </div>
                      {typeof review.author_details.rating === "number" && (
                        <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-600/30 to-purple-600/30 border border-violet-500/30 text-xs font-semibold">
                          ★ {review.author_details.rating}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                      {displayText}
                    </p>
                    {isLong && (
                      <button
                        onClick={() => toggleReviewExpanded(review.id)}
                        className="mt-2 text-xs font-semibold text-violet-400 hover:text-violet-300"
                      >
                        {isExpanded ? "Show less" : "Read more"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Similar movies */}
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

      {/* Trailer Modal */}
      {showTrailer && trailer && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setShowTrailer(false)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowTrailer(false)}
              aria-label="Close trailer"
              className="absolute -top-10 right-0 text-white text-sm font-semibold px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              Close ✕
            </button>
            <iframe
              className="w-full h-full rounded-xl"
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
              title={trailer.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Gallery Lightbox */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-5xl aspect-video"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery"
              className="absolute -top-10 right-0 text-white text-sm font-semibold px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              Close ✕
            </button>
            <Image
              src={`${IMAGE_BASE_URL}/w1280${galleryImages[lightboxIndex].file_path}`}
              alt={`${movie.title} gallery image`}
              fill
              className="object-contain rounded-xl"
              sizes="100vw"
            />
            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setLightboxIndex((i) =>
                      i === null
                        ? null
                        : (i - 1 + galleryImages.length) % galleryImages.length,
                    )
                  }
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white"
                >
                  ‹
                </button>
                <button
                  onClick={() =>
                    setLightboxIndex((i) =>
                      i === null ? null : (i + 1) % galleryImages.length,
                    )
                  }
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white"
                >
                  ›
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

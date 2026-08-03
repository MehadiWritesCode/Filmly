"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/components/common/Header";
import TVGrid from "@/components/tv/TVGrid";
import AddToListButton from "@/components/library/AddToListButton";
import RatingWidget from "@/components/library/RatingWidget";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";
import { TVShowDetail, Episode } from "@/types/tv";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";

export default function TVDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const tvId = Number(params?.id);

  const [show, setShow] = useState<TVShowDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAllCast, setShowAllCast] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  // Season accordion state
  const [expandedSeason, setExpandedSeason] = useState<number | null>(null);
  const [seasonEpisodes, setSeasonEpisodes] = useState<
    Record<number, Episode[]>
  >({});
  const [loadingSeason, setLoadingSeason] = useState<number | null>(null);
  const [seasonError, setSeasonError] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!tvId) return;
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);
      const res = await tmdbTVAPI.getTVShowDetails(tvId);
      if (cancelled) return;
      if (res.success && res.data) {
        setShow(res.data);
      } else {
        setError(res.error || "Could not load this TV show");
      }
      setIsLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [tvId]);

  const toggleSeason = async (seasonNumber: number) => {
    if (expandedSeason === seasonNumber) {
      setExpandedSeason(null);
      return;
    }
    setExpandedSeason(seasonNumber);

    if (seasonEpisodes[seasonNumber]) return; // already fetched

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

  if (error || !show) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center text-center">
          <div className="text-6xl mb-4">📺</div>
          <p className="text-xl text-gray-300 mb-6">
            {error || "TV show not found"}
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

  const formattedFirstAir = show.first_air_date
    ? new Date(show.first_air_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Air date unknown";

  const runtime =
    show.episode_run_time && show.episode_run_time.length > 0
      ? show.episode_run_time[0]
      : null;

  const fullCast = show.credits?.cast || [];
  const similar = show.similar?.results || [];
  const videoResults = show.videos?.results || [];
  const trailer =
    videoResults.find(
      (v) => v.site === "YouTube" && v.type === "Trailer" && v.official,
    ) ||
    videoResults.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videoResults.find((v) => v.site === "YouTube");

  const regularSeasons = (show.seasons || []).filter(
    (s) => s.season_number > 0, // hide "Specials" (season 0) unless it has real episodes
  );
  const seasonsToShow =
    regularSeasons.length > 0 ? regularSeasons : show.seasons || [];

  return (
    <div className="min-h-screen">
      <Header />

      {/* Backdrop hero */}
      <section className="relative w-full h-[45vh] md:h-[60vh] overflow-hidden">
        {show.backdrop_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w1280${show.backdrop_path}`}
            alt={show.name}
            className="w-full h-full object-cover"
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
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-24 md:-mt-36 flex flex-col md:flex-row gap-6 md:gap-8 pb-16">
          {/* Poster */}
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

          {/* Info */}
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

            {/* Add to List + Rating */}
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

            {/* Creator / Networks */}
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

        {/* Seasons & Episodes */}
        {seasonsToShow.length > 0 && (
          <section className="pb-16">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Seasons
            </h2>
            <div className="space-y-3">
              {seasonsToShow.map((season) => {
                const isExpanded = expandedSeason === season.season_number;
                const episodes = seasonEpisodes[season.season_number];
                const isLoadingThis = loadingSeason === season.season_number;
                const errorThis = seasonError[season.season_number];

                return (
                  <div
                    key={season.id}
                    className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden"
                  >
                    <button
                      onClick={() => toggleSeason(season.season_number)}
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

                        {isLoadingThis && (
                          <div className="flex items-center gap-2 text-gray-400 text-sm py-4">
                            <div className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
                            Loading episodes...
                          </div>
                        )}

                        {errorThis && (
                          <p className="text-sm text-red-400 py-2">
                            {errorThis}
                          </p>
                        )}

                        {episodes && episodes.length > 0 && (
                          <div className="space-y-3">
                            {episodes.map((ep) => (
                              <div
                                key={ep.id}
                                className="flex gap-4 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors"
                              >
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
                                      ? new Date(
                                          ep.air_date,
                                        ).toLocaleDateString("en-US", {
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
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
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

        {/* Similar shows */}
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
    </div>
  );
}

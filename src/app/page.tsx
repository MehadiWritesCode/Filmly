"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/components/common/Header";
import SearchBar from "@/components/common/SearchBar";
import MovieGrid from "@/components/movie/MovieGrid";
import TVGrid from "@/components/tv/TVGrid";
import { Movie } from "../types/movie";
import { TVShow } from "../types/tv";
import { tmdbAPI } from "../lib/api/tmdb";
import { tmdbTVAPI } from "../lib/api/tmdb-tv";

interface CategoryData<T> {
  title: string;
  subtitle: string;
  data: T[];
  loading: boolean;
}

export default function Home() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"movies" | "tv">("movies");

  const [categories, setCategories] = useState<{
    popular: CategoryData<Movie>;
    upcoming: CategoryData<Movie>;
    nowPlaying: CategoryData<Movie>;
    topRated: CategoryData<Movie>;
  }>({
    popular: {
      title: "Popular Now",
      subtitle: "Trending movies everyone is watching",
      data: [],
      loading: true,
    },
    upcoming: {
      title: "Coming Soon",
      subtitle: "Movies releasing soon",
      data: [],
      loading: true,
    },
    nowPlaying: {
      title: "Now Playing",
      subtitle: "In theaters right now",
      data: [],
      loading: true,
    },
    topRated: {
      title: "Top Rated",
      subtitle: "Highest rated films of all time",
      data: [],
      loading: true,
    },
  });

  const [tvCategories, setTVCategories] = useState<{
    popular: CategoryData<TVShow>;
    topRated: CategoryData<TVShow>;
    onTheAir: CategoryData<TVShow>;
    airingToday: CategoryData<TVShow>;
  }>({
    popular: {
      title: "Popular Shows",
      subtitle: "TV series everyone is watching",
      data: [],
      loading: true,
    },
    topRated: {
      title: "Top Rated Shows",
      subtitle: "Highest rated series of all time",
      data: [],
      loading: true,
    },
    onTheAir: {
      title: "On The Air",
      subtitle: "Currently airing series",
      data: [],
      loading: true,
    },
    airingToday: {
      title: "Airing Today",
      subtitle: "New episodes today",
      data: [],
      loading: true,
    },
  });

  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  const loadAllMovies = async () => {
    try {
      const trendingRes = await tmdbAPI.getTrendingMovies();
      if (trendingRes.success && trendingRes.data) {
        setTrendingMovies(trendingRes.data);
        setTrendingLoading(false);
      }

      const [popular, upcoming, nowPlaying, topRated] = await Promise.all([
        tmdbAPI.getPopularMovies(),
        tmdbAPI.getUpcomingMovies(),
        tmdbAPI.getNowPlayingMovies(),
        tmdbAPI.getTopRatedMovies(),
      ]);

      setCategories((prev) => ({
        popular: {
          ...prev.popular,
          data: popular.success ? popular.data || [] : [],
          loading: false,
        },
        upcoming: {
          ...prev.upcoming,
          data: upcoming.success ? upcoming.data || [] : [],
          loading: false,
        },
        nowPlaying: {
          ...prev.nowPlaying,
          data: nowPlaying.success ? nowPlaying.data || [] : [],
          loading: false,
        },
        topRated: {
          ...prev.topRated,
          data: topRated.success ? topRated.data || [] : [],
          loading: false,
        },
      }));
    } catch (error) {
      console.error("Error loading movies:", error);
    }
  };

  const loadAllTVShows = async () => {
    try {
      const [popular, topRated, onTheAir, airingToday] = await Promise.all([
        tmdbTVAPI.getPopularTVShows(),
        tmdbTVAPI.getTopRatedTVShows(),
        tmdbTVAPI.getOnTheAirTVShows(),
        tmdbTVAPI.getAiringTodayTVShows(),
      ]);

      setTVCategories((prev) => ({
        popular: {
          ...prev.popular,
          data: popular.success ? popular.data || [] : [],
          loading: false,
        },
        topRated: {
          ...prev.topRated,
          data: topRated.success ? topRated.data || [] : [],
          loading: false,
        },
        onTheAir: {
          ...prev.onTheAir,
          data: onTheAir.success ? onTheAir.data || [] : [],
          loading: false,
        },
        airingToday: {
          ...prev.airingToday,
          data: airingToday.success ? airingToday.data || [] : [],
          loading: false,
        },
      }));
    } catch (error) {
      console.error("Error loading TV shows:", error);
    }
  };

  useEffect(() => {
    loadAllMovies();
    loadAllTVShows();
  }, []);

  const handleSearch = (query: string) => {
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const heroMovie = trendingMovies[0];
  const sectionPad = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12";

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Signature: film-strip perforation edge */}
        <div
          className="absolute top-0 left-0 right-0 h-2.5 z-20 opacity-50"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 6px, transparent 6px, transparent 20px)",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-violet-950/25 via-black to-black" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600 rounded-full blur-[120px] opacity-[0.12] animate-[float_11s_ease-in-out_infinite]" />
          <div className="absolute top-0 -left-48 w-96 h-96 bg-fuchsia-600 rounded-full blur-[120px] opacity-[0.07] animate-[float_15s_ease-in-out_infinite_reverse]" />
        </div>

        <div className={`relative ${sectionPad} pt-14 pb-12 md:pt-16 md:pb-16`}>
          {/* Top row: brand left, search right */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-14">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              <p className="text-xs font-semibold tracking-[0.25em] text-violet-300/70 uppercase">
                Your Streaming Guide
              </p>
            </div>

            <div className="w-full md:w-80 lg:w-96">
              <SearchBar onSearch={handleSearch} />
            </div>
          </div>

          {/* Heading, left-aligned */}
          <div className="max-w-2xl mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4">
              Discover your next
              <br />
              favorite movie or show
            </h1>
            <p className="text-base md:text-lg text-gray-400 leading-relaxed max-w-lg">
              Explore ratings, cast, and everything in between — all in one
              place.
            </p>
          </div>

          {heroMovie && !trendingLoading && (
            <div className="w-full">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-amber-300/80 uppercase mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                Trending This Week
              </p>
              <div className="relative rounded-3xl group cursor-pointer max-w-4xl">
                <div className="relative rounded-3xl overflow-hidden bg-white/[0.04] backdrop-blur-xl border border-white/[0.10] shadow-2xl transition-all duration-500 group-hover:border-white/[0.18] group-hover:-translate-y-1">
                  <div className="relative h-64 md:h-72">
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent z-10" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent z-10" />
                    {heroMovie.backdrop_path && (
                      <Image
                        src={`https://image.tmdb.org/t/p/w1280${heroMovie.backdrop_path}`}
                        alt={heroMovie.title}
                        fill
                        priority
                        sizes="(max-width: 768px) 100vw, 896px"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}
                    <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 md:p-8 gap-3">
                      <h2 className="text-2xl md:text-4xl font-bold text-white leading-tight">
                        {heroMovie.title}
                      </h2>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-amber-200 bg-amber-400/10 border border-amber-400/30">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          {heroMovie.vote_average.toFixed(1)}
                        </span>
                        <span className="text-gray-400 text-sm">
                          {new Date(heroMovie.release_date).getFullYear()}
                        </span>
                      </div>
                      <p className="text-gray-300 line-clamp-2 text-sm md:text-base max-w-2xl">
                        {heroMovie.overview}
                      </p>
                      <div className="flex items-center gap-3 pt-2">
                        <button
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
                          style={{
                            background: "rgba(255, 255, 255, 0.10)",
                            backdropFilter: "blur(16px) saturate(180%)",
                            WebkitBackdropFilter: "blur(16px) saturate(180%)",
                            border: "1px solid rgba(255, 255, 255, 0.18)",
                            boxShadow:
                              "inset 0 1px 0 0 rgba(255, 255, 255, 0.15)",
                          }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                          Watch Trailer
                        </button>
                        <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.06] border border-white/[0.14] hover:bg-white/[0.12] transition-colors">
                          + My List
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="bg-gradient-to-b from-black via-black to-black px-2">
        {/* Movies | TV Shows Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div
            className="inline-flex items-center gap-1 rounded-full p-1.5"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <button
              onClick={() => setActiveTab("movies")}
              className="rounded-full px-6 py-2 text-sm font-semibold transition-all duration-200"
              style={{
                color:
                  activeTab === "movies" ? "#fff" : "rgba(209, 213, 219, 0.75)",
                background:
                  activeTab === "movies"
                    ? "rgba(255, 255, 255, 0.16)"
                    : "transparent",
                boxShadow:
                  activeTab === "movies"
                    ? "inset 0 1px 0 0 rgba(255, 255, 255, 0.18)"
                    : "none",
              }}
            >
              🎬 Movies
            </button>
            <button
              onClick={() => setActiveTab("tv")}
              className="rounded-full px-6 py-2 text-sm font-semibold transition-all duration-200"
              style={{
                color:
                  activeTab === "tv" ? "#fff" : "rgba(209, 213, 219, 0.75)",
                background:
                  activeTab === "tv"
                    ? "rgba(255, 255, 255, 0.16)"
                    : "transparent",
                boxShadow:
                  activeTab === "tv"
                    ? "inset 0 1px 0 0 rgba(255, 255, 255, 0.18)"
                    : "none",
              }}
            >
              📺 TV Shows
            </button>
          </div>
        </div>

        {activeTab === "movies" ? (
          <>
            <section className={sectionPad}>
              <MovieGrid
                movies={categories.popular.data}
                isLoading={categories.popular.loading}
                title={categories.popular.title}
                subtitle={categories.popular.subtitle}
              />
            </section>
            <section className={sectionPad}>
              <MovieGrid
                movies={categories.upcoming.data}
                isLoading={categories.upcoming.loading}
                title={categories.upcoming.title}
                subtitle={categories.upcoming.subtitle}
              />
            </section>
            <section className={sectionPad}>
              <MovieGrid
                movies={categories.nowPlaying.data}
                isLoading={categories.nowPlaying.loading}
                title={categories.nowPlaying.title}
                subtitle={categories.nowPlaying.subtitle}
              />
            </section>
            <section className={sectionPad}>
              <MovieGrid
                movies={categories.topRated.data}
                isLoading={categories.topRated.loading}
                title={categories.topRated.title}
                subtitle={categories.topRated.subtitle}
              />
            </section>
          </>
        ) : (
          <>
            <section className={sectionPad}>
              <TVGrid
                shows={tvCategories.popular.data}
                isLoading={tvCategories.popular.loading}
                title={tvCategories.popular.title}
                subtitle={tvCategories.popular.subtitle}
              />
            </section>
            <section className={sectionPad}>
              <TVGrid
                shows={tvCategories.onTheAir.data}
                isLoading={tvCategories.onTheAir.loading}
                title={tvCategories.onTheAir.title}
                subtitle={tvCategories.onTheAir.subtitle}
              />
            </section>
            <section className={sectionPad}>
              <TVGrid
                shows={tvCategories.airingToday.data}
                isLoading={tvCategories.airingToday.loading}
                title={tvCategories.airingToday.title}
                subtitle={tvCategories.airingToday.subtitle}
              />
            </section>
            <section className={sectionPad}>
              <TVGrid
                shows={tvCategories.topRated.data}
                isLoading={tvCategories.topRated.loading}
                title={tvCategories.topRated.title}
                subtitle={tvCategories.topRated.subtitle}
              />
            </section>
          </>
        )}

        <footer className="border-t border-white/10 mt-20 py-12">
          <div className={`${sectionPad} text-center text-gray-400`}>
            <p className="mb-2">Made with 🎬 for movie lovers</p>
            <p className="text-sm">
              Data powered by{" "}
              <span className="text-violet-400 font-semibold">
                The Movie Database (TMDB)
              </span>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

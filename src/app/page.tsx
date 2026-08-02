"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
      <section className="relative h-screen max-h-screen overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-900/20 via-black to-black" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-violet-600 rounded-full blur-3xl opacity-10" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600 rounded-full blur-3xl opacity-10" />
        </div>

        <div
          className={`relative h-full flex flex-col items-center justify-center ${sectionPad} space-y-8 md:space-y-12`}
        >
          <div className="text-center space-y-4">
            <div className="inline-block">
              <div className="text-8xl md:text-5xl animate-bounce mb-4">🎬</div>
            </div>
            <h1 className="text-5xl md:text-4xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Filmly
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-2xl">
              Discover your next favorite movie or show. Explore ratings, cast,
              and more.
            </p>
          </div>

          <div className="w-full max-w-2xl">
            <SearchBar onSearch={handleSearch} />
          </div>

          {heroMovie && !trendingLoading && (
            <div className="w-full max-w-4xl mt-6">
              <div className="rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] hover:bg-white/[0.12] hover:-translate-y-2 hover:shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] cursor-pointer group">
                <div className="relative overflow-hidden rounded-2xl">
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />
                  {heroMovie.backdrop_path && (
                    <img
                      src={`https://image.tmdb.org/t/p/w1280${heroMovie.backdrop_path}`}
                      alt={heroMovie.title}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 md:p-8">
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">
                      {heroMovie.title}
                    </h2>
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold text-white/80 bg-gradient-to-r from-violet-600/30 to-purple-600/30 border border-violet-500/30">
                        ★ {heroMovie.vote_average.toFixed(1)}
                      </span>
                      <span className="text-gray-300">
                        {new Date(heroMovie.release_date).getFullYear()}
                      </span>
                    </div>
                    <p className="text-gray-200 line-clamp-2 mt-3 text-sm md:text-base">
                      {heroMovie.overview}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <svg
            className="w-6 h-6 text-violet-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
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

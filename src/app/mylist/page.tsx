"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/common/Header";
import AddToListButton from "@/components/library/AddToListButton";
import { useAuth } from "@/contexts/AuthContext";
import { libraryAPI } from "@/lib/api/library";
import { tmdbAPI } from "@/lib/api/tmdb";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";
import { debounce } from "@/lib/utils";
import { Category, ListItem, WatchProgress, MediaType } from "@/types/library";
import { Movie } from "@/types/movie";
import { TVShow } from "@/types/tv";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";

type SearchResult =
  | { type: "movie"; data: Movie }
  | { type: "tv"; data: TVShow };

// Builds a stable key for the personal-ratings map: "movie:603" etc.
const ratingKey = (mediaType: MediaType, mediaId: number) =>
  `${mediaType}:${mediaId}`;

export default function MyListPage() {
  const { user, isLoading: authLoading, signInWithGoogle } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [items, setItems] = useState<ListItem[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  // ── Mobile-only UI state ──────────────────────────────
  const [showNewListInput, setShowNewListInput] = useState(false); // desktop compact "+" toggle
  const [categoriesExpanded, setCategoriesExpanded] = useState(false); // mobile filter-style expand
  const mobileListSelectorRef = useRef<HTMLDivElement>(null);

  // ── Personal ratings (private, 1-10) ──────────────────
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [openRatingKey, setOpenRatingKey] = useState<string | null>(null);

  // ── TV watch progress (private, season/episode) ───────
  const [progress, setProgress] = useState<Record<number, WatchProgress>>({});
  const [openProgressId, setOpenProgressId] = useState<number | null>(null);

  // ── All items across every category, used for "Coming soon" AND
  // for per-category counts in the list switchers ──────────────────
  const [allItems, setAllItems] = useState<ListItem[]>([]);
  const [notifStatus, setNotifStatus] = useState<
    NotificationPermission | "unsupported"
  >("default");

  // ── Move-to-list picker (works from both grid views) ─────────────
  const [moveTarget, setMoveTarget] = useState<ListItem | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  // ── Search state ──────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const runSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    setSearchError(null);

    const [movieRes, tvRes] = await Promise.all([
      tmdbAPI.searchMovies({ query: q, page: 1 }),
      tmdbTVAPI.searchTVShows(q, 1),
    ]);

    const movieItems: SearchResult[] = movieRes.success
      ? (movieRes.data || []).map((m) => ({ type: "movie" as const, data: m }))
      : [];
    const tvItems: SearchResult[] = tvRes.success
      ? (tvRes.data || []).map((t) => ({ type: "tv" as const, data: t }))
      : [];

    if (!movieRes.success && !tvRes.success) {
      setSearchResults([]);
      setSearchError(movieRes.error || tvRes.error || "Search failed");
      setIsSearching(false);
      return;
    }

    const merged = [...movieItems, ...tvItems].sort(
      (a, b) => b.data.popularity - a.data.popularity,
    );
    setSearchResults(merged);
    setIsSearching(false);
  }, []);

  const [debouncedSearch] = useState(() => debounce(runSearch, 400));

  useEffect(() => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      debouncedSearch(searchQuery);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchQuery, debouncedSearch]);

  // ── Categories & items ──────────────────────────────
  const loadCategories = useCallback(async () => {
    if (!user) return;
    setIsLoadingCategories(true);
    const { data } = await libraryAPI.getCategories(user.id);
    setCategories(data || []);
    if (data && data.length > 0 && !activeCategoryId) {
      setActiveCategoryId(data[0].id);
    }
    setIsLoadingCategories(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (user) loadCategories();
  }, [user, loadCategories]);

  const loadItems = useCallback(async (categoryId: string) => {
    setIsLoadingItems(true);
    const { data } = await libraryAPI.getItemsByCategory(categoryId);
    setItems(data || []);
    setIsLoadingItems(false);
  }, []);

  useEffect(() => {
    if (activeCategoryId) loadItems(activeCategoryId);
  }, [activeCategoryId, loadItems]);

  // ── Ratings: load once per signed-in user ──────────────
  const loadRatings = useCallback(async () => {
    if (!user) return;
    const { data } = await libraryAPI.getRatingsForUser(user.id);
    if (data) {
      const map: Record<string, number> = {};
      data.forEach((r) => {
        map[ratingKey(r.media_type, r.media_id)] = r.rating;
      });
      setRatings(map);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadRatings();
  }, [user, loadRatings]);

  const handleSetRating = async (
    mediaType: MediaType,
    mediaId: number,
    value: number,
  ) => {
    if (!user) return;
    const key = ratingKey(mediaType, mediaId);

    // Tapping the same rating again clears it.
    if (ratings[key] === value) {
      await libraryAPI.deleteRating(user.id, mediaId, mediaType);
      setRatings((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    } else {
      await libraryAPI.setRating(user.id, mediaId, mediaType, value);
      setRatings((prev) => ({ ...prev, [key]: value }));
    }
    setOpenRatingKey(null);
  };

  // Close the mobile list-selector panel on any outside click, since it
  // now floats over content instead of pushing it down.
  useEffect(() => {
    if (!categoriesExpanded) return;
    const close = () => setCategoriesExpanded(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [categoriesExpanded]);

  // Close the rating picker on any outside click.
  useEffect(() => {
    if (!openRatingKey) return;
    const close = () => setOpenRatingKey(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [openRatingKey]);

  // Close the move-to-list picker on any outside click.
  useEffect(() => {
    if (!moveTarget) return;
    const close = () => setMoveTarget(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [moveTarget]);

  // ── TV watch progress: load once per signed-in user ────
  const loadProgress = useCallback(async () => {
    if (!user) return;
    const { data } = await libraryAPI.getProgressForUser(user.id);
    if (data) {
      const map: Record<number, WatchProgress> = {};
      data.forEach((p) => (map[p.media_id] = p));
      setProgress(map);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadProgress();
  }, [user, loadProgress]);

  const handleSetProgress = async (
    mediaId: number,
    season: number,
    episode: number,
  ) => {
    if (!user) return;
    const { data } = await libraryAPI.setProgress(
      user.id,
      mediaId,
      Math.max(1, season),
      Math.max(1, episode),
    );
    if (data) setProgress((prev) => ({ ...prev, [mediaId]: data }));
    setOpenProgressId(null);
  };

  const handleClearProgress = async (mediaId: number) => {
    if (!user) return;
    await libraryAPI.deleteProgress(user.id, mediaId);
    setProgress((prev) => {
      const next = { ...prev };
      delete next[mediaId];
      return next;
    });
    setOpenProgressId(null);
  };

  // Close the progress picker on any outside click.
  useEffect(() => {
    if (openProgressId === null) return;
    const close = () => setOpenProgressId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [openProgressId]);

  // ── Upcoming releases: load every item, regardless of category ─
  const loadAllItems = useCallback(async () => {
    if (!user) return;
    const { data } = await libraryAPI.getAllItemsForUser(user.id);
    setAllItems(data || []);
  }, [user]);

  useEffect(() => {
    if (user) loadAllItems();
  }, [user, loadAllItems]);

  const daysUntil = (dateStr: string) =>
    Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);

  // Anything saved in any list that releases in the next 90 days.
  const upcomingItems = useMemo(() => {
    return allItems
      .filter((i) => {
        if (!i.release_date) return false;
        const days = daysUntil(i.release_date);
        return days >= 0 && days <= 90;
      })
      .sort(
        (a, b) =>
          new Date(a.release_date!).getTime() -
          new Date(b.release_date!).getTime(),
      );
  }, [allItems]);

  // NEW: per-category item counts, derived from allItems so both the
  // desktop tabs and the mobile sheet can show "List name (12)".
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allItems.forEach((i) => {
      if (!i.category_id) return;
      counts[i.category_id] = (counts[i.category_id] || 0) + 1;
    });
    return counts;
  }, [allItems]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const ra = ratings[ratingKey(a.media_type, a.media_id)] ?? -1;
      const rb = ratings[ratingKey(b.media_type, b.media_id)] ?? -1;
      return rb - ra;
    });
  }, [items, ratings]);

  // Check notification support/permission on mount.
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifStatus("unsupported");
      return;
    }
    setNotifStatus(Notification.permission);
  }, []);

  const requestNotificationPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
  };

  // Fire a one-time-per-day local browser notification for anything
  // releasing within 2 days. Only works while this tab is open — true
  // push notifications (app closed) would need a service worker + backend.
  useEffect(() => {
    if (notifStatus !== "granted" || upcomingItems.length === 0) return;
    const seenKey = `release-notif-${new Date().toDateString()}`;
    if (localStorage.getItem(seenKey)) return;

    const dueSoon = upcomingItems.filter(
      (i) => daysUntil(i.release_date!) <= 2,
    );
    dueSoon.forEach((i) => {
      const days = daysUntil(i.release_date!);
      new Notification("Coming soon on your watchlist", {
        body: `${i.title} — ${days === 0 ? "releases today" : days === 1 ? "releases tomorrow" : `${days} days left`}`,
      });
    });
    if (dueSoon.length > 0) localStorage.setItem(seenKey, "1");
  }, [notifStatus, upcomingItems]);

  const handleCreateCategory = async () => {
    if (!user || !newCategoryName.trim() || isCreating) return;
    setIsCreating(true);
    const { data } = await libraryAPI.createCategory(
      user.id,
      newCategoryName.trim(),
    );
    if (data) {
      setCategories((prev) => [...prev, data]);
      setActiveCategoryId(data.id);
      setNewCategoryName("");
      setShowNewListInput(false);
    }
    setIsCreating(false);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Delete this list? This will remove all saved titles in it."))
      return;
    await libraryAPI.deleteCategory(categoryId);
    const remaining = categories.filter((c) => c.id !== categoryId);
    setCategories(remaining);
    if (activeCategoryId === categoryId) {
      setActiveCategoryId(remaining[0]?.id ?? null);
      setItems([]);
    }
  };

  const handleRename = async (categoryId: string) => {
    if (!renameValue.trim()) {
      setRenamingId(null);
      return;
    }
    const { data } = await libraryAPI.renameCategory(
      categoryId,
      renameValue.trim(),
    );
    if (data) {
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? data : c)),
      );
    }
    setRenamingId(null);
  };

  const handleRemoveItem = async (item: ListItem) => {
    if (!activeCategoryId) return;
    await libraryAPI.removeFromCategory(
      activeCategoryId,
      item.media_id,
      item.media_type,
    );
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setAllItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  // NEW: move an item from its current category into a different one.
  // Built from the primitives already on libraryAPI (remove + create-item)
  // rather than assuming a dedicated "move" endpoint exists.
  const handleMoveItem = async (item: ListItem, targetCategoryId: string) => {
    if (!user || targetCategoryId === item.category_id || isMoving) return;
    setIsMoving(true);
    try {
      await libraryAPI.addToCategory(targetCategoryId, {
        media_id: item.media_id,
        media_type: item.media_type,
        title: item.title,
        poster_path: item.poster_path,
        vote_average: item.vote_average,
        release_date: item.release_date,
      });
      await libraryAPI.removeFromCategory(
        item.category_id,
        item.media_id,
        item.media_type,
      );

      // Update the currently-viewed grid.
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      // Refresh the full item list so counts + "Coming soon" stay accurate.
      loadAllItems();
    } finally {
      setIsMoving(false);
      setMoveTarget(null);
    }
  };

  // Refresh the active category's items after adding something via search
  // (AddToListButton fires its own request; we just re-sync the count/list)
  const handleItemAdded = () => {
    if (activeCategoryId) loadItems(activeCategoryId);
    loadAllItems();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex justify-center">
          <div className="w-8 h-8 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center text-center">
          <div className="text-6xl mb-4">📋</div>
          <h1 className="text-2xl font-bold mb-2">Sign in to see your lists</h1>
          <p className="text-gray-400 mb-6">
            Save movies & TV shows into custom lists and rate what you&apos;ve
            watched.
          </p>
          <button
            onClick={signInWithGoogle}
            className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const showingSearch = searchQuery.trim().length > 0;
  const activeCategoryName =
    categories.find((c) => c.id === activeCategoryId)?.name || "Select a list";
  const activeCategoryCount = activeCategoryId
    ? categoryCounts[activeCategoryId] || 0
    : 0;

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Search bar */}
        <div className="mb-10">
          <div
            className="flex items-center h-12 rounded-full max-w-xl"
            style={{
              background: "rgba(255, 255, 255, 0.07)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <div className="pl-4 pr-2 flex items-center flex-shrink-0">
              {isSearching ? (
                <div className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
              ) : (
                <svg
                  className="w-4 h-4 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              )}
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies or TV shows to add..."
              className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none pr-4"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="mr-2 w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Clear search"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Search results */}
        {showingSearch ? (
          <section className="mb-16">
            <h2 className="text-lg font-semibold mb-4 text-gray-300">
              Search results for &ldquo;{searchQuery}&rdquo;
            </h2>

            {isSearching && searchResults.length === 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[280px] rounded-2xl bg-white/[0.06] animate-pulse"
                  />
                ))}
              </div>
            ) : searchError ? (
              <p className="text-sm text-red-400">{searchError}</p>
            ) : searchResults.length === 0 ? (
              <p className="text-gray-400">No results found.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                {searchResults.map((result) => {
                  const isMovie = result.type === "movie";
                  const title = isMovie
                    ? result.data.title
                    : (result.data as TVShow).name;
                  const dateStr = isMovie
                    ? result.data.release_date
                    : (result.data as TVShow).first_air_date;
                  const rKey = ratingKey(result.type, result.data.id);

                  return (
                    <div
                      key={`${result.type}-${result.data.id}`}
                      className="group relative hover:z-20 focus-within:z-20"
                    >
                      <Link
                        href={`/${isMovie ? "movies" : "tv"}/${result.data.id}`}
                      >
                        <div className="relative rounded-2xl overflow-hidden bg-white/[0.06] border border-white/10 aspect-[2/3]">
                          {result.data.poster_path ? (
                            <Image
                              src={`${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${result.data.poster_path}`}
                              alt={title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                              sizes="(max-width: 640px) 50vw, 20vw"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl">
                              {isMovie ? "🎬" : "📺"}
                            </div>
                          )}
                          <span
                            className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              isMovie
                                ? "bg-violet-600/70 text-white"
                                : "bg-blue-600/70 text-white"
                            }`}
                          >
                            {isMovie ? "Movie" : "TV"}
                          </span>
                          <RatingBadge
                            value={ratings[rKey]}
                            isOpen={openRatingKey === rKey}
                            onToggle={() =>
                              setOpenRatingKey((prev) =>
                                prev === rKey ? null : rKey,
                              )
                            }
                            onPick={(v) =>
                              handleSetRating(result.type, result.data.id, v)
                            }
                          />
                        </div>
                      </Link>
                      <p className="text-sm font-medium mt-2 truncate">
                        {title}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-xs text-gray-400">
                          {dateStr ? new Date(dateStr).getFullYear() : "N/A"}
                        </span>
                        <AddToListButtonCompact
                          mediaId={result.data.id}
                          mediaType={result.type}
                          title={title}
                          posterPath={result.data.poster_path}
                          voteAverage={result.data.vote_average}
                          releaseDate={dateStr || null}
                          onChanged={handleItemAdded}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* ── Coming soon: upcoming releases across all lists ─────── */}
            {upcomingItems.length > 0 && (
              <section className="mb-10">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-1.5">
                    🔔 Coming soon
                  </h2>
                  {notifStatus !== "unsupported" &&
                    notifStatus !== "granted" && (
                      <button
                        onClick={requestNotificationPermission}
                        className="text-xs text-violet-400 hover:text-violet-300"
                      >
                        Enable release alerts
                      </button>
                    )}
                  {notifStatus === "granted" && (
                    <span className="text-xs text-gray-500">
                      Alerts on while this tab is open
                    </span>
                  )}
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
                  {upcomingItems.map((i) => {
                    const days = daysUntil(i.release_date!);
                    const label =
                      days === 0
                        ? "Today"
                        : days === 1
                          ? "Tomorrow"
                          : `${days}d`;
                    return (
                      <Link
                        key={i.id}
                        href={`/${i.media_type === "movie" ? "movies" : "tv"}/${i.media_id}`}
                        className="flex-shrink-0 w-28"
                      >
                        <div className="relative rounded-xl overflow-hidden bg-white/[0.06] border border-white/10 aspect-[2/3]">
                          {i.poster_path ? (
                            <Image
                              src={`${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${i.poster_path}`}
                              alt={i.title}
                              fill
                              className="object-cover"
                              sizes="112px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl">
                              {i.media_type === "movie" ? "🎬" : "📺"}
                            </div>
                          )}
                          <span className="absolute bottom-0 inset-x-0 text-[10px] font-semibold text-center py-1 bg-black/70 text-amber-300">
                            {label}
                          </span>
                        </div>
                        <p className="text-xs mt-1 truncate">{i.title}</p>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* ── Desktop category tabs (now with item counts) ───────── */}
            <div className="hidden md:flex flex-wrap items-center gap-2 mb-8">
              {isLoadingCategories ? (
                <div className="flex gap-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-9 w-24 rounded-full bg-white/[0.06] animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                categories.map((cat) => (
                  <div key={cat.id} className="group relative">
                    {renamingId === cat.id ? (
                      <input
                        autoFocus
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={() => handleRename(cat.id)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleRename(cat.id)
                        }
                        className="h-9 px-4 rounded-full text-sm bg-white/[0.1] border border-violet-500/50 text-white focus:outline-none"
                      />
                    ) : (
                      <button
                        onClick={() => setActiveCategoryId(cat.id)}
                        onDoubleClick={() => {
                          setRenamingId(cat.id);
                          setRenameValue(cat.name);
                        }}
                        className={`h-9 px-4 rounded-full text-sm font-semibold transition-colors ${
                          activeCategoryId === cat.id
                            ? "bg-violet-600 text-white"
                            : "bg-white/[0.06] border border-white/10 text-gray-300 hover:bg-white/[0.1]"
                        }`}
                      >
                        {cat.name}
                        <span
                          className={`ml-1.5 text-xs ${
                            activeCategoryId === cat.id
                              ? "text-white/70"
                              : "text-gray-500"
                          }`}
                        >
                          {categoryCounts[cat.id] || 0}
                        </span>
                      </button>
                    )}
                    {activeCategoryId === cat.id && renamingId !== cat.id && (
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Delete list"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))
              )}

              {/* Compact "+" new-list control */}
              <div className="flex items-center gap-1.5">
                {showNewListInput ? (
                  <>
                    <input
                      autoFocus
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleCreateCategory()
                      }
                      onBlur={() =>
                        !newCategoryName.trim() && setShowNewListInput(false)
                      }
                      placeholder="List name..."
                      className="h-9 w-32 px-3 rounded-full text-sm bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
                    />
                    <button
                      onClick={handleCreateCategory}
                      disabled={isCreating || !newCategoryName.trim()}
                      className="h-9 w-9 flex-shrink-0 rounded-full text-sm font-semibold bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-40 transition-colors"
                    >
                      ✓
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setShowNewListInput(true)}
                    className="h-9 w-9 flex-shrink-0 flex items-center justify-center rounded-full text-sm font-semibold bg-white/[0.08] border border-white/[0.12] text-white hover:bg-white/[0.14] transition-colors"
                    aria-label="New list"
                  >
                    +
                  </button>
                )}
              </div>
            </div>

            <p className="hidden md:block text-xs text-gray-500 -mt-6 mb-8">
              Tip: double-click a list name to rename it.
            </p>

            {/* ── Mobile collapsible list selector (compact chip, now with count) ─── */}
            <div
              ref={mobileListSelectorRef}
              className="md:hidden mb-8 relative inline-block"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setCategoriesExpanded((v) => !v)}
                className="inline-flex items-center gap-2 h-9 pl-4 pr-3 rounded-full bg-white/[0.06] border border-white/10 text-sm font-semibold max-w-[70vw]"
              >
                <span className="truncate">{activeCategoryName}</span>
                <span className="text-xs text-gray-400">
                  {activeCategoryCount}
                </span>
                <svg
                  className={`w-3.5 h-3.5 text-gray-400 flex-shrink-0 transition-transform ${
                    categoriesExpanded ? "rotate-180" : ""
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

              {categoriesExpanded && (
                // FIXED: Use fixed positioning for mobile to center on viewport,
                // not absolute positioning which breaks with scaled parents
                <div className="fixed inset-0 md:hidden z-50 flex items-end">
                  {/* Overlay to close on tap */}
                  <div
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    onClick={() => setCategoriesExpanded(false)}
                  />

                  {/* Modal panel slides up from bottom */}
                  <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl overflow-hidden flex flex-col max-h-[80vh]">
                    {/* Scrollable list of categories */}
                    <div className="overflow-y-auto overscroll-contain divide-y divide-white/[0.06] flex-1">
                      {isLoadingCategories ? (
                        <div className="p-3 space-y-2">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <div
                              key={i}
                              className="h-9 rounded-lg bg-white/[0.06] animate-pulse"
                            />
                          ))}
                        </div>
                      ) : (
                        categories.map((cat) => (
                          <div
                            key={cat.id}
                            className="flex items-center border-b border-white/[0.06] last:border-b-0"
                          >
                            {renamingId === cat.id ? (
                              <input
                                autoFocus
                                value={renameValue}
                                onChange={(e) => setRenameValue(e.target.value)}
                                onBlur={() => handleRename(cat.id)}
                                onKeyDown={(e) =>
                                  e.key === "Enter" && handleRename(cat.id)
                                }
                                className="flex-1 h-11 px-4 text-sm bg-transparent text-white focus:outline-none"
                              />
                            ) : (
                              <button
                                onClick={() => {
                                  setActiveCategoryId(cat.id);
                                  setCategoriesExpanded(false);
                                }}
                                className={`flex-1 text-left h-11 px-4 text-sm truncate font-medium flex items-center gap-2 ${
                                  activeCategoryId === cat.id
                                    ? "text-violet-400"
                                    : "text-gray-200"
                                }`}
                              >
                                <span className="truncate">{cat.name}</span>
                                <span className="text-xs text-gray-500 flex-shrink-0">
                                  {categoryCounts[cat.id] || 0}
                                </span>
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setRenamingId(cat.id);
                                setRenameValue(cat.name);
                              }}
                              className="w-10 h-11 flex-shrink-0 flex items-center justify-center text-gray-500"
                              aria-label="Rename list"
                            >
                              ✎
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="w-10 h-11 flex-shrink-0 flex items-center justify-center text-red-400"
                              aria-label="Delete list"
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Pinned footer — always visible at bottom */}
                    <div className="flex items-center gap-2 p-3 border-t border-white/[0.06] bg-black/95 flex-shrink-0">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleCreateCategory()
                        }
                        placeholder="New list..."
                        className="flex-1 h-9 px-3 rounded-full text-sm bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
                      />
                      <button
                        onClick={handleCreateCategory}
                        disabled={isCreating || !newCategoryName.trim()}
                        className="h-9 px-4 rounded-full text-sm font-semibold bg-violet-600 text-white disabled:opacity-40 transition-colors flex-shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Items grid */}
            {isLoadingItems ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[300px] rounded-2xl bg-white/[0.06] animate-pulse"
                  />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-xl text-gray-400">
                  {categories.length === 0
                    ? "Create a list to get started"
                    : "This list is empty — search above to add titles"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                {sortedItems.map((item) => {
                  const rKey = ratingKey(item.media_type, item.media_id);
                  return (
                    <div
                      key={item.id}
                      className="group relative hover:z-20 focus-within:z-20"
                    >
                      <Link
                        href={`/${item.media_type === "movie" ? "movies" : "tv"}/${item.media_id}`}
                      >
                        <div className="rounded-2xl overflow-hidden bg-white/[0.06] border border-white/10 aspect-[2/3] relative">
                          {item.poster_path ? (
                            <Image
                              src={`${IMAGE_BASE_URL}/${POSTER_SIZES.medium}${item.poster_path}`}
                              alt={item.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                              sizes="(max-width: 640px) 50vw, 20vw"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl">
                              {item.media_type === "movie" ? "🎬" : "📺"}
                            </div>
                          )}
                          <span
                            className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              item.media_type === "movie"
                                ? "bg-violet-600/60 text-white"
                                : "bg-blue-600/60 text-white"
                            }`}
                          >
                            {item.media_type === "movie" ? "Movie" : "TV"}
                          </span>
                          <RatingBadge
                            value={ratings[rKey]}
                            isOpen={openRatingKey === rKey}
                            onToggle={() =>
                              setOpenRatingKey((prev) =>
                                prev === rKey ? null : rKey,
                              )
                            }
                            onPick={(v) =>
                              handleSetRating(item.media_type, item.media_id, v)
                            }
                          />
                          {item.media_type === "tv" && (
                            <ProgressBadge
                              season={progress[item.media_id]?.current_season}
                              episode={progress[item.media_id]?.current_episode}
                              isOpen={openProgressId === item.media_id}
                              onToggle={() =>
                                setOpenProgressId((prev) =>
                                  prev === item.media_id ? null : item.media_id,
                                )
                              }
                              onSave={(s, e) =>
                                handleSetProgress(item.media_id, s, e)
                              }
                              onClear={() => handleClearProgress(item.media_id)}
                            />
                          )}
                        </div>
                        <p className="text-sm font-medium mt-2 truncate">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <span>
                            {item.release_date
                              ? new Date(item.release_date).getFullYear()
                              : "N/A"}
                          </span>
                          {item.vote_average ? (
                            <span className="text-amber-400">
                              ★ {item.vote_average.toFixed(1)}
                            </span>
                          ) : null}
                        </div>
                      </Link>

                      {/* Move-to-list shortcut — always visible on mobile,
                          hover-reveal on desktop, mirrors the remove button. */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setMoveTarget((prev) =>
                            prev?.id === item.id ? null : item,
                          );
                        }}
                        className="absolute top-2 right-9 w-6 h-6 rounded-full bg-black/60 hover:bg-violet-500/80 text-white text-[11px] flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                        aria-label="Move to another list"
                      >
                        ⇄
                      </button>

                      {/* Remove button — always visible on mobile (no hover
                          state there), hover-reveal on desktop as before. */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveItem(item);
                        }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-red-500/80 text-white text-xs flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                        aria-label="Remove from list"
                      >
                        ✕
                      </button>

                      {/* Move-to-list picker */}
                      {moveTarget?.id === item.id && (
                        <div
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                        >
                          {/* mobile: bottom sheet */}
                          <div className="md:hidden fixed inset-0 z-50 flex items-end">
                            <div
                              className="absolute inset-0 bg-black/40"
                              onClick={() => setMoveTarget(null)}
                            />
                            <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl p-4 max-h-[70vh] overflow-y-auto">
                              <p className="text-sm text-gray-300 mb-3">
                                Move &ldquo;{item.title}&rdquo; to
                              </p>
                              <div className="space-y-1">
                                {categories
                                  .filter((c) => c.id !== item.category_id)
                                  .map((c) => (
                                    <button
                                      key={c.id}
                                      disabled={isMoving}
                                      onClick={() => handleMoveItem(item, c.id)}
                                      className="w-full text-left h-11 px-3 rounded-lg text-sm text-gray-200 bg-white/[0.04] hover:bg-white/[0.1] disabled:opacity-40 transition-colors flex items-center justify-between"
                                    >
                                      <span className="truncate">{c.name}</span>
                                      <span className="text-xs text-gray-500">
                                        {categoryCounts[c.id] || 0}
                                      </span>
                                    </button>
                                  ))}
                              </div>
                            </div>
                          </div>

                          {/* desktop: small dropdown */}
                          <div className="hidden md:block absolute top-9 right-9 w-[180px] max-h-64 overflow-y-auto p-1.5 rounded-xl bg-black/90 border border-white/10 shadow-xl">
                            <p className="text-[11px] text-gray-500 px-2 py-1">
                              Move to...
                            </p>
                            {categories
                              .filter((c) => c.id !== item.category_id)
                              .map((c) => (
                                <button
                                  key={c.id}
                                  disabled={isMoving}
                                  onClick={() => handleMoveItem(item, c.id)}
                                  className="w-full text-left h-8 px-2 rounded-md text-xs text-gray-200 hover:bg-white/[0.1] disabled:opacity-40 transition-colors flex items-center justify-between"
                                >
                                  <span className="truncate">{c.name}</span>
                                  <span className="text-[10px] text-gray-500">
                                    {categoryCounts[c.id] || 0}
                                  </span>
                                </button>
                              ))}
                            {categories.length <= 1 && (
                              <p className="text-[11px] text-gray-500 px-2 py-1">
                                No other lists yet
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── Compact "+" add-to-list control for search result cards ──────────────
// Reuses the same category dropdown UI as AddToListButton, but renders as
// a small circular "+" icon instead of a full pill button.
function AddToListButtonCompact(props: {
  mediaId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  voteAverage: number;
  releaseDate: string | null;
  onChanged?: () => void;
}) {
  const { onChanged, ...rest } = props;

  // preventDefault stops the ancestor <Link> from navigating to the detail
  // page when this control (or anything inside it) is tapped.
  // isMobileCard tells AddToListButton to use centered modals on mobile.
  return (
    <div
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onChanged?.();
      }}
    >
      <AddToListButton {...rest} compact isMobileCard={true} />
    </div>
  );
}

// ── Personal rating badge (private, 1-10) ─────────────────────────────────
function RatingBadge({
  value,
  isOpen,
  onToggle,
  onPick,
}: {
  value?: number;
  isOpen: boolean;
  onToggle: () => void;
  onPick: (v: number) => void;
}) {
  return (
    <div
      className="absolute bottom-2 right-2 z-10"
      onClick={(e) => {
        // stopPropagation alone only blocks React's bubbling — it does NOT
        // stop the native <a> tag (rendered by the parent <Link>) from
        // following its href. preventDefault is required to actually
        // cancel that navigation.
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        onClick={onToggle}
        className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold backdrop-blur-sm transition-colors ${
          value
            ? "bg-amber-500/90 text-black"
            : "bg-black/60 text-white hover:bg-black/80"
        }`}
        aria-label="Rate this"
      >
        {value ?? "★"}
      </button>
      {isOpen && (
        <>
          {/* mobile: fixed bottom sheet */}
          <div
            className="md:hidden fixed inset-0 z-50 flex items-end"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div className="absolute inset-0 bg-black/40" onClick={onToggle} />
            <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl p-4">
              <p className="text-sm text-gray-300 mb-3">Rate this</p>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => onPick(n)}
                    className={`h-10 rounded-md text-sm font-semibold ${value === n ? "bg-amber-500 text-black" : "bg-white/[0.08] text-gray-200"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* desktop: existing absolute popup */}
          <div className="hidden md:grid absolute bottom-9 right-0 grid-cols-5 gap-1 p-2 rounded-xl bg-black/90 border border-white/10 shadow-xl w-[168px]">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => onPick(n)}
                className={`w-7 h-7 rounded-md text-xs font-semibold ${value === n ? "bg-amber-500 text-black" : "bg-white/[0.08] text-gray-200"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Personal watch-progress badge for TV shows ────────────────────────────
// Sits bottom-left on a poster (mirrors RatingBadge on the bottom-right).
// Tapping opens a small season/episode stepper; "Save" upserts the row,
// "Clear" removes it. Numbers aren't validated against TMDB's actual
// episode count — it's just "where I last left off."
function ProgressBadge({
  season,
  episode,
  isOpen,
  onToggle,
  onSave,
  onClear,
}: {
  season?: number;
  episode?: number;
  isOpen: boolean;
  onToggle: () => void;
  onSave: (season: number, episode: number) => void;
  onClear: () => void;
}) {
  const [s, setS] = useState(season ?? 1);
  const [e, setE] = useState(episode ?? 1);

  useEffect(() => {
    if (isOpen) {
      setS(season ?? 1);
      setE(episode ?? 1);
    }
  }, [isOpen, season, episode]);

  return (
    <div
      className="absolute bottom-2 left-2 z-10"
      onClick={(ev) => {
        // Same fix as RatingBadge: preventDefault is required to stop the
        // parent <Link>'s native navigation, stopPropagation alone isn't
        // enough.
        ev.preventDefault();
        ev.stopPropagation();
      }}
    >
      <button
        onClick={onToggle}
        className={`h-7 px-2 rounded-full flex items-center justify-center text-[10px] font-bold backdrop-blur-sm transition-colors ${
          season
            ? "bg-blue-500/90 text-white"
            : "bg-black/60 text-white hover:bg-black/80"
        }`}
      >
        {season ? `S${season} · E${episode}` : "▶ Track"}
      </button>
      {isOpen && (
        <div className="absolute bottom-9 left-0 p-3 rounded-xl bg-black/90 border border-white/10 shadow-xl w-[190px] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-gray-400">Season</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setS((v) => Math.max(1, v - 1))}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                −
              </button>
              <span className="w-6 text-center text-xs text-white">{s}</span>
              <button
                onClick={() => setS((v) => v + 1)}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-gray-400">Episode</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setE((v) => Math.max(1, v - 1))}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                −
              </button>
              <span className="w-6 text-center text-xs text-white">{e}</span>
              <button
                onClick={() => setE((v) => v + 1)}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => onSave(s, e)}
              className="flex-1 h-7 rounded-full text-[11px] font-semibold bg-blue-600 text-white hover:bg-blue-500"
            >
              Save
            </button>
            {season ? (
              <button
                onClick={onClear}
                className="h-7 px-2 rounded-full text-[11px] text-red-400 hover:bg-white/10"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

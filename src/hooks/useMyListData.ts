"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { libraryAPI } from "@/lib/api/library";
import { tmdbAPI } from "@/lib/api/tmdb";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";
import { debounce } from "@/lib/utils";
import { Category, ListItem, WatchProgress, MediaType } from "@/types/library";
import { Movie } from "@/types/movie";
import { TVShow } from "@/types/tv";

export type SearchResult =
  | { type: "movie"; data: Movie }
  | { type: "tv"; data: TVShow };

// Builds a stable key for the personal-ratings map: "movie:603" etc.
export const ratingKey = (mediaType: MediaType, mediaId: number) =>
  `${mediaType}:${mediaId}`;

export function useMyListData() {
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

  const daysUntil = useCallback((dateStr: string) => {
    return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
  }, []);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleMoveItem = async (item: ListItem, targetCategoryId: string) => {
    if (!user || targetCategoryId === item.category_id || isMoving) return;
    setIsMoving(true);
    try {
      await libraryAPI.addToCategory({
        user_id: user.id,
        category_id: targetCategoryId,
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

      setItems((prev) => prev.filter((i) => i.id !== item.id));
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

  return {
    // auth
    user,
    authLoading,
    signInWithGoogle,
    // categories
    categories,
    activeCategoryId,
    setActiveCategoryId,
    isLoadingCategories,
    newCategoryName,
    setNewCategoryName,
    isCreating,
    renamingId,
    setRenamingId,
    renameValue,
    setRenameValue,
    handleCreateCategory,
    handleDeleteCategory,
    handleRename,
    categoryCounts,
    // items
    items,
    sortedItems,
    isLoadingItems,
    handleRemoveItem,
    // mobile UI
    showNewListInput,
    setShowNewListInput,
    categoriesExpanded,
    setCategoriesExpanded,
    mobileListSelectorRef,
    // ratings
    ratings,
    openRatingKey,
    setOpenRatingKey,
    handleSetRating,
    // progress
    progress,
    openProgressId,
    setOpenProgressId,
    handleSetProgress,
    handleClearProgress,
    // upcoming / notifications
    upcomingItems,
    daysUntil,
    notifStatus,
    requestNotificationPermission,
    // move
    moveTarget,
    setMoveTarget,
    isMoving,
    handleMoveItem,
    // search
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    searchError,
    handleItemAdded,
  };
}

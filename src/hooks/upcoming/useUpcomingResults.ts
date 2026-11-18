// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useCallback, useEffect, useRef, useState } from "react";
import { MediaTab, SortValue, TabResultState } from "@/types/upcoming";
import { fetchUpcomingPage } from "../../app/upcoming/actions/upcoming";

const EMPTY_STATE: TabResultState = { items: [], page: 1, hasMore: true };

type UseUpcomingResultsArgs = {
  activeTab: MediaTab;
  searchQuery: string;
  sortBy: SortValue;
  selectedGenres: number[];
  minRating: number;
  yearFrom: string;
  yearTo: string;
  selectedProviderId: string;
};

export function useUpcomingResults({
  activeTab,
  searchQuery,
  sortBy,
  selectedGenres,
  minRating,
  yearFrom,
  yearTo,
  selectedProviderId,
}: UseUpcomingResultsArgs) {
  // Each tab keeps its own results/pagination so switching tabs doesn't
  // discard progress or refetch unnecessarily.
  const [moviesState, setMoviesState] = useState<TabResultState>(EMPTY_STATE);
  const [tvState, setTvState] = useState<TabResultState>(EMPTY_STATE);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = activeTab === "movie" ? moviesState : tvState;
  const setCurrentState = activeTab === "movie" ? setMoviesState : setTvState;

  const fetchPage = useCallback(
    async (pageNum: number, replace: boolean) => {
      if (pageNum === 1) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      const {
        success,
        items,
        error: errMsg,
      } = await fetchUpcomingPage({
        activeTab,
        pageNum,
        searchQuery,
        sortBy,
        selectedGenres,
        selectedProviderId,
        yearFrom,
        yearTo,
        minRating,
      });

      if (success) {
        setCurrentState((prev) => ({
          items: replace ? items : [...prev.items, ...items],
          page: pageNum,
          hasMore: items.length > 0,
        }));
        setError(null);
      } else {
        setError(errMsg || "Could not load titles");
        if (replace) {
          setCurrentState((prev) => ({ ...prev, items: [], hasMore: false }));
        }
      }
      setIsLoading(false);
      setIsLoadingMore(false);
    },
    [
      activeTab,
      searchQuery,
      sortBy,
      selectedGenres,
      minRating,
      yearFrom,
      yearTo,
      selectedProviderId,
      setCurrentState,
    ],
  );

  // Refetch page 1 whenever tab, search, filters, or sort change.
  useEffect(() => {
    setCurrentState((prev) => ({ ...prev, items: [], page: 1, hasMore: true }));
    fetchPage(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeTab,
    searchQuery,
    sortBy,
    selectedGenres,
    minRating,
    yearFrom,
    yearTo,
    selectedProviderId,
  ]);

  // ── Infinite scroll ───────────────────────────────────────
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!current.hasMore || isLoading || isLoadingMore) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPage(current.page + 1, false);
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [current.hasMore, current.page, isLoading, isLoadingMore, fetchPage]);

  const resetTabState = useCallback(() => {
    setMoviesState(EMPTY_STATE);
    setTvState(EMPTY_STATE);
  }, []);

  return {
    current,
    isLoading,
    isLoadingMore,
    error,
    sentinelRef,
    resetTabState,
  };
}

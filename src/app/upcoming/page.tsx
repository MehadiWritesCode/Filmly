"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useState } from "react";
import Header from "@/components/common/Header";
import MediaTabs from "@/components/upcoming/MediaTabs";
import UpcomingSearchBar from "@/components/upcoming/UpcomingSearchBar";
import MobileFilterTrigger from "@/components/upcoming/MobileFilterTrigger";
import MobileFilterSheet from "@/components/upcoming/MobileFilterSheet";
import DesktopFilterBar from "@/components/upcoming/DesktopFilterBar";
import UpcomingResults from "@/components/upcoming/UpcomingResults";
import { useUpcomingFilters } from "@/hooks/upcoming/useUpcomingFilters";
import { useUpcomingSearch } from "@/hooks/upcoming/useUpcomingSearch";
import { useUpcomingGenres } from "@/hooks/upcoming/useUpcomingGenres";
import { useUpcomingResults } from "@/hooks/upcoming/useUpcomingResults";
import {
  COMPANIES,
  NETWORKS,
  SORT_OPTIONS,
  SORT_SUBTITLES,
} from "@/constants/upcoming";
import { MediaTab } from "@/types/upcoming";

export default function UpcomingPage() {
  const [activeTab, setActiveTab] = useState<MediaTab>("movie");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const search = useUpcomingSearch();
  const filters = useUpcomingFilters();
  const { genres } = useUpcomingGenres(activeTab);

  const providerOptions = activeTab === "movie" ? COMPANIES : NETWORKS;
  const providerLabel = activeTab === "movie" ? "Studio" : "Network";

  const { current, isLoading, isLoadingMore, error, sentinelRef } =
    useUpcomingResults({
      activeTab,
      searchQuery: search.searchQuery,
      sortBy: filters.sortBy,
      selectedGenres: filters.selectedGenres,
      minRating: filters.minRating,
      yearFrom: filters.yearFrom,
      yearTo: filters.yearTo,
      selectedProviderId: filters.selectedProviderId,
    });

  const handleTabChange = (tab: MediaTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    search.resetSearch();
    filters.clearFilters();
  };

  const title = search.isSearching
    ? "Search results"
    : SORT_OPTIONS.find((s) => s.value === filters.sortBy)?.label ||
      "Coming Soon";
  const subtitle = search.isSearching
    ? `Showing matches for "${search.searchQuery.trim()}"`
    : SORT_SUBTITLES[filters.sortBy];

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <MediaTabs activeTab={activeTab} onChange={handleTabChange} />

        <UpcomingSearchBar
          activeTab={activeTab}
          searchInput={search.searchInput}
          onChangeInput={search.setSearchInput}
          onClear={search.resetSearch}
        />

        <MobileFilterTrigger
          isSearching={search.isSearching}
          activeFilterCount={filters.activeFilterCount}
          onOpen={() => setShowMobileFilters(true)}
        />

        <DesktopFilterBar
          filters={filters}
          genres={genres}
          providerOptions={providerOptions}
          providerLabel={providerLabel}
          isSearching={search.isSearching}
        />

        {showMobileFilters && (
          <MobileFilterSheet
            filters={filters}
            genres={genres}
            providerOptions={providerOptions}
            providerLabel={providerLabel}
            onClose={() => setShowMobileFilters(false)}
          />
        )}

        <UpcomingResults
          items={current.items}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          hasMore={current.hasMore}
          error={error}
          isSearching={search.isSearching}
          hasActiveFilters={filters.hasActiveFilters}
          onClearFilters={filters.clearFilters}
          title={title}
          subtitle={subtitle}
          sentinelRef={sentinelRef}
        />
      </div>
    </div>
  );
}

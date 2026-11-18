/*
 * Filmly - Movie & TV Show Discovery Application
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * Licensed under GNU AGPL-3.0-only.
 * See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

"use client";
import { useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import HomeHero from "@/components/homepage/HomeHero";
import HomeTabsAndFilters from "@/components/homepage/HomeTabsAndFilters";
import HomeContent from "@/components/homepage/HomeContent";
import HomeFooter from "@/components/homepage/HomeFooter";
import { useHomeData } from "@/hooks/useHomeData";

export default function Home() {
  const router = useRouter();
  const {
    activeTab,
    setActiveTab,
    selectedGenres,
    sortBy,
    setSortBy,
    toggleGenre,
    clearFilters,
    currentGenres,
    sortMenuOpen,
    setSortMenuOpen,
    sortMenuRef,
    displayedMovies,
    displayedTVShows,
    trendingLoading,
    heroMovie,
    isLoadingMore,
    hasMoreMovies,
    hasMoreTV,
    observerTarget,
  } = useHomeData();

  const handleSearch = (query: string) => {
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const sectionPad = "max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-8 md:py-12";

  return (
    <div className="min-h-screen">
      <Header />

      <HomeHero
        heroMovie={heroMovie}
        trendingLoading={trendingLoading}
        onSearch={handleSearch}
        sectionPad={sectionPad}
      />

      <div className="bg-gradient-to-b from-black via-black to-black">
        <HomeTabsAndFilters
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortMenuOpen={sortMenuOpen}
          setSortMenuOpen={setSortMenuOpen}
          sortMenuRef={sortMenuRef}
          selectedGenres={selectedGenres}
          toggleGenre={toggleGenre}
          clearFilters={clearFilters}
          currentGenres={currentGenres}
          displayedCount={
            activeTab === "movies"
              ? displayedMovies.length
              : displayedTVShows.length
          }
          sectionPad={sectionPad}
        />

        <HomeContent
          activeTab={activeTab}
          displayedMovies={displayedMovies}
          displayedTVShows={displayedTVShows}
          selectedGenres={selectedGenres}
          sortBy={sortBy}
          hasMoreMovies={hasMoreMovies}
          hasMoreTV={hasMoreTV}
          isLoadingMore={isLoadingMore}
          observerTarget={observerTarget}
          sectionPad={sectionPad}
        />

        <HomeFooter sectionPad={sectionPad} />
      </div>
    </div>
  );
}

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useEffect, useState } from "react";
import { SortValue } from "@/types/upcoming";

export function useUpcomingFilters() {
  const [sortBy, setSortBy] = useState<SortValue>("popularity.desc");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [yearFromInput, setYearFromInput] = useState("");
  const [yearToInput, setYearToInput] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [selectedProviderId, setSelectedProviderId] = useState<string>("");

  useEffect(() => {
    const t = setTimeout(() => setYearFrom(yearFromInput.trim()), 500);
    return () => clearTimeout(t);
  }, [yearFromInput]);

  useEffect(() => {
    const t = setTimeout(() => setYearTo(yearToInput.trim()), 500);
    return () => clearTimeout(t);
  }, [yearToInput]);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
  };

  const hasActiveFilters =
    selectedGenres.length > 0 ||
    minRating > 0 ||
    yearFrom !== "" ||
    yearTo !== "" ||
    selectedProviderId !== "" ||
    sortBy !== "popularity.desc";

  const activeFilterCount =
    selectedGenres.length +
    (minRating > 0 ? 1 : 0) +
    (yearFrom !== "" || yearTo !== "" ? 1 : 0) +
    (selectedProviderId !== "" ? 1 : 0) +
    (sortBy !== "popularity.desc" ? 1 : 0);

  const clearFilters = () => {
    setSortBy("popularity.desc");
    setSelectedGenres([]);
    setMinRating(0);
    setYearFromInput("");
    setYearToInput("");
    setYearFrom("");
    setYearTo("");
    setSelectedProviderId("");
  };

  return {
    sortBy,
    setSortBy,
    selectedGenres,
    setSelectedGenres,
    toggleGenre,
    minRating,
    setMinRating,
    yearFromInput,
    setYearFromInput,
    yearToInput,
    setYearToInput,
    yearFrom,
    yearTo,
    selectedProviderId,
    setSelectedProviderId,
    hasActiveFilters,
    activeFilterCount,
    clearFilters,
  };
}

export type UpcomingFilters = ReturnType<typeof useUpcomingFilters>;

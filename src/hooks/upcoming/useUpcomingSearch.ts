import { useEffect, useMemo, useState } from "react";
import { debounce } from "@/lib/utils";

export function useUpcomingSearch() {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const isSearching = searchQuery.trim().length > 0;

  const debouncedSetQuery = useMemo(
    () => debounce((q: string) => setSearchQuery(q), 400),
    [],
  );

  useEffect(() => {
    debouncedSetQuery(searchInput);
  }, [searchInput, debouncedSetQuery]);

  const resetSearch = () => {
    setSearchInput("");
    setSearchQuery("");
  };

  return {
    searchInput,
    setSearchInput,
    searchQuery,
    isSearching,
    resetSearch,
  };
}

export type UpcomingSearch = ReturnType<typeof useUpcomingSearch>;

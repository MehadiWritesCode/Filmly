// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useEffect, useState } from "react";
import { tmdbTVAPI } from "@/lib/api/tmdb-tv";
import { TVShowDetail } from "@/types/tv";

export function useTVDetails(tvId: number) {
  const [show, setShow] = useState<TVShowDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  return { show, isLoading, error };
}

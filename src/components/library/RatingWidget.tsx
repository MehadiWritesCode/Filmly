"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { libraryAPI } from "@/lib/api/library";
import { MediaType } from "@/types/library";

interface RatingWidgetProps {
  mediaId: number;
  mediaType: MediaType;
}

export default function RatingWidget({
  mediaId,
  mediaType,
}: RatingWidgetProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await libraryAPI.getRating(user.id, mediaId, mediaType);
      if (!cancelled) {
        setRating(data?.rating ?? null);
        setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, mediaId, mediaType]);

  const handleRate = async (value: number) => {
    if (!user || isSaving) return;
    setIsSaving(true);
    const newValue = rating === value ? null : value; // same star again clears rating
    if (newValue === null) {
      await libraryAPI.deleteRating(user.id, mediaId, mediaType);
    } else {
      await libraryAPI.setRating(user.id, mediaId, mediaType, newValue);
    }
    setRating(newValue);
    setIsSaving(false);
  };

  if (!user) {
    return <p className="text-sm text-gray-500">Sign in to rate this title</p>;
  }

  if (isLoading) {
    return <div className="h-6 w-48 rounded bg-white/[0.06] animate-pulse" />;
  }

  const displayValue = hoverRating ?? rating ?? 0;

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex items-center gap-0.5"
        onMouseLeave={() => setHoverRating(null)}
      >
        {Array.from({ length: 10 }).map((_, i) => {
          const value = i + 1;
          const filled = value <= displayValue;
          return (
            <button
              key={value}
              type="button"
              disabled={isSaving}
              onMouseEnter={() => setHoverRating(value)}
              onClick={() => handleRate(value)}
              aria-label={`Rate ${value} out of 10`}
              className="text-lg leading-none transition-transform hover:scale-125 disabled:opacity-50"
            >
              <span className={filled ? "text-amber-400" : "text-gray-600"}>
                ★
              </span>
            </button>
          );
        })}
      </div>
      {rating !== null && (
        <span className="text-sm font-semibold text-amber-300">
          {rating}/10
        </span>
      )}
    </div>
  );
}

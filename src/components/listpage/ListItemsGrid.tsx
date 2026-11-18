"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Link from "next/link";
import Image from "next/image";
import { Category, ListItem } from "@/types/library";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";
import { ratingKey } from "@/hooks/useMyListData";
import RatingBadge from "./RatingBadge";
import ProgressBadge from "./ProgressBadge";
import MoveToListPicker from "./MoveToListPicker";

interface ListItemsGridProps {
  isLoadingItems: boolean;
  items: ListItem[];
  sortedItems: ListItem[];
  categories: Category[];
  categoryCounts: Record<string, number>;
  ratings: Record<string, number>;
  openRatingKey: string | null;
  setOpenRatingKey: (
    key: string | null | ((prev: string | null) => string | null),
  ) => void;
  handleSetRating: (
    mediaType: "movie" | "tv",
    mediaId: number,
    value: number,
  ) => void;
  progress: Record<number, { current_season: number; current_episode: number }>;
  openProgressId: number | null;
  setOpenProgressId: (
    id: number | null | ((prev: number | null) => number | null),
  ) => void;
  handleSetProgress: (mediaId: number, season: number, episode: number) => void;
  handleClearProgress: (mediaId: number) => void;
  handleRemoveItem: (item: ListItem) => void;
  moveTarget: ListItem | null;
  setMoveTarget: (
    item: ListItem | null | ((prev: ListItem | null) => ListItem | null),
  ) => void;
  isMoving: boolean;
  handleMoveItem: (item: ListItem, targetCategoryId: string) => void;
}

export default function ListItemsGrid({
  isLoadingItems,
  items,
  sortedItems,
  categories,
  categoryCounts,
  ratings,
  openRatingKey,
  setOpenRatingKey,
  handleSetRating,
  progress,
  openProgressId,
  setOpenProgressId,
  handleSetProgress,
  handleClearProgress,
  handleRemoveItem,
  moveTarget,
  setMoveTarget,
  isMoving,
  handleMoveItem,
}: ListItemsGridProps) {
  if (isLoadingItems) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="h-[300px] rounded-2xl bg-white/[0.06] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="text-6xl mb-4">🎬</div>
        <p className="text-xl text-gray-400">
          {categories.length === 0
            ? "Create a list to get started"
            : "This list is empty — search above to add titles"}
        </p>
      </div>
    );
  }

  return (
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
                    setOpenRatingKey((prev) => (prev === rKey ? null : rKey))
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
                    onSave={(s, e) => handleSetProgress(item.media_id, s, e)}
                    onClear={() => handleClearProgress(item.media_id)}
                  />
                )}
              </div>
              <p className="text-sm font-medium mt-2 truncate">{item.title}</p>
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
                setMoveTarget((prev) => (prev?.id === item.id ? null : item));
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
              <MoveToListPicker
                item={item}
                categories={categories}
                categoryCounts={categoryCounts}
                isMoving={isMoving}
                onMove={handleMoveItem}
                onClose={() => setMoveTarget(null)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

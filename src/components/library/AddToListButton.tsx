"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { libraryAPI } from "@/lib/api/library";
import { Category, MediaType } from "@/types/library";

interface AddToListButtonProps {
  mediaId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  voteAverage: number;
  releaseDate: string | null;
  compact?: boolean;
  // When true, the picker renders as a bottom sheet on small screens
  // instead of an anchored popover. Anchored popovers over a 2-3 col
  // poster grid on mobile either clip against the viewport edge or get
  // squeezed unreadable — a sheet is the correct pattern there, not a bug
  // to hide. On desktop this prop has no effect.
  isMobileCard?: boolean;
}

const MOBILE_BREAKPOINT = 768;

export default function AddToListButton({
  mediaId,
  mediaType,
  title,
  posterPath,
  voteAverage,
  releaseDate,
  compact = false,
  isMobileCard = false,
}: AddToListButtonProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Anchored-popover placement, computed relative to the trigger button
  // and clamped to stay inside the viewport (fixes off-screen clipping
  // near grid edges — this is what was causing the "modal jumps to a
  // weird spot" behavior).
  const [panelStyle, setPanelStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    const check = () => setIsSmallScreen(window.innerWidth < MOBILE_BREAKPOINT);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const useSheet = isMobileCard && isSmallScreen;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        panelRef.current &&
        !panelRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on Escape, and re-clamp position on resize/scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const PANEL_WIDTH = 256; // w-64
  const PANEL_MAX_HEIGHT = 320;
  const GUTTER = 8;

  const computePosition = () => {
    if (useSheet || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Horizontal: default to left-aligned with trigger, flip to
    // right-aligned if it would overflow the right edge, then clamp.
    let left = rect.left;
    if (left + PANEL_WIDTH + GUTTER > vw) {
      left = rect.right - PANEL_WIDTH;
    }
    left = Math.max(GUTTER, Math.min(left, vw - PANEL_WIDTH - GUTTER));

    // Vertical: default below the trigger, flip above if not enough
    // room below (this is the fix for panels near the bottom of a
    // scrolled grid getting cut off or forced into a full-screen layout).
    const spaceBelow = vh - rect.bottom - GUTTER;
    const spaceAbove = rect.top - GUTTER;
    const openUpward = spaceBelow < PANEL_MAX_HEIGHT && spaceAbove > spaceBelow;

    const top = openUpward ? undefined : rect.bottom + GUTTER;
    const bottom = openUpward ? vh - rect.top + GUTTER : undefined;
    const maxHeight = Math.min(
      PANEL_MAX_HEIGHT,
      openUpward ? spaceAbove : spaceBelow,
    );

    setPanelStyle({
      position: "fixed",
      left,
      top,
      bottom,
      maxHeight,
      width: PANEL_WIDTH,
    });
  };

  useLayoutEffect(() => {
    if (!isOpen || useSheet) return;
    computePosition();
    window.addEventListener("resize", computePosition);
    window.addEventListener("scroll", computePosition, true);
    return () => {
      window.removeEventListener("resize", computePosition);
      window.removeEventListener("scroll", computePosition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, useSheet]);

  const loadData = async () => {
    if (!user) return;
    setIsLoading(true);
    const [{ data: cats }, { data: memberships }] = await Promise.all([
      libraryAPI.getCategories(user.id),
      libraryAPI.getCategoriesForMedia(user.id, mediaId, mediaType),
    ]);
    setCategories(cats || []);
    setSelectedIds(new Set((memberships || []).map((m) => m.category_id)));
    setIsLoading(false);
  };

  const handleToggleOpen = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const next = !isOpen;
    setIsOpen(next);
    if (next) loadData();
  };

  // One click = immediate add or remove, optimistic UI, no confirm step.
  const toggleCategory = async (categoryId: string) => {
    if (!user || pendingIds.has(categoryId)) return;
    const isSelected = selectedIds.has(categoryId);

    setPendingIds((p) => new Set(p).add(categoryId));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      isSelected ? next.delete(categoryId) : next.add(categoryId);
      return next;
    });

    try {
      if (isSelected) {
        await libraryAPI.removeFromCategory(categoryId, mediaId, mediaType);
      } else {
        await libraryAPI.addToCategory({
          user_id: user.id,
          category_id: categoryId,
          media_id: mediaId,
          media_type: mediaType,
          title,
          poster_path: posterPath,
          vote_average: voteAverage,
          release_date: releaseDate,
        });
      }
    } catch {
      // Roll back optimistic update on failure.
      setSelectedIds((prev) => {
        const next = new Set(prev);
        isSelected ? next.add(categoryId) : next.delete(categoryId);
        return next;
      });
    } finally {
      setPendingIds((p) => {
        const next = new Set(p);
        next.delete(categoryId);
        return next;
      });
    }
  };

  const handleCreateCategory = async () => {
    if (!user || !newCategoryName.trim() || isCreating) return;
    setIsCreating(true);
    const { data } = await libraryAPI.createCategory(
      user.id,
      newCategoryName.trim(),
    );
    if (data) {
      setCategories((prev) => [...prev, data]);
      setNewCategoryName("");
    }
    setIsCreating(false);
  };

  if (!user) {
    return (
      <button
        disabled
        title="Sign in to save titles to a list"
        className={
          compact
            ? "w-7 h-7 flex items-center justify-center rounded-full text-sm text-gray-500 bg-white/[0.05] border border-white/10 cursor-not-allowed"
            : "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-gray-400 bg-white/[0.05] border border-white/10 cursor-not-allowed"
        }
      >
        {compact ? "+" : "+ Add to List"}
      </button>
    );
  }

  const listBody = (
    <>
      <div className="p-3 max-h-64 overflow-y-auto">
        {isLoading ? (
          <div className="py-6 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
          </div>
        ) : categories.length === 0 ? (
          <p className="text-sm text-gray-400 px-1 py-2">
            No lists yet — create one below
          </p>
        ) : (
          categories.map((cat) => {
            const checked = selectedIds.has(cat.id);
            const pending = pendingIds.has(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                disabled={pending}
                className="w-full flex items-center gap-3 px-2 py-2.5 rounded-lg text-left hover:bg-white/5 active:bg-white/10 transition-colors disabled:opacity-60"
              >
                <span
                  className={`flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center text-xs transition-colors ${
                    checked
                      ? "bg-violet-600 border-violet-500 text-white"
                      : "border-white/20 text-transparent"
                  }`}
                >
                  {pending ? (
                    <span className="w-2.5 h-2.5 border-[1.5px] border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    "✓"
                  )}
                </span>
                <span className="text-sm text-gray-200 truncate flex-1">
                  {cat.name}
                </span>
                {checked && !pending && (
                  <span className="text-[10px] text-violet-300 flex-shrink-0">
                    Added
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-white/10 flex items-center gap-2 flex-shrink-0">
        <input
          type="text"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreateCategory()}
          placeholder="New list name..."
          className="flex-1 min-w-0 bg-white/[0.06] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
        />
        <button
          onClick={handleCreateCategory}
          disabled={isCreating || !newCategoryName.trim()}
          className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40 transition-colors flex-shrink-0"
        >
          Add
        </button>
      </div>
    </>
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        onClick={handleToggleOpen}
        className={
          compact
            ? `w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-full text-sm font-bold transition-colors ${
                selectedIds.size > 0
                  ? "bg-violet-600 text-white"
                  : "bg-white/[0.1] border border-white/20 text-white hover:bg-white/20"
              }`
            : `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                selectedIds.size > 0
                  ? "bg-violet-600/30 border border-violet-500/40 text-white"
                  : "bg-white/[0.08] border border-white/[0.12] text-white hover:bg-white/[0.14]"
              }`
        }
      >
        {compact
          ? selectedIds.size > 0
            ? "✓"
            : "+"
          : selectedIds.size > 0
            ? `✓ In ${selectedIds.size} list${selectedIds.size > 1 ? "s" : ""}`
            : "+ Add to List"}
      </button>

      {isOpen && !useSheet && (
        <div
          ref={panelRef}
          style={panelStyle}
          className="rounded-2xl overflow-hidden z-50 shadow-2xl bg-[rgba(15,15,30,0.98)] backdrop-blur-xl border border-white/10 flex flex-col"
        >
          {listBody}
        </div>
      )}

      {isOpen && useSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end"
          onClick={() => setIsOpen(false)}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div
            ref={panelRef}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full bg-[rgba(15,15,30,0.98)] border-t border-white/10 rounded-t-2xl overflow-hidden flex flex-col max-h-[70vh] animate-[slideUp_0.2s_ease-out]"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 flex-shrink-0">
              <span className="text-sm font-semibold text-gray-200 truncate pr-2">
                {title}
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col overflow-y-auto">{listBody}</div>
          </div>
        </div>
      )}
    </div>
  );
}

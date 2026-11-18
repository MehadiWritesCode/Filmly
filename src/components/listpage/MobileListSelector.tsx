"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { RefObject } from "react";
import { Category } from "@/types/library";

interface MobileListSelectorProps {
  mobileListSelectorRef: RefObject<HTMLDivElement | null>;
  categoriesExpanded: boolean;
  setCategoriesExpanded: (v: boolean | ((prev: boolean) => boolean)) => void;
  activeCategoryName: string;
  activeCategoryCount: number;
  isLoadingCategories: boolean;
  categories: Category[];
  activeCategoryId: string | null;
  setActiveCategoryId: (id: string) => void;
  categoryCounts: Record<string, number>;
  renamingId: string | null;
  setRenamingId: (id: string | null) => void;
  renameValue: string;
  setRenameValue: (v: string) => void;
  handleRename: (categoryId: string) => void;
  handleDeleteCategory: (categoryId: string) => void;
  newCategoryName: string;
  setNewCategoryName: (v: string) => void;
  handleCreateCategory: () => void;
  isCreating: boolean;
}

export default function MobileListSelector({
  mobileListSelectorRef,
  categoriesExpanded,
  setCategoriesExpanded,
  activeCategoryName,
  activeCategoryCount,
  isLoadingCategories,
  categories,
  activeCategoryId,
  setActiveCategoryId,
  categoryCounts,
  renamingId,
  setRenamingId,
  renameValue,
  setRenameValue,
  handleRename,
  handleDeleteCategory,
  newCategoryName,
  setNewCategoryName,
  handleCreateCategory,
  isCreating,
}: MobileListSelectorProps) {
  return (
    <div
      ref={mobileListSelectorRef}
      className="md:hidden mb-8 relative inline-block"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => setCategoriesExpanded((v) => !v)}
        className="inline-flex items-center gap-2 h-9 pl-4 pr-3 rounded-full bg-white/[0.06] border border-white/10 text-sm font-semibold max-w-[70vw]"
      >
        <span className="truncate">{activeCategoryName}</span>
        <span className="text-xs text-gray-400">{activeCategoryCount}</span>
        <svg
          className={`w-3.5 h-3.5 text-gray-400 flex-shrink-0 transition-transform ${
            categoriesExpanded ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {categoriesExpanded && (
        // FIXED: Use fixed positioning for mobile to center on viewport,
        // not absolute positioning which breaks with scaled parents
        <div className="fixed inset-0 md:hidden z-50 flex items-end">
          {/* Overlay to close on tap */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setCategoriesExpanded(false)}
          />

          {/* Modal panel slides up from bottom */}
          <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl overflow-hidden flex flex-col max-h-[80vh]">
            {/* Scrollable list of categories */}
            <div className="overflow-y-auto overscroll-contain divide-y divide-white/[0.06] flex-1">
              {isLoadingCategories ? (
                <div className="p-3 space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-9 rounded-lg bg-white/[0.06] animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center border-b border-white/[0.06] last:border-b-0"
                  >
                    {renamingId === cat.id ? (
                      <input
                        autoFocus
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={() => handleRename(cat.id)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleRename(cat.id)
                        }
                        className="flex-1 h-11 px-4 text-sm bg-transparent text-white focus:outline-none"
                      />
                    ) : (
                      <button
                        onClick={() => {
                          setActiveCategoryId(cat.id);
                          setCategoriesExpanded(false);
                        }}
                        className={`flex-1 text-left h-11 px-4 text-sm truncate font-medium flex items-center gap-2 ${
                          activeCategoryId === cat.id
                            ? "text-violet-400"
                            : "text-gray-200"
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        <span className="text-xs text-gray-500 flex-shrink-0">
                          {categoryCounts[cat.id] || 0}
                        </span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setRenamingId(cat.id);
                        setRenameValue(cat.name);
                      }}
                      className="w-10 h-11 flex-shrink-0 flex items-center justify-center text-gray-500"
                      aria-label="Rename list"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="w-10 h-11 flex-shrink-0 flex items-center justify-center text-red-400"
                      aria-label="Delete list"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Pinned footer — always visible at bottom */}
            <div className="flex items-center gap-2 p-3 border-t border-white/[0.06] bg-black/95 flex-shrink-0">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateCategory()}
                placeholder="New list..."
                className="flex-1 h-9 px-3 rounded-full text-sm bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
              />
              <button
                onClick={handleCreateCategory}
                disabled={isCreating || !newCategoryName.trim()}
                className="h-9 px-4 rounded-full text-sm font-semibold bg-violet-600 text-white disabled:opacity-40 transition-colors flex-shrink-0"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

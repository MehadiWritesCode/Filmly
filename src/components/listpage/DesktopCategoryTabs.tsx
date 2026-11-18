"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { Category } from "@/types/library";

interface DesktopCategoryTabsProps {
  categories: Category[];
  isLoadingCategories: boolean;
  activeCategoryId: string | null;
  setActiveCategoryId: (id: string) => void;
  categoryCounts: Record<string, number>;
  renamingId: string | null;
  setRenamingId: (id: string | null) => void;
  renameValue: string;
  setRenameValue: (v: string) => void;
  handleRename: (categoryId: string) => void;
  handleDeleteCategory: (categoryId: string) => void;
  showNewListInput: boolean;
  setShowNewListInput: (v: boolean) => void;
  newCategoryName: string;
  setNewCategoryName: (v: string) => void;
  handleCreateCategory: () => void;
  isCreating: boolean;
}

export default function DesktopCategoryTabs({
  categories,
  isLoadingCategories,
  activeCategoryId,
  setActiveCategoryId,
  categoryCounts,
  renamingId,
  setRenamingId,
  renameValue,
  setRenameValue,
  handleRename,
  handleDeleteCategory,
  showNewListInput,
  setShowNewListInput,
  newCategoryName,
  setNewCategoryName,
  handleCreateCategory,
  isCreating,
}: DesktopCategoryTabsProps) {
  return (
    <>
      <div className="hidden md:flex flex-wrap items-center gap-2 mb-8">
        {isLoadingCategories ? (
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-9 w-24 rounded-full bg-white/[0.06] animate-pulse"
              />
            ))}
          </div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="group relative">
              {renamingId === cat.id ? (
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={() => handleRename(cat.id)}
                  onKeyDown={(e) => e.key === "Enter" && handleRename(cat.id)}
                  className="h-9 px-4 rounded-full text-sm bg-white/[0.1] border border-violet-500/50 text-white focus:outline-none"
                />
              ) : (
                <button
                  onClick={() => setActiveCategoryId(cat.id)}
                  onDoubleClick={() => {
                    setRenamingId(cat.id);
                    setRenameValue(cat.name);
                  }}
                  className={`h-9 px-4 rounded-full text-sm font-semibold transition-colors ${
                    activeCategoryId === cat.id
                      ? "bg-violet-600 text-white"
                      : "bg-white/[0.06] border border-white/10 text-gray-300 hover:bg-white/[0.1]"
                  }`}
                >
                  {cat.name}
                  <span
                    className={`ml-1.5 text-xs ${
                      activeCategoryId === cat.id
                        ? "text-white/70"
                        : "text-gray-500"
                    }`}
                  >
                    {categoryCounts[cat.id] || 0}
                  </span>
                </button>
              )}
              {activeCategoryId === cat.id && renamingId !== cat.id && (
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500/80 hover:bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Delete list"
                >
                  ✕
                </button>
              )}
            </div>
          ))
        )}

        {/* Compact "+" new-list control */}
        <div className="flex items-center gap-1.5">
          {showNewListInput ? (
            <>
              <input
                autoFocus
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateCategory()}
                onBlur={() =>
                  !newCategoryName.trim() && setShowNewListInput(false)
                }
                placeholder="List name..."
                className="h-9 w-32 px-3 rounded-full text-sm bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
              />
              <button
                onClick={handleCreateCategory}
                disabled={isCreating || !newCategoryName.trim()}
                className="h-9 w-9 flex-shrink-0 rounded-full text-sm font-semibold bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-40 transition-colors"
              >
                ✓
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowNewListInput(true)}
              className="h-9 w-9 flex-shrink-0 flex items-center justify-center rounded-full text-sm font-semibold bg-white/[0.08] border border-white/[0.12] text-white hover:bg-white/[0.14] transition-colors"
              aria-label="New list"
            >
              +
            </button>
          )}
        </div>
      </div>

      <p className="hidden md:block text-xs text-gray-500 -mt-6 mb-8">
        Tip: double-click a list name to rename it.
      </p>
    </>
  );
}

"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { Category, ListItem } from "@/types/library";

interface MoveToListPickerProps {
  item: ListItem;
  categories: Category[];
  categoryCounts: Record<string, number>;
  isMoving: boolean;
  onMove: (item: ListItem, targetCategoryId: string) => void;
  onClose: () => void;
}

export default function MoveToListPicker({
  item,
  categories,
  categoryCounts,
  isMoving,
  onMove,
  onClose,
}: MoveToListPickerProps) {
  return (
    <div
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {/* mobile: bottom sheet */}
      <div className="md:hidden fixed inset-0 z-50 flex items-end">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />
        <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl p-4 max-h-[70vh] overflow-y-auto">
          <p className="text-sm text-gray-300 mb-3">
            Move &ldquo;{item.title}&rdquo; to
          </p>
          <div className="space-y-1">
            {categories
              .filter((c) => c.id !== item.category_id)
              .map((c) => (
                <button
                  key={c.id}
                  disabled={isMoving}
                  onClick={() => onMove(item, c.id)}
                  className="w-full text-left h-11 px-3 rounded-lg text-sm text-gray-200 bg-white/[0.04] hover:bg-white/[0.1] disabled:opacity-40 transition-colors flex items-center justify-between"
                >
                  <span className="truncate">{c.name}</span>
                  <span className="text-xs text-gray-500">
                    {categoryCounts[c.id] || 0}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* desktop: small dropdown */}
      <div className="hidden md:block absolute top-9 right-9 w-[180px] max-h-64 overflow-y-auto p-1.5 rounded-xl bg-black/90 border border-white/10 shadow-xl">
        <p className="text-[11px] text-gray-500 px-2 py-1">Move to...</p>
        {categories
          .filter((c) => c.id !== item.category_id)
          .map((c) => (
            <button
              key={c.id}
              disabled={isMoving}
              onClick={() => onMove(item, c.id)}
              className="w-full text-left h-8 px-2 rounded-md text-xs text-gray-200 hover:bg-white/[0.1] disabled:opacity-40 transition-colors flex items-center justify-between"
            >
              <span className="truncate">{c.name}</span>
              <span className="text-[10px] text-gray-500">
                {categoryCounts[c.id] || 0}
              </span>
            </button>
          ))}
        {categories.length <= 1 && (
          <p className="text-[11px] text-gray-500 px-2 py-1">
            No other lists yet
          </p>
        )}
      </div>
    </div>
  );
}

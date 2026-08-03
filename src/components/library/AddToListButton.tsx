"use client";

import { useEffect, useRef, useState } from "react";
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
}

export default function AddToListButton({
  mediaId,
  mediaType,
  title,
  posterPath,
  voteAverage,
  releaseDate,
  compact = false,
}: AddToListButtonProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

  const handleToggleOpen = () => {
    if (!user) return;
    const next = !isOpen;
    setIsOpen(next);
    if (next) loadData();
  };

  const toggleCategory = async (categoryId: string) => {
    if (!user) return;
    const isSelected = selectedIds.has(categoryId);
    const next = new Set(selectedIds);

    if (isSelected) {
      next.delete(categoryId);
      setSelectedIds(next);
      await libraryAPI.removeFromCategory(categoryId, mediaId, mediaType);
    } else {
      next.add(categoryId);
      setSelectedIds(next);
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

  return (
    <div ref={containerRef} className="relative">
      <button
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

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 rounded-2xl overflow-hidden z-50 shadow-2xl bg-[rgba(15,15,30,0.98)] backdrop-blur-xl border border-white/10">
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
              categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className="w-full flex items-center gap-3 px-2 py-2 rounded-lg text-left hover:bg-white/5 transition-colors"
                >
                  <span
                    className={`flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center text-xs ${
                      selectedIds.has(cat.id)
                        ? "bg-violet-600 border-violet-500 text-white"
                        : "border-white/20 text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  <span className="text-sm text-gray-200 truncate">
                    {cat.name}
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="p-3 border-t border-white/10 flex items-center gap-2">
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
              className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40 transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/common/Header";
import { useAuth } from "@/contexts/AuthContext";
import { libraryAPI } from "@/lib/api/library";
import { Category, ListItem } from "@/types/library";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";

export default function MyListPage() {
  const { user, isLoading: authLoading, signInWithGoogle } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [items, setItems] = useState<ListItem[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const loadCategories = useCallback(async () => {
    if (!user) return;
    setIsLoadingCategories(true);
    const { data } = await libraryAPI.getCategories(user.id);
    setCategories(data || []);
    if (data && data.length > 0 && !activeCategoryId) {
      setActiveCategoryId(data[0].id);
    }
    setIsLoadingCategories(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (user) loadCategories();
  }, [user, loadCategories]);

  const loadItems = useCallback(async (categoryId: string) => {
    setIsLoadingItems(true);
    const { data } = await libraryAPI.getItemsByCategory(categoryId);
    setItems(data || []);
    setIsLoadingItems(false);
  }, []);

  useEffect(() => {
    if (activeCategoryId) loadItems(activeCategoryId);
  }, [activeCategoryId, loadItems]);

  const handleCreateCategory = async () => {
    if (!user || !newCategoryName.trim() || isCreating) return;
    setIsCreating(true);
    const { data } = await libraryAPI.createCategory(
      user.id,
      newCategoryName.trim(),
    );
    if (data) {
      setCategories((prev) => [...prev, data]);
      setActiveCategoryId(data.id);
      setNewCategoryName("");
    }
    setIsCreating(false);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Delete this list? This will remove all saved titles in it."))
      return;
    await libraryAPI.deleteCategory(categoryId);
    const remaining = categories.filter((c) => c.id !== categoryId);
    setCategories(remaining);
    if (activeCategoryId === categoryId) {
      setActiveCategoryId(remaining[0]?.id ?? null);
      setItems([]);
    }
  };

  const handleRename = async (categoryId: string) => {
    if (!renameValue.trim()) {
      setRenamingId(null);
      return;
    }
    const { data } = await libraryAPI.renameCategory(
      categoryId,
      renameValue.trim(),
    );
    if (data) {
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? data : c)),
      );
    }
    setRenamingId(null);
  };

  const handleRemoveItem = async (item: ListItem) => {
    if (!activeCategoryId) return;
    await libraryAPI.removeFromCategory(
      activeCategoryId,
      item.media_id,
      item.media_type,
    );
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex justify-center">
          <div className="w-8 h-8 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center text-center">
          <div className="text-6xl mb-4">📋</div>
          <h1 className="text-2xl font-bold mb-2">Sign in to see your lists</h1>
          <p className="text-gray-400 mb-6">
            Save movies & TV shows into custom lists and rate what you&apos;ve
            watched.
          </p>
          <button
            onClick={signInWithGoogle}
            className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-8 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          My Lists
        </h1>

        {/* Category tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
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

          {/* New category input */}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateCategory()}
              placeholder="New list..."
              className="h-9 w-32 px-3 rounded-full text-sm bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50"
            />
            <button
              onClick={handleCreateCategory}
              disabled={isCreating || !newCategoryName.trim()}
              className="h-9 px-3 rounded-full text-sm font-semibold bg-white/[0.08] border border-white/[0.12] text-white hover:bg-white/[0.14] disabled:opacity-40 transition-colors"
            >
              +
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-500 -mt-6 mb-8">
          Tip: double-click a list name to rename it.
        </p>

        {/* Items grid */}
        {isLoadingItems ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-[300px] rounded-2xl bg-white/[0.06] animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="text-6xl mb-4">🎬</div>
            <p className="text-xl text-gray-400">
              {categories.length === 0
                ? "Create a list to get started"
                : "This list is empty — add titles from any movie or show page"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {items.map((item) => (
              <div key={item.id} className="group relative">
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
                  </div>
                  <p className="text-sm font-medium mt-2 truncate">
                    {item.title}
                  </p>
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
                <button
                  onClick={() => handleRemoveItem(item)}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-red-500/80 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove from list"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { supabase } from "@/lib/supabase/client";
import { Category, ListItem, Rating, MediaType } from "@/types/library";

export const libraryAPI = {
  // ── Categories ──────────────────────────────
  getCategories: async (userId: string) => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });
    return { data: data as Category[] | null, error };
  },

  createCategory: async (userId: string, name: string) => {
    const { data, error } = await supabase
      .from("categories")
      .insert({ user_id: userId, name })
      .select()
      .single();
    return { data: data as Category | null, error };
  },

  renameCategory: async (categoryId: string, name: string) => {
    const { data, error } = await supabase
      .from("categories")
      .update({ name })
      .eq("id", categoryId)
      .select()
      .single();
    return { data: data as Category | null, error };
  },

  deleteCategory: async (categoryId: string) => {
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);
    return { error };
  },

  // ── List items ──────────────────────────────
  getItemsByCategory: async (categoryId: string) => {
    const { data, error } = await supabase
      .from("list_items")
      .select("*")
      .eq("category_id", categoryId)
      .order("added_at", { ascending: false });
    return { data: data as ListItem[] | null, error };
  },

  getCategoriesForMedia: async (
    userId: string,
    mediaId: number,
    mediaType: MediaType,
  ) => {
    const { data, error } = await supabase
      .from("list_items")
      .select("category_id")
      .eq("user_id", userId)
      .eq("media_id", mediaId)
      .eq("media_type", mediaType);
    return { data: data as { category_id: string }[] | null, error };
  },

  addToCategory: async (item: Omit<ListItem, "id" | "added_at">) => {
    const { data, error } = await supabase
      .from("list_items")
      .insert(item)
      .select()
      .single();
    return { data: data as ListItem | null, error };
  },

  removeFromCategory: async (
    categoryId: string,
    mediaId: number,
    mediaType: MediaType,
  ) => {
    const { error } = await supabase
      .from("list_items")
      .delete()
      .eq("category_id", categoryId)
      .eq("media_id", mediaId)
      .eq("media_type", mediaType);
    return { error };
  },

  // ── Ratings ─────────────────────────────────
  getRating: async (userId: string, mediaId: number, mediaType: MediaType) => {
    const { data, error } = await supabase
      .from("ratings")
      .select("*")
      .eq("user_id", userId)
      .eq("media_id", mediaId)
      .eq("media_type", mediaType)
      .maybeSingle();
    return { data: data as Rating | null, error };
  },

  // Fetch ALL of a user's ratings in one call, used to hydrate the
  // ratings map on the My Lists page (avoids one query per poster).
  getRatingsForUser: async (userId: string) => {
    const { data, error } = await supabase
      .from("ratings")
      .select("*")
      .eq("user_id", userId);
    return { data: data as Rating[] | null, error };
  },

  setRating: async (
    userId: string,
    mediaId: number,
    mediaType: MediaType,
    rating: number,
  ) => {
    const { data, error } = await supabase
      .from("ratings")
      .upsert(
        {
          user_id: userId,
          media_id: mediaId,
          media_type: mediaType,
          rating,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,media_id,media_type" },
      )
      .select()
      .single();
    return { data: data as Rating | null, error };
  },

  deleteRating: async (
    userId: string,
    mediaId: number,
    mediaType: MediaType,
  ) => {
    const { error } = await supabase
      .from("ratings")
      .delete()
      .eq("user_id", userId)
      .eq("media_id", mediaId)
      .eq("media_type", mediaType);
    return { error };
  },
};

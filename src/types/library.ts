export interface Category {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export type MediaType = "movie" | "tv";

export interface ListItem {
  id: string;
  user_id: string;
  category_id: string;
  media_id: number;
  media_type: MediaType;
  title: string;
  poster_path: string | null;
  vote_average: number | null;
  release_date: string | null;
  added_at: string;
}

export interface Rating {
  id: string;
  user_id: string;
  media_id: number;
  media_type: MediaType;
  rating: number;
  created_at: string;
  updated_at: string;
}

export interface WatchProgress {
  id: string;
  user_id: string;
  media_id: number;
  current_season: number;
  current_episode: number;
  updated_at: string;
}

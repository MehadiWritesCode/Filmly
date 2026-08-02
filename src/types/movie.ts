// Movie type from TMDB
export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  media_type?: string;
  original_language?: string;
}

// Movie detail with extra info
export interface MovieDetail extends Movie {
  budget: number;
  revenue: number;
  runtime: number;
  status: string;
  tagline: string;
  genres: Genre[];
  production_companies: ProductionCompany[];
  cast?: Cast[];
  credits?: Credits;
  similar?: Movie[];
  imdb_id?: string;
}

// Genre type
export interface Genre {
  id: number;
  name: string;
}

// Cast member
export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

// Credits
export interface Credits {
  cast: Cast[];
  crew: CrewMember[];
}

// Crew member
export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

// Production Company
export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

// TMDB API Response
export interface TMDBResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

// OMDb Rating
export interface OMDbRating {
  imdbID: string;
  Title: string;
  Year: string;
  imdbRating: string;
  Metascore: string;
  Ratings: {
    Source: string;
    Value: string;
  }[];
}

// Search query type
export interface SearchQuery {
  query: string;
  page?: number;
  language?: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Extended movie with ratings
export interface MovieWithRatings extends MovieDetail {
  imdbRating?: string;
  metascore?: string;
}

// ... existing types ...

// Image object (used in movie images response)
export interface ImageInfo {
  aspect_ratio: number;
  height: number;
  width: number;
  file_path: string;
  vote_average: number;
  vote_count: number;
  iso_639_1: string | null;
}

// Movie Images response
export interface MovieImages {
  id: number;
  backdrops: ImageInfo[];
  posters: ImageInfo[];
  logos: ImageInfo[];
}

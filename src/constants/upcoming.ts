// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { SortValue } from "@/types/upcoming";

export const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "release_date.desc", label: "Releasing Soonest" },
  { value: "popularity.desc", label: "Most Anticipated" },
  { value: "vote_average.desc", label: "Top Rated" },
  { value: "release_date.asc", label: "Furthest Out" },
  { value: "original_title.asc", label: "Title A–Z" },
];

export const SORT_SUBTITLES: Record<SortValue, string> = {
  "release_date.desc": "Releasing soon",
  "popularity.desc": "The most anticipated upcoming titles",
  "vote_average.desc": "Highest rated among upcoming titles",
  "release_date.asc": "Furthest out on the calendar",
  "original_title.asc": "Every upcoming title, alphabetically",
};

export const RATING_OPTIONS = [0, 6, 7, 8, 9];

// TMDB network IDs — used with `with_networks` on /discover/tv.
export const NETWORKS: { id: number; name: string }[] = [
  { id: 213, name: "Netflix" },
  { id: 49, name: "HBO" },
  { id: 2739, name: "Disney+" },
  { id: 1024, name: "Amazon Prime Video" },
  { id: 2552, name: "Apple TV+" },
  { id: 453, name: "Hulu" },
  { id: 4330, name: "Paramount+" },
  { id: 3353, name: "Peacock" },
  { id: 88, name: "Cartoon Network" },
  { id: 56, name: "Cartoon Network Studios" },
  { id: 71, name: "The CW" },
  { id: 6, name: "NBC" },
  { id: 2, name: "ABC" },
  { id: 16, name: "CBS" },
  { id: 19, name: "FOX" },
  { id: 174, name: "AMC" },
  { id: 4, name: "BBC One" },
  { id: 332, name: "ITV" },
  { id: 84, name: "Adult Swim" },
  { id: 359, name: "Nickelodeon" },
  { id: 13, name: "Comedy Central" },
  { id: 67, name: "Showtime" },
  { id: 318, name: "Starz" },
  { id: 1968, name: "History" },
  { id: 34, name: "TBS" },
  { id: 34294, name: "Crunchyroll" },
  { id: 98, name: "NHK" },
  { id: 2703, name: "ZDF" },
  { id: 883, name: "Discovery Channel" },
  { id: 21, name: "Syfy" },
];

// TMDB production company IDs — used with `with_companies` on /discover/movie.
export const COMPANIES: { id: number; name: string }[] = [
  { id: 2, name: "Walt Disney Pictures" },
  { id: 3, name: "Pixar" },
  { id: 420, name: "Marvel Studios" },
  { id: 1, name: "Lucasfilm" },
  { id: 174, name: "Warner Bros. Pictures" },
  { id: 9993, name: "DC Studios" },
  { id: 33, name: "Universal Pictures" },
  { id: 4, name: "Paramount Pictures" },
  { id: 34, name: "Sony Pictures" },
  { id: 5, name: "Columbia Pictures" },
  { id: 25, name: "20th Century Studios" },
  { id: 41077, name: "Netflix" },
  { id: 7295, name: "Amazon Studios" },
  { id: 127928, name: "20th Century Animation" },
  { id: 21, name: "Metro-Goldwyn-Mayer" },
  { id: 1632, name: "Lionsgate" },
  { id: 923, name: "Legendary Pictures" },
  { id: 12, name: "New Line Cinema" },
  { id: 7, name: "DreamWorks Animation" },
  { id: 521, name: "DreamWorks Pictures" },
  { id: 6704, name: "Blumhouse Productions" },
  { id: 491, name: "Studio Ghibli" },
  { id: 882, name: "Village Roadshow Pictures" },
  { id: 14, name: "Miramax" },
  { id: 41, name: "Working Title Films" },
  { id: 10146, name: "Focus Features" },
  { id: 3172, name: "A24" },
  { id: 508, name: "Regency Enterprises" },
  { id: 2, name: "Walt Disney Animation Studios" },
  { id: 61, name: "Fox Searchlight Pictures" },
];

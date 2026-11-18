# 🎬 Filmly

A modern, full-stack movie & TV show discovery app. Browse trending titles, dive into rich detail pages, and build your own personal watchlists — complete with ratings and episode tracking — all wrapped in a sleek dark glassmorphism UI.

**Live Demo:** https:repo-explainer.netlify.app

---

## Copyright & License

Copyright © 2026 Md. Mehadi Hasan.

Licensed under the GNU Affero General Public License v3.0
(AGPL-3.0-only).

- [Full License](./LICENSE)
- [Copyright & Attribution Notice](./NOTICE)

Original authorship and attribution notices must be preserved.
Modified versions must identify their modifications and must not
misrepresent themselves as the original Filmly project.

## ✨ Features

### Discover

- 🔥 **Trending, Popular, Upcoming, Now Playing & Top Rated** — separate feeds for movies and TV shows
- 📡 **On The Air / Airing Today** — live TV show feeds
- 🔍 **Instant search** across movies and TV shows (debounced)
- 🎛️ **Genre filtering** and **sorting** (popularity, rating, release date)
- ♾️ **Infinite scroll** powered by `IntersectionObserver`
- 🖼️ **Hero banner** spotlighting the week's top trending title

### Detail Pages

- 🎞️ Backdrop hero with embedded **YouTube trailer**
- 👥 Full cast & crew, director/writer credits
- 📺 **Watch providers** (stream / rent / buy, via JustWatch/TMDB)
- 🖼️ Image gallery with lightbox
- ⭐ Reviews with expand/collapse
- 🏷️ Keywords, budget/revenue, certification, IMDb link
- 🔗 Native share / copy-link support
- 🎯 "You might also like" — similar titles

### Personal Library (auth required)

- 🔐 **Google sign-in** via Supabase Auth
- 📁 Custom **lists/categories** — create, rename, delete
- ⭐ **Personal ratings** (1–10) per title
- 📊 **TV watch progress** tracking (season/episode)
- 🔔 **Coming soon** shelf with optional browser notifications for upcoming releases on your list
- 📱 Fully responsive — dedicated mobile bottom-sheet UI for lists, ratings, and progress

### Design

- 🌑 Dark, glassmorphism aesthetic — blurred translucent panels, violet/purple gradient accents
- 📱 Mobile-first, responsive across all breakpoints

---

## 🛠️ Tech Stack

| Layer           | Technology                 |
| --------------- | -------------------------- |
| Framework       | Next.js (App Router)       |
| Language        | TypeScript                 |
| Styling         | Tailwind CSS               |
| Auth & Database | Supabase (Auth + Postgres) |
| Movie/TV Data   | TMDB API (via `axios`)     |
| Images          | `next/image`               |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [TMDB API key](https://www.themoviedb.org/settings/api)
- A [Supabase](https://supabase.com) project (URL + anon key)

### Installation

```bash
git clone https://github.com/MehadiWritesCode/filmly.git
cd filmly
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_TMDB_API_KEY=your_tmdb_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Database Setup

Filmly expects the following tables in your Supabase project:

- **`categories`** — `id`, `user_id`, `name`, `created_at`
- **`list_items`** — `id`, `user_id`, `category_id`, `media_id`, `media_type`, `title`, `poster_path`, `vote_average`, `release_date`, `added_at`
- **`ratings`** — `user_id`, `media_id`, `media_type`, `rating`, `updated_at` (unique on `user_id, media_id, media_type`)
- **`watch_progress`** — `user_id`, `media_id`, `current_season`, `current_episode`, `updated_at` (unique on `user_id, media_id`)

Enable Row Level Security and scope each table to `auth.uid() = user_id`. Configure Google as an OAuth provider in Supabase Auth settings.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```
app/
  page.tsx                     → Home (discover feeds, hero, filters)
  movies/[id]/page.tsx         → Movie detail page
  tv/[id]/page.tsx             → TV show detail page
  mylist/page.tsx              → Personal library (lists, ratings, progress)
  search/page.tsx              → Search results page

components/
  common/
    Header.tsx                 → Sticky nav, auth menu, mobile menu
    SearchBar.tsx
  movie/
    MovieGrid.tsx
  tv/
    TVGrid.tsx
  library/
    AddToListButton.tsx        → Add/remove title from a category
    RatingWidget.tsx           → Detail-page rating control

contexts/
  AuthContext.tsx              → Supabase auth session provider

lib/
  api/
    tmdb.ts                    → Movie endpoints (popular, search, details, etc.)
    tmdb-tv.ts                 → TV show endpoints
    library.ts                 → Supabase CRUD (categories, items, ratings, progress)
  supabase/
    client.ts                  → Supabase client instance
  constants.ts                 → Image base URL, poster sizes, etc.
  utils.ts                     → debounce, throttle, formatters

types/
  movie.ts
  tv.ts
  library.ts
```

---

## 📖 How It Works

1. The home page fetches multiple TMDB feeds in parallel (popular, upcoming, now playing, top rated for movies; popular, top rated, on the air, airing today for TV).
2. Results are deduplicated, filtered by selected genres, and sorted client-side.
3. Scrolling near the bottom triggers `IntersectionObserver`, which fetches the next page for every category still marked `hasMore`.
4. Selecting a title opens its detail page, which fetches a single enriched TMDB response (`append_to_response` for credits, videos, images, reviews, keywords, watch providers, and release dates).
5. Signed-in users can add a title to a custom list, rate it (1–10), and — for TV shows — track their current season/episode. All of this is stored per-user in Supabase with RLS.
6. Titles saved to any list with a release date within 90 days appear in a "Coming soon" shelf, with optional local browser notifications for releases within 2 days.

---

## 🔒 Notes

- All Supabase tables are protected by Row Level Security scoped to the authenticated user — personal ratings, lists, and progress are private.
- Release notifications only fire while a tab is open (no service worker / push backend yet).
- TMDB API keys are exposed as `NEXT_PUBLIC_*` since calls are made client-side; consider proxying through an API route if you need to hide usage/rate limits.

---

## 👤 Author

**Md. Mehadi Hasan**
CSE Student
📧 [mehedi.hasan.engr@gmail.com](mailto:mehedi.hasan.engr@gmail.com)

---

## 📄 License

This project is open source and available for personal/educational use.

---

## 🙏 Acknowledgements

- [TMDB](https://www.themoviedb.org/) — movie & TV data
- [JustWatch](https://www.justwatch.com/) (via TMDB) — streaming availability
- [Supabase](https://supabase.com/) — auth & database

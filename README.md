# 🎬 Filmly

Filmly is a modern movie & TV show discovery web app built with **Next.js** and the **TMDB API**. Browse popular, upcoming, now playing, and top-rated movies, explore TV series with full season/episode details, watch trailers, check streaming availability, and much more — all wrapped in a sleek glassmorphism UI.

---

## ✨ Features

### 🎥 Movies

- Popular, Upcoming, Now Playing & Top Rated listings with pagination ("Load More")
- Detailed movie pages: overview, genres, runtime, budget/revenue, certification
- Cast & crew (director, writers) information
- Trailer playback (YouTube embed modal)
- Watch providers (stream / rent / buy, by region)
- Image gallery with lightbox (prev/next navigation)
- User reviews (expandable) and keyword tags
- Production companies
- Share button & favorite/watchlist toggle (local storage based)
- IMDb quick link
- Similar movies recommendations

### 📺 TV Shows

- Popular, Top Rated, On The Air & Airing Today listings
- Full show details: creators, networks, status, seasons/episodes count
- Expandable season accordion with per-episode details (air date, runtime, overview, still image)
- Trailer playback
- Cast information
- Similar shows recommendations

### 🔍 Search

- Unified search bar with live suggestions combining **both movies and TV shows**
- Results merged and ranked by popularity
- Recent searches (stored locally)
- Keyboard navigation (arrow keys, enter, escape)

### 🎨 UI/UX

- Glassmorphism design with smooth animations and hover effects
- Fully responsive (mobile, tablet, desktop)
- Skeleton loading states throughout
- Sticky, blurred navigation header with active route highlighting

---

## 🛠️ Tech Stack

| Category    | Technology                                                                    |
| ----------- | ----------------------------------------------------------------------------- |
| Framework   | [Next.js](https://nextjs.org/) (App Router)                                   |
| Language    | TypeScript                                                                    |
| Styling     | Tailwind CSS                                                                  |
| Data        | [The Movie Database (TMDB) API](https://www.themoviedb.org/documentation/api) |
| HTTP Client | Axios                                                                         |

---

## 📁 Project Structure

```
├── app/
│   ├── page.tsx                 # Home page (Movies / TV Shows tabs)
│   ├── movies/[id]/page.tsx     # Movie details page
│   ├── tv/[id]/page.tsx         # TV show details page
│   ├── popular/page.tsx         # Popular movies listing
│   ├── upcoming/page.tsx        # Upcoming movies listing
│   ├── top-rated/page.tsx       # Top rated movies listing
│   └── search/page.tsx          # Search results page
├── components/
│   ├── common/                  # Header, SearchBar, shared UI
│   ├── movie/                   # MovieCard, MovieGrid
│   └── tv/                      # TVCard, TVGrid
├── lib/
│   ├── api/
│   │   ├── tmdb.ts               # Movie API functions
│   │   └── tmdb-tv.ts            # TV show API functions
│   ├── constants.ts              # Image sizes, genres, config
│   └── utils.ts                  # Debounce, throttle, formatters
├── types/
│   ├── movie.ts                  # Movie-related TypeScript types
│   └── tv.ts                     # TV show-related TypeScript types
└── public/
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- A free [TMDB API key](https://www.themoviedb.org/settings/api)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd filmly

# Install dependencies
npm install
```

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_TMDB_API_KEY=your_tmdb_api_key_here
```

### Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm run start
```

---

## 📌 Roadmap / Ideas

- [ ] TV show listing pages (`/tv/popular`, `/tv/top-rated`, etc.)
- [ ] Collection/franchise grouping for movies
- [ ] Personal ratings & watch status tracking
- [ ] SEO metadata (Open Graph, JSON-LD structured data)
- [ ] Alternative titles & external social links

---

## 🙏 Acknowledgements

This product uses the TMDB API but is not endorsed or certified by TMDB.

<p>
  <img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" alt="TMDB Logo" width="150"/>
</p>

---

## 📄 License

This project is open source and available for personal and educational use.

---

## 👤 Author

**Md. Mehadi Hasan**
📧 mehadi.hasan.engr@gmail.com

---

<p align="center">Made with 🎬 for movie & TV lovers</p>

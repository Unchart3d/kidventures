# Kidventure — Project Context

## What It Is
A Next.js app for parents with young kids who don't have time to search for things to do. Surfaces local events, nearby places, and kid-friendly movies in one place. Currently scoped to the Waukee, IA area with support for nearby cities.

---

## Stack
- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS + CSS custom properties (no component library)
- **Fonts:** DM Sans (body), DM Serif Display (headings) via `next/font/google`
- **APIs:** TMDB (movies), Ticketmaster (events, not yet wired), OpenStreetMap/Overpass (places, not yet wired)
- **State/persistence:** `useSettings` hook + `localStorage` (`kidventure-settings`)

---

## File Structure
```
app/
  layout.tsx                  # Root layout, fonts, ThemeProvider
  globals.css                 # CSS vars for dark/light theme
  page.tsx                    # Home screen
  movies/
    page.tsx                  # Full movie listing with pagination
    [id]/
      page.tsx                # Movie detail page
  api/
    movies/
      featured/route.ts       # Fetches 2 pages from TMDB, returns 24 movies
      route.ts                # Paginated movie list (?page=N&limit=N)
      [id]/route.ts           # Movie detail + streaming providers + similar

components/
  BottomNav.tsx               # Fixed bottom nav (Home, Search, Map, Saved, Settings)
  CategoryChips.tsx           # Horizontal filter chips (All, Parks, Events, Movies, Libraries, Pools)
  DatePills.tsx               # Date filter pills (Today, Tomorrow, This Week, This Weekend, Next Week)
  EventCard.tsx               # Grid card for events (tag, title, location, date, price)
  LocationModal.tsx           # Modal for picking from preset locations
  LocationPill.tsx            # Header button showing current location
  MovieCard.tsx               # Poster + title + star rating, links to /movies/[id]
  PlaceRow.tsx                # Row item for nearby places (icon, name, distance)
  ThemeProvider.tsx           # Applies dark/light class to <html> from localStorage

hooks/
  useSettings.ts              # All app state (location, filters, darkMode, etc.)
```

---

## Theme / Design System

**Dark mode by default.** Light mode toggled via `.light` class on `<html>`.

### CSS Variables
| Var | Dark | Light |
|-----|------|-------|
| `--bg` | `#1c1c1e` | `#f5f5f7` |
| `--surface` | `#2c2c2e` | `#ffffff` |
| `--surface-2` | `#3a3a3c` | `#e5e5ea` |
| `--border` | `rgba(255,255,255,0.08)` | `rgba(0,0,0,0.08)` |
| `--text` | `#f2f2f7` | `#1c1c1e` |
| `--text-muted` | `#aeaeb2` | `#6b6b6b` |
| `--text-hint` | `#636366` | `#aeaeb2` |
| `--purple` | `#7C6FCD` | `#5B4FC5` |
| `--purple-light` | `#2d2b45` | `#EEEDFE` |
| `--purple-mid` | `#9D93E8` | `#6B63D4` |
| `--purple-dark` | `#C4B5FD` | `#3C3489` |

**Design rules:** Rounded corners everywhere (`rounded-xl`, `rounded-2xl`). All colors via CSS vars — never hardcode except for TMDB image backgrounds (`#2a2760`). Star ratings use `#BA7517`.

---

## Settings (`useSettings`)

Stored in `localStorage` as `kidventure-settings`. Dispatches `kidventure-settings-changed` event on change so `ThemeProvider` can react.

```ts
type Settings = {
  location: { label: string; lat: number; lon: number };
  radius: number;           // miles
  useGPS: boolean;
  numKids: number;
  kidAges: number[];
  darkMode: boolean;
  freeOnly: boolean;
  indoorOnly: boolean;
  maxPrice: number;
  interests: string[];
  activeDate: string;       // "Today" | "Tomorrow" | "This Week" | "This Weekend" | "Next Week"
  activeCategory: string;   // "All" | "Parks" | "Events" | "Movies" | "Libraries" | "Pools"
};
```

**Defaults:** Waukee, IA (41.6105, -93.9893), dark mode on, radius 10mi.

`detectLocation()` uses browser geolocation + Nominatim reverse geocode to get city/state label.

---

## Pages

### `/` — Home
- Header: logo + `LocationPill` (→ `/settings`) + `DatePills`
- `CategoryChips` below header
- **Events section:** 2-col grid (mock data for now, Ticketmaster not wired)
- **Places section:** 1-col list (mock data for now, Overpass not wired)
- **Movies section:** responsive grid of `MovieCard`s fetched from `/api/movies/featured`

### `/movies` — Movie Listing
- Paginated, loads 6 TMDB pages at a time (120 movies per "Load More")
- Same `MovieCard` grid as home

### `/movies/[id]` — Movie Detail
- Backdrop image with gradient overlay
- Poster + title + genre chips
- Stats row: rating, runtime, certification
- Release date, overview, where to watch (stream/rent/buy via TMDB providers, US only)
- Similar movies grid

### `/settings` — Not yet built
- Referenced in nav and `LocationPill` click handler

### `/search`, `/map`, `/saved` — Not yet built
- Referenced in `BottomNav`

---

## API Routes

### `GET /api/movies/featured`
Fetches TMDB pages 1+2, returns first 24 results. No params.
Response: `{ movies: Movie[] }`

### `GET /api/movies?page=N&limit=N`
Single TMDB page. `limit` is optional slice.
Response: `{ movies: Movie[], totalPages: number }`

### `GET /api/movies/[id]`
Detail + watch providers + similar movies.
Response: `{ movie: MovieDetail }`

**TMDB filters applied to all movie routes:**
- Certification ≤ PG (US)
- Genres: Animation (16) + Family (10751)
- Sort: popularity desc
- No adult content
- English only

**Env var:** `TMDB_ACCESS_TOKEN` in `.env.local` (Bearer token, not API key).

---

## Preset Locations
Waukee IA, Des Moines IA, Ankeny IA, West Des Moines IA, Urbandale IA

---

## What's Left to Build
- [ ] `/settings` page (darkMode toggle, radius, kid ages, GPS toggle)
- [ ] Events wired to Ticketmaster API
- [ ] Places wired to Overpass/OpenStreetMap API
- [ ] `/search` page
- [ ] `/map` page
- [ ] `/saved` page
- [ ] CategoryChips actually filtering content
- [ ] DatePills actually filtering events
- [ ] Location radius filtering for events/places

# Kidventure — Project Context

## What It Is
A Next.js app for parents with young kids who don't have time to search for things to do. Surfaces local events, nearby places, and kid-friendly movies in one place. Currently scoped to the Waukee, IA area with support for nearby cities.

---

## Stack
- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS + CSS custom properties (no component library)
- **Fonts:** DM Sans (body), DM Serif Display (headings) via `next/font/google`
- **APIs:** TMDB (movies, working), Overpass/OpenStreetMap (places, working), Ticketmaster (events, not yet wired), Eventbrite (events, not yet wired)
- **State/persistence:** `useSettings` hook + `localStorage` (`kidventure-settings`)
- **Map:** `react-leaflet` + OpenStreetMap tiles (free, no API key)

---

## File Structure
```
app/
  layout.tsx                  # Root layout, fonts, ThemeProvider
  globals.css                 # CSS vars for dark/light theme + @import leaflet/dist/leaflet.css
  page.tsx                    # Home screen
  map/
    page.tsx                  # Map page with react-leaflet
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
  MapView.tsx                 # Leaflet map component (client-only, loaded via dynamic import)
  MovieCard.tsx               # Poster + title + star rating, links to /movies/[id]
  PlaceRow.tsx                # Row item for nearby places (icon, name, distance)
  ThemeProvider.tsx           # Applies dark/light class to <html> from localStorage

hooks/
  useSettings.ts              # All app state (location, filters, darkMode, etc.)
  usePlaces.ts                # Fetches nearby parks/places from Overpass, caches in localStorage (24hr)

services/
  overpassService.ts          # Overpass API query + haversine distance + Place type definitions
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

## Places (`usePlaces` + `overpassService`)

### `Place` type
```ts
type PlaceType = 'playground' | 'park' | 'pool' | 'library';

interface Place {
  id: number;
  name: string;
  type: PlaceType;
  lat: number;
  lon: number;
  distanceMi?: number;
  tags: Record<string, string>;
}
```

### Overpass query targets
- `leisure=playground`
- `leisure=park`
- `amenity=swimming_pool` (non-private)

### Caching
Results cached in `localStorage` keyed by rounded coords + radius (e.g. `kidventure-places-41.61--93.99-10`). Cache expires after 24 hours. Instant load on revisit for same location.

### `PlaceRow` color/icon mapping (in `page.tsx`)
| type | color | icon |
|------|-------|------|
| `park` / `playground` | `green` | `<Trees />` |
| `pool` | `blue` | `<Waves />` |
| `library` | `blue` | `<BookOpen />` |

Tapping a `PlaceRow` navigates to `/map?placeId=ID&lat=LAT&lon=LON`.

---

## Pages

### `/` — Home
- Header: logo + `LocationPill` (→ `/settings`) + `DatePills`
- `CategoryChips` below header
- **Events section:** 2-col grid (mock data for now, Ticketmaster not wired)
- **Places section:** live data from `usePlaces`, fed by `settings.location.lat/lon`. Shows up to 6 results sorted by distance. Tapping navigates to `/map` with selected place params.
- **Movies section:** responsive grid of `MovieCard`s fetched from `/api/movies/featured`

### `/map` — Map
- Full-viewport `react-leaflet` map with OSM tiles
- Loaded via `dynamic(() => import("MapView"), { ssr: false })` to avoid SSR issues
- All nearby places shown as small markers
- Selected place (from query params) shown as larger purple-tinted marker, map flies to it on load
- `InvalidateSize` component inside `MapContainer` forces Leaflet to recalculate dimensions on mount
- Layout: `100dvh` flex column, map gets `calc(100dvh - 64px)`, BottomNav gets fixed `64px`

### `/movies` — Movie Listing
- Paginated, loads 6 TMDB pages at a time (120 movies per "Load More")
- Same `MovieCard` grid as home

### `/movies/[id]` — Movie Detail
- Backdrop image with gradient overlay
- Poster + title + genre chips
- Stats row: rating, runtime, certification
- Release date, overview, where to watch (stream/rent/buy via TMDB providers, US only)
- Similar movies grid

### `/settings` — Built
- **Location section:** `LocationPill`/preset picker via `LocationModal`, GPS toggle (calls `detectLocation()` on enable), search radius slider (1–50, labeled "km" in UI though stored value is used as miles elsewhere — worth reconciling)
- **Family Profile section:** number of kids stepper (1–8), per-kid age stepper (0–17) dynamically rendered from `kidAges` array, interest toggle chips (Parks, Events, Movies, Libraries, Pools, Museums, Sports)
- **Appearance section:** dark mode toggle
- **Content Preferences section:** free events only toggle, indoor only toggle, max ticket price slider (0–200, disabled when free-only is on)
- All toggles are custom pill switches (no native checkbox/input), all wired directly to `useSettings().update()`

### `/search` — Not yet built
### `/saved` — Not yet built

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
- [ ] Events wired to Ticketmaster + Eventbrite APIs
- [ ] `/search` page
- [ ] `/saved` page
- [ ] CategoryChips actually filtering content
- [ ] DatePills actually filtering events
- [ ] Location radius filtering for events/places (radius unit mismatch: settings UI shows "km" but other parts of the app treat `radius` as miles — reconcile this)
- [ ] Place detail page or sheet (tapping a map marker)
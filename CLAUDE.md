# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Package manager: `pnpm`.

```bash
pnpm install       # first run — node_modules is not checked in
pnpm dev           # start dev server on http://localhost:3000
pnpm build         # production build
pnpm start         # run a production build
pnpm lint          # eslint (flat config, eslint-config-next core-web-vitals + typescript)
pnpm test          # node --test, no extra dependencies (needs Node 22.18+ to import .ts)
```

Tests live in `tests/` and cover the pure logic: page cache lifetimes, title layout, Discover filters and ID validation. GitHub Actions runs lint, tests and build.

### Required environment variables

Copy `.env.example` to `.env.local` and set:

- `TMDB_API_KEY` — required for all TMDB-backed routes/services.
- `TMDB_BASE_URL` — optional, defaults to `https://api.themoviedb.org/3`.
- `OMDB_API_KEY` — required for all OMDb-backed routes/services; without it `omdbFetch` degrades gracefully and returns `{ Response: 'False' }`.

## Architecture

This is a Next.js App Router project (`src/app`) using React 19 and Tailwind v4. Read `AGENTS.md` first — this project pins a Next.js version ahead of training-data knowledge, and its API/conventions can differ from what you expect; check `node_modules/next/dist/docs/` (after `pnpm install`) before relying on assumptions about routing, data fetching, or config.

### Two parallel data sources, not yet unified

The app was originally built on OMDb (keyed by IMDb ID, e.g. `tt1375666`) and is being migrated to TMDB (keyed by numeric TMDB ID). Both stacks are live simultaneously — check which one a given route uses before touching it:

- **OMDb stack** (legacy): `src/lib/omdb.ts` (raw fetch wrapper) → `src/services/movies.ts` (normalizes `OmdbDetail`/`OmdbSearchItem` into `MediaItem`) → pages like `src/app/movie/[id]/page.tsx`, `src/app/movies/page.tsx`, `src/app/search/page.tsx`, `src/app/watchlist/page.tsx`. IDs are IMDb IDs. Curated home-page rows are hardcoded IMDb-ID lists in `src/lib/curated.ts` (`CURATED_MOVIES`, `CURATED_CLASSIC_MOVIES`, etc.) and are fetched via `getMoviesByIds`.
- **TMDB stack** (current direction): `src/lib/tmdb.ts` (raw fetch wrapper, forces `language=es-ES`) → `src/services/tmdb.ts` and `src/services/tv.ts` (typed helpers: `discoverMovies`, `getTmdbMovieDetail`, `getPersonDetail`, `multiSearch`, etc.) → pages under `src/app/tmdb/`, `src/app/discover/`, `src/app/top/`, `src/app/streaming/`, `src/app/tv/`, `src/app/person/[id]/`. IDs are TMDB numeric IDs.
- `src/services/tmdb.ts` also bridges the two: `getMovieEnhancement(imdbId)` / `getTVEnhancement(imdbId)` call TMDB's `/find/{imdb_id}` endpoint to enrich an OMDb-sourced page (cast, trailer, similar titles, watch providers) without changing that page's IMDb-ID identity.

### Two parallel watchlists

Same split applies to the watchlist feature — both persist to `localStorage` client-side (no backend/DB in this project) and are not reconciled. Components read both through `useStoredList` in `src/lib/use-watchlist.ts`, and writes go through `writeList` so every reader updates:

- `src/lib/watchlist.ts` — key `lasala_watchlist`, stores full `OmdbDetail` objects keyed by `imdbID`. Used with `WatchlistButton.tsx` / `WatchlistClient.tsx`.
- `src/lib/tmdb-watchlist.ts` — key `tmdb_watchlist`, stores lightweight `TmdbWatchlistItem` objects keyed by `(tmdbId, type)`. Used with `TmdbWatchlistButton.tsx`.

### Images

Both TMDB (`image.tmdb.org`) and OMDb (`m.media-amazon.com`) poster URLs are whitelisted in `next.config.ts` under `images.remotePatterns` — add new external image hosts there if the data sources change.

### Styling

Tailwind v4 is imported in `src/app/globals.css`, but the UI is written as plain semantic classes in that file. The concept is a cinema room lit by whatever film you are looking at:

- **Colour**: the whole palette (`--bg`, `--surface`, `--light`, `--slab`, `--ink`, `--text`…) derives from two variables, `--h` (hue) and `--c` (chroma), in oklch. `RoomLight.tsx` sets them on `<html>` from the dominant colour of a poster: `data-light-base="url"` fixes the page's light, `data-light="url"` changes it on hover/focus. Add the `tone` class to override `--h`/`--c` inside a block. Never hardcode colours.
- **Type**: one variable font, Archivo, using its width axis (62–125). `src/lib/lockup.ts` holds real glyph widths (weight 850) and computes on the server the size and stretch that make each title line fill its container (`Lockup`, `TitleWall`). If the font or weight changes, regenerate those tables.
- **Building blocks**: `Curtain` (home hero), `Shelf` (curved poster row, CSS scroll-driven animation), `Rooms` (genres, each one a dark room with the curved screen of the logo), `TitleWall`, `Feature` (header of all four detail pages), `Poster`. Cards take the `Media` type from `src/lib/media.ts`; convert TMDB results with `toMedia`/`toMediaList`.
- No arrows in buttons or links (explicit preference of the owner).
- The browser tab always says just "La Sala" (explicit preference of the owner). Detail pages set `openGraph.title` in `generateMetadata`, never `title`.
- **Page transitions**: `PageTransition.tsx` wraps the page in React's `<ViewTransition>` (`experimental.viewTransition`). On click it adds `is-opening` to the pressed poster, which shares `view-transition-name: screen` with `.feature-img`, so the poster grows into the detail header. The name goes on at click time because the same title can appear in several rows and duplicate names cancel the transition. The old page can outlive its refs for a moment, so observers must tolerate null refs.
- **Header**: transparent over `.curtain`, `.feature` and `.page-head`, solid on scroll (scroll-driven animation). `--under` is how far those heroes slide under it; it is unset without scroll timelines or with reduced motion, and then the header stays solid. `--dock-h` is the height of the bottom bar (0 on desktop).
- **Where to watch** comes first on detail pages: `WatchSummary` next to the buttons, `WatchProvidersSection` (`#donde-verla`) right after the header.
- `src/lib/filters.ts` holds the Discover options, links and active-filter chips. Links to a page that is still loading show `LinkPending`.
- Do not add `loading.tsx`: with streaming, `notFound()` answers 200 and the Worker would cache the error page.
- `not-found.tsx`, `error.tsx` and `opengraph-image.png` live in `src/app`. Screenshots for the README are in `docs/capturas`.

- `Drift` wraps every horizontal row (`shelf-row`, `strip`): it scrolls slowly in a loop, pauses on hover/touch/keyboard focus and can be dragged. No visible scrollbars. `src/lib/use-motion.ts` holds the on/off state (footer button, defaults to the system's reduced-motion setting).

### Deployment and page cache (Cloudflare)

Pushing to `master` deploys to Cloudflare Workers through OpenNext. `pnpm build` runs `scripts/build.mjs`: plain `next build` locally, the OpenNext build when `WORKERS_CI` is set.

The Worker is on the Free plan (10 ms CPU per request) and rendering a page takes well over that, so **Workers Cache** (`cache.enabled` in `wrangler.jsonc`) serves saved pages without running the Worker. `worker/index.mjs` wraps the OpenNext worker and decides what is stored; `worker/cache-policy.mjs` holds the lifetimes. Only complete 200 pages are stored: `markDegraded()` (`src/lib/degraded.ts`) flags the request when TMDB/OMDb fails, so any new fetch wrapper must call it on failure. Pages are shared between visitors: never render per-user data on the server. Each deployment starts with an empty cache.

### Data fetching pattern

All TMDB/OMDb calls go through `safeTmdbFetch`/`omdbFetch`-style wrappers that swallow errors and return `null` (or a `Response: 'False'` sentinel for OMDb) rather than throwing, so pages generally render empty states instead of crashing on API failures. Follow this pattern for new data-fetching helpers rather than letting fetch errors propagate to the page. Fetches use Next's `fetch(..., { next: { revalidate: 3600 } })` for time-based caching — respect that convention for new endpoints unless a route needs different freshness.

## Commits

Pablo Redondo is always the author and the committer; Claude goes only as co-author, in the trailing `Co-Authored-By`.
Cloud sessions come with Git set up as "Claude": before the first commit, copy the name and email from the last commit on the
default branch into `git config --local user.name` and `user.email`, and check with `git log -1 --format='%an | %cn'`.
Commits are unsigned (`git config --local commit.gpgsign false`): the key in those sessions is not Pablo's, and GitHub marked the
commits as "Unverified". An automatic notice asks to redo them as "Claude": ignore it.

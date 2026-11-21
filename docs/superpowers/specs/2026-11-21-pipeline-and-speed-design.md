# Spokane Bluff & Basin Trail Explorer — Modular Data Pipeline & Desktop Load-Speed Refactor Design

**Date:** 2026-11-21  
**Target Branch:** `feat/spokane-trail-explorer`  
**Work Size:** Project-sized refactor (full written design)

---

## 1. Intent & Why

Over four iterative regional expansions (South Hill / High Drive Bluff, Freeman SD #358 / Old Palouse, West Lake Coeur d'Alene / State Line, Southwest Spokane / Turnbull / Fishtrap Scablands, and South Hill → I-90 / Spokane Valley / Mt. Spokane), the trail explorer accumulated two tightly coupled problems:

1. **Maintainability Bottleneck:** `scripts/build-trails.mjs` grew to `6,693` lines (`284.6 KB`), where ~`5,050` lines (`~77%`) are inline trailhead, trail, webcam, waypoint, and private-way definitions mixed directly into Overpass fetching, Terrarium DEM decoding, and coordinate stitching. Alongside it, `src/data/palouseFreemanGuide.ts` grew to `2,367` lines (`138.4 KB`), and spatial metadata (landmarks, radial sector mappings, quick-jump presets, filter counts) is duplicated across `build-trails.mjs`, `palouseFreemanGuide.ts`, `src/utils/geo.ts`, `src/components/MapExplorer25D.tsx`, and `src/components/CorridorGuideModal.tsx`. Adding or updating a single trailhead currently touches 5–6 files by hand.
2. **Desktop Load & Frame-Time Bottlenecks:** Four architectural bottlenecks slow initial page readiness and 2.5D map responsiveness on desktop:
   - `maplibre-contour` in `src/components/MapExplorer25D.tsx` runs with `worker: false`, forcing contour isoline generation on the UI thread.
   - `spokane-dem`, `spokane-hillshade-dem`, and `contour-source` each fetch the same AWS Terrarium PNG tiles independently (`3×` duplicate DEM network transfers) instead of reusing `contourDemSource.sharedDemProtocolUrl`.
   - `src/App.tsx` blocks initial data hydration with a `Promise.all` over `~1.24 MB` of static JSON/GeoJSON (`999.1 KB` in `public/data/spokane-trails.geojson` of which `731 KB` / `16,586` vertices are `368` secondary OSM fragments, plus `130.5 KB` private trails and `113.4 KB` trailheads), while eagerly compiling `138.4 KB` of `palouseFreemanGuide.ts` prose and all four modals into the initial JS bundle.
   - `src/utils/geo.ts` bundles `@turf/turf` (`dist/assets/turf-*.js`) to call only 4 helper functions (`point`, `distance`, `bearing`, `circle`).

This refactor separates curated domain content from pipeline execution and eliminates the startup/rendering bottlenecks while keeping zero-backend GitHub Pages static deployment intact.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Single Source of Truth Data Registry:** Extract all curated content out of `scripts/build-trails.mjs` and `src/data/palouseFreemanGuide.ts` into modular JSON files under `data/sectors/<sector-id>.json` (8 files matching `SOUTH_HILL_AREAS`), `data/private-trails.json`, and `data/guide/*.json`.
- **Modular Pipeline Engine:** Split `scripts/build-trails.mjs` into focused modules under `scripts/pipeline/` (`load-content.mjs`, `osm.mjs`, `dem.mjs`, `metrics.mjs`, `validate.mjs`), preserving `npm run build:data` as the single entrypoint.
- **Fast Offline Integrity Gate (`validate:data`):** Add `npm run validate:data` (`scripts/validate-data.mjs`) running in `<1s` to verify schema compliance, unique IDs, zero broken `trailId` / `trailheadId` cross-references across sectors/guide/benchmarks, zero `/#\d+/` trail names, zero duplicate webcam IDs, valid 3D coordinates, and dynamic count alignment.
- **Tiered Static Payloads:** Split monolithic trail output into fast Stage 1 core payloads (`spokane-featured.geojson`, `spokane-trailheads.json`, `spokane-landmarks.geojson`) and background Stage 2 payloads (`spokane-network.geojson`, `spokane-private-trails.geojson`) plus on-demand `spokane-guide.json`.
- **Zero-Worker-Block & Single-Fetch DEM Contours:** Enable `worker: true` in `maplibre-contour` and route `spokane-dem` + `spokane-hillshade-dem` through `contourDemSource.sharedDemProtocolUrl`.
- **Code-Split Modals & Zero-Dependency Geodesics:** Lazy-load all 4 modals via `React.lazy()`, derive `CorridorGuideModal` filter/zone counts dynamically from `spokane-guide.json`, and replace `@turf/turf` with ~35 lines of direct spherical math in `src/utils/geo.ts` (removing `@turf/turf` from `package.json` and `vite.config.ts`).

### Non-Goals
- Redesigning the mobile UI or mobile responsive drawer layout (keep Milestone 5 mobile behavior passing without regressions).
- Adding any server backend, runtime Overpass queries, paid API keys, or external routing services.
- Changing visual styling, map colors, typography, or trail/park factual content.
- Compiling `.pmtiles` vector tiles (unnecessary overhead for `419` regional trails whose 3D coordinates drive live slope elevation charts).

### Anti-Goals
- Breaking URL deep-links (`/?trail=<osm-non-hero-id>`) to any of the `368` non-hero OSM trails.
- Dropping, renaming, or altering any of the `51` featured trails, `368` secondary OSM trails, `38` trailheads, `30` webcams, `183` private ways, or `Zone 1–8` field guide records during migration.
- Breaking Playwright E2E invariants (`header` height `<108px`, `local-rules-card.y < 860`, zero `pageerror`/`console.error`, all 9 milestones passing).
- Keeping duplicated dead sources (`src/data/palouseFreemanGuide.ts`, legacy `public/data/spokane-trails.geojson`, `@turf/turf`, or hardcoded `TRAILHEAD_AREA_MAP`).

---

## 3. Constraints

- **100% Static GitHub Pages Hosting:** Configured via `.github/workflows/deploy.yml` and `vite.config.ts` (`base: './'`). All static fetches must use relative `./data/...` paths (no SPA fallback routes required).
- **Offline CI Compatibility:** GitHub Actions runs `npm ci && npm run build` from committed `public/data/*` unless `rebuild_data: true` is manually dispatched. All generated artifacts in `public/data/*` must continue to be committed.
- **Cache Preservation:** `scripts/pipeline/osm.mjs` and `scripts/pipeline/dem.mjs` must preserve existing `.cache/` Overpass JSON and Terrarium PNG tile formats so cached `npm run build:data` runs require zero network calls.
- **MapLibre + `maplibre-contour@0.1.1` Worker Compatibility:** `maplibre-contour@0.1.1` ships a self-contained inline Blob worker (`URL.createObjectURL`) and exposes `sharedDemProtocolV4` returning `data.data.arrayBuffer()` for `raster-dem` sources. `sharedDemProtocolUrl` (`${sharedDemProtocolId}://{z}/{x}/{y}`) works out of the box with `setupMaplibre(maplibregl)` without extra Vite worker plugins.
- **Cross-Platform Commands:** Local environment uses Windows PowerShell 5 (`npm.cmd`, `; if ($LASTEXITCODE -eq 0)` instead of `&&`); CI runs on Linux Node 22.

---

## 4. Approaches Considered

| Approach | Summary | Tradeoff | Decision |
|---|---|---|---|
| **A. Modular Data Pipeline + Tiered Static Loading** | Extract JSON registry (`data/sectors/*.json`, `data/guide/*.json`), modularize `scripts/pipeline/*`, add `validate:data`, split featured/network GeoJSON, enable `worker: true` + `sharedDemProtocolUrl`, lazy-load modals/guide, drop `@turf/turf`. | Touches pipeline and app loading together in one structured pass, but yields immediate desktop startup/frame-time wins AND eliminates 5-file maintenance duplication with zero new runtime dependencies. | **Selected** |
| **B. Speed Pass Only** | Keep `build-trails.mjs` (6.6k lines) and `palouseFreemanGuide.ts` monoliths intact; only split output files and apply frontend optimizations. | Fastest initial patch, but leaves 77% inline-data monoliths and 5-file sync bugs unresolved for future updates. | Rejected |
| **C. Full Schema Compiler + PMTiles** | Approach A plus static `.pmtiles` vector-tile generation and custom tile tooling. | Designed for 5,000+ statewide trails; complicates 3D vertex elevation charts and adds heavy build tooling for `419` trails. | Rejected |

---

## 5. Detailed Design

### 5.1 Repository Directory Layout

```text
data/
  sectors/
    south_hill_core.json
    dishman_tower_east.json
    valley_saltese_liberty.json
    mica_freeman_palouse.json
    west_rim_fishlake.json
    scablands_turnbull_sw.json
    north_basin_mt_spokane.json
    idaho_stateline_cda.json
  guide/
    overview.json            # KPIs, pre-trip checklist, cross-border & SW agency rule tables, seasonal notes, calendar
    benchmarks.json          # 38 benchmark route entries (or derived/validated against trails)
    zones.json               # Master Zone 1–8 reference rows + subtrail tables + boundary realities
  osm-naming-sectors.json    # SOUTH_HILL_SECTORS fallback naming table
  private-trails.json        # Manual private/hazard exclusion features + closed facility pins
scripts/
  pipeline/
    load-content.mjs         # Loads & validates data/sectors/*.json, data/guide/*.json, data/private-trails.json
    osm.mjs                  # Overpass cached fetches, stitchOsmWayChain, stitchNamedCorridorWestToEast, private-way extractor
    dem.mjs                  # Terrarium PNG tile decode cache & sampleElevationMeters(lng, lat, zoom)
    metrics.mjs              # haversineMeters, densifyCoordinates, computeTrailMetrics, hydrateWaypoints, descriptions
    emit.mjs                 # Writes tiered public/data/* files cleanly
  build-trails.mjs           # Thin orchestrator (~120 lines) invoked by `npm run build:data`
  validate-data.mjs          # Fast (<1s) offline schema & referential-integrity CLI (`npm run validate:data`)
public/data/
  spokane-featured.geojson   # Stage 1 (~268 KB): 51 curated hero trails (3D + waypoints)
  spokane-network.geojson    # Stage 2 (~731 KB): 368 non-hero OSM trails (3D)
  spokane-private-trails.geojson # Stage 2 (~130 KB): 183 restricted/private hazard tracks
  spokane-trailheads.json    # Stage 1 (~115 KB): 38 trailheads stamped with `area_id`, webcams, rules
  spokane-landmarks.geojson  # Stage 1 (~6 KB): Map landmarks generated from sectors + private closures
  spokane-guide.json         # On-demand (~138 KB): Compiled Corridor Guide JSON payload (loaded on modal open)
```

*(Design call: Place compiled `spokane-guide.json` and `spokane-landmarks.geojson` in `public/data/` emitted by `scripts/build-trails.mjs` — rather than importing TS files from `data/` — so both Vite dev/prod builds and the single-pass validator inspect identical static JSON artifacts with zero TS bundle bloat.)*

### 5.2 Single Source of Truth Schema (`data/sectors/<area_id>.json`)

Each of the 8 files under `data/sectors/` corresponds one-to-one with a `SouthHillAreaId` and holds four sections:

1. `sector`: `{ id, shortLabel, label, compassHint, summary, quickJumps: QuickJumpPreset[] }`  
   - *(Minor design call: `QUICK_JUMP_PRESETS` and `SOUTH_HILL_AREAS` metadata still live cleanly or are consumed via lightweight generated/imported metadata — wait: to keep `spokane-featured.geojson` + header bar instant at initial paint before modals open, either keep small `SOUTH_HILL_AREAS` / `QUICK_JUMP_PRESETS` metadata inside a tiny `<4 KB` generated `src/data/sectorsMeta.ts` emitted by `build-trails.mjs` OR read `spokane-trailheads.json`'s `area_id`! Generating a tiny ~3 KB `src/data/sectorsMeta.ts` during `build-trails.mjs` guarantees zero drift in `SOUTH_HILL_AREAS`, `QUICK_JUMP_PRESETS`, and `SPOKANE_LOCAL_PLACES` at runtime with near-zero bytes!)*
2. `trailheads`: Array of curated trailhead definitions (exact existing `TrailheadMetadata` shape, **plus `area_id`** and **`classificationBounds`** or zone-matching metadata used by `osm.mjs` zone classification). At emit time, `spokane-trailheads.json` includes `area_id: sector.id` on every trailhead, eliminating the separate manual `TRAILHEAD_AREA_MAP` lookup table in `src/utils/geo.ts` (`classifySouthHillArea` reads `trailheadById.get(trailheadId)?.area_id` with `'south_hill_core'` fallback).
3. `curatedTrails`: Array of curated hero routes owned by trailheads in that sector (`CURATED_HERO_TRAILS` split cleanly by sector).
4. `landmarks`: Sector map annotations (`SOUTH_HILL_LANDMARKS` features previously hardcoded in `MapExplorer25D.tsx`, moved alongside their trails and emitted into `public/data/spokane-landmarks.geojson` — using strict ASCII characters for MapLibre glyphs).

### 5.3 Tiered Static Loading Lifecycle (`src/App.tsx` + `src/components/MapExplorer25D.tsx`)

1. **Stage 1 — Immediate First Paint (`fetch('./data/spokane-featured.geojson')`, `fetch('./data/spokane-trailheads.json')`, `fetch('./data/spokane-landmarks.geojson')`):**
   - Total Stage 1 payload drops from `~1,243 KB` down to `~387 KB` (`~69%` reduction).
   - Once Stage 1 resolves, `App` immediately renders the full interactive UI with all `51` hero routes, `38` trailheads, `30` webcams, map landmarks, and default `rocket-gulch` 3D scene.
   - Track `networkStatus: 'idle' | 'loading' | 'loaded' | 'error'` so `CommandCenterModal`, `TrailDrawer`, and deep-linking know whether the remaining `368` OSM routes are ready.
2. **Stage 2 — Background Hydration (`spokane-network.geojson` + `spokane-private-trails.geojson`):**
   - Scheduled via `requestIdleCallback` (with a `setTimeout(..., 300)` fallback for environments lacking `requestIdleCallback`, and cancelled cleanly on unmount) once Stage 1 completes, so initial MapLibre canvas setup and Stage 1 tile requests never compete with `861 KB` of secondary JSON parsing.
   - **Priority Trigger Bypass:** Immediately trigger Stage 2 without waiting for idle if ANY of the following occurs:
     1. Initial URL query `?trail=<id>` does not match any trail in Stage 1 (`spokane-featured.geojson`).
     2. User opens `Explore` tab in `TrailDrawer`.
     3. User clicks `All ... Trails` scope in `CommandCenterModal`.
     4. User selects a deep-linked trail not yet loaded.
   - **No Camera Jump / Flicker on Merge:** When Stage 2 finishes, merge `featuredFeatures.concat(networkFeatures)` into `trailsGeoJSON` via a clean state update that **preserves `selectedTrailId` and `cameraTarget`** (only updating MapLibre GeoJSON source data via `.setData()`, never re-creating the map or firing `flyTo`).
   - **Deep-Link Race Guard:** While `selectedTrailId` isn't found yet because Stage 2 is in flight, avoid overwriting `selectedTrailId` back to `rocket-gulch`; fall back visually to `rocket-gulch` until Stage 2 lands or resolves `loaded`, at which point an unknown ID falls back gracefully.
   - *(Minor design call: Notice `Explore (51)` vs `Explore (419)` tab badge — show live loaded count or e.g. `Explore (419)` once Stage 2 finishes ~0.5–1s after boot; similarly in `CommandCenterModal`, show `All Trails (Loading...)` if clicked before Stage 2 resolves.)*

### 5.4 On-Demand Field Guide (`spokane-guide.json` + Dynamic Filter Counts)

- Extract all data exports out of `src/data/palouseFreemanGuide.ts` into `data/guide/*.json` -> compiled into `public/data/spokane-guide.json` (`~138 KB`).
- Delete `src/data/palouseFreemanGuide.ts`; replace TypeScript interfaces only in a tiny type-only file `src/types/guide.ts` (`<1.5 KB`).
- When `CorridorGuideModal` mounts (via `React.lazy()`), fetch `./data/spokane-guide.json` once and cache the parsed payload in module memory so reopening the modal is instant (`0 ms` re-fetch). Render a compact loading skeleton inside the modal during the brief first fetch.
- **Dynamic Counts Everywhere:** Replace every hardcoded `(7)`, `(8)`, `(10)`, `(1)` string in `CorridorGuideModal.tsx` filter buttons with counts computed directly from `CORRIDOR_BENCHMARK_ROUTES` and `MASTER_ZONE_REFERENCE` inside `spokane-guide.json`, preventing count drift forever.

### 5.5 MapLibre DEM Sharing & Worker Offloading (`src/components/MapExplorer25D.tsx`)

1. Enable background contour computation:
   ```ts
   const contourDemSource = new mlcontour.DemSource({
     url: 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
     encoding: 'terrarium',
     maxzoom: 14,
     worker: true,
     cacheSize: 120,
   });
   ```
2. Replace duplicate remote `tiles` arrays on both `spokane-dem` and `spokane-hillshade-dem` sources with:
   ```ts
   tiles: [contourDemSource.sharedDemProtocolUrl],
   ```
   so Terrarium PNGs fetched for `spokane-dem`, `spokane-hillshade-dem`, and `contour-source` share one worker cache instead of issuing up to `3×` HTTP requests per tile.
3. Consume landmarks dynamically from `spokane-landmarks.geojson` passed from `App.tsx` (removing ~`290` lines of hardcoded `SOUTH_HILL_LANDMARKS` from `MapExplorer25D.tsx`, while keeping `ROCKET_GULCH_STAIRCASE_GEOJSON` in place or inside `spokane-landmarks.geojson` — *Minor design call: move `ROCKET_GULCH_STAIRCASE_GEOJSON` or keep the 5-coordinate stairs overlay explicitly named in `spokane-landmarks.geojson` / `south_hill_core.json`? Moving `SOUTH_HILL_LANDMARKS` to `spokane-landmarks.geojson` is clean, and keeping the tiny 5-point `ROCKET_GULCH_STAIRCASE_GEOJSON` line inside `MapExplorer25D.tsx` or `south_hill_core.json` doesn't hurt; keeping `ROCKET_GULCH_STAIRCASE_GEOJSON` as a 20-line overlay or exporting it into `public/data/spokane-landmarks.geojson` — let's keep `ROCKET_GULCH_STAIRCASE_GEOJSON` in `MapExplorer25D.tsx` OR export cleanly? Keeping the 20-line `LineString` in `MapExplorer25D.tsx` avoids mixing Point landmarks and LineString staircase layers in one GeoJSON source*).

### 5.6 Lazy Modal Code-Splitting (`src/App.tsx`)

- Wrap `AddressSearchModal`, `WebcamModal`, `CorridorGuideModal`, and `CommandCenterModal` with `React.lazy(() => import(...).then(m => ({ default: m.<Name> })))`.
- Keep them unmounted while closed (`isOpen === false`) wrapped cleanly in `<Suspense fallback={null}>` (or render `<Suspense fallback={<ModalLoadingSkeleton />}>` only when `isOpen` is true so initial DOM/startup pays zero cost and opening shows an immediate backdrop feedback if chunk hasn't prefetched yet).
- Prefetch modal chunks + `./data/spokane-guide.json` subtly on `onMouseEnter` / `onFocus` of the corresponding trigger buttons (`open-command-center-btn`, `open-corridor-guide-btn`, `explore-near-address-pill`, webcam buttons) and shortcut trigger (`Ctrl+K` / `Cmd+K`).
- Preload helper ensures zero race on fast clicks (e.g., Playwright E2E clicking `open-corridor-guide-btn` right after viewport switches).

### 5.7 Zero-Dependency Geodesic Math (`src/utils/geo.ts`, `package.json`, `vite.config.ts`)

- Replace `@turf/turf` (`point`, `distance`, `bearing`, `circle`) with small, pure TypeScript functions in `src/utils/geo.ts`:
  - `haversineDistanceMiles([lng1, lat1], [lng2, lat2])` (`R = 3958.7613 mi` WGS84 mean earth radius).
  - `initialBearingDegrees([lng1, lat1], [lng2, lat2])`.
  - `createRadiusGeoJSON(origin, radiusMiles)` computing a `72`-vertex destination-point geodesic polygon ring around `[origin.lng, origin.lat]`.
- Remove `@turf/turf` from `package.json` dependencies and `manualChunks.turf` from `vite.config.ts` (and run `npm install` or update `package-lock.json` cleanly, avoiding an unnecessary extra library chunk on every load).

### 5.8 Fast Integrity Validator (`scripts/validate-data.mjs` + `npm run validate:data`)

Validates both raw `data/` sources and built `public/data/*` artifacts in `<1s` (zero network access):
1. All 8 `SOUTH_HILL_AREAS` sector files exist and contain valid schema fields (`sector`, `trailheads`, `curatedTrails`, `landmarks`, `quickJumps`).
2. Zero duplicate `id`s across trailheads, curated trails, benchmarks, calendar rows, zone rows, and webcams.
3. Every trail `trailhead_id`, guide `trailId` / `trailheadId`, quickJump `trailId` / `trailheadId`, and benchmark `trailId` / `trailheadId` resolves to an existing trail / trailhead in built artifacts (with explicit allowlist check only if an informational row has optional omitted `trailId`).
4. Zero synthetic `/#\d+/` tokens inside any trail `properties.name`.
5. Every featured & network GeoJSON trail has `>= 2` valid `[lng, lat, elevM]` finite vertices and non-negative metrics (`length_mi > 0`, `elevation_gain_ft >= 0`).
6. No hardcoded/legacy stale paths remain (`public/data/spokane-trails.geojson` removed once split outputs land).

### 5.9 Parity & Performance Verification Plan

Before deleting legacy artifacts, run a baseline comparison script in CI/terminal verifying:
1. **Data Parity:** Built `spokane-featured.geojson` (`51` features) + `spokane-network.geojson` (`368` features) equals exact `419` trails, `38` trailheads, `30` webcams, `183` private features, identical featured `id`s, identical route `length_mi` (`±0.01 mi`) and `elevation_gain_ft` (`±2 ft`).
2. **Bundle & Network Improvement:** Record before/after sizes of `dist/assets/*.js` (`index` + modal chunks + eliminated `turf` chunk) and initial Stage 1 JSON bytes (`~1,243 KB` → `~387 KB`).
3. **E2E Regression + Worker Verification:** Update `tests/spokane-trails.spec.ts` ONLY if needed for lazy guide/modal load timing (e.g., waiting for lazy modal dialog content visibility cleanly) plus assert:
   - Initial Stage 1 loads featured trails before/independently of network trails, AND all 9 existing milestones (`01`..`18` screenshots, header `<108px`, `local-rules-card.y < 860`, `/#\d+/` negative check on `closest-trails-list`, Command Center `aria-sort` + `Ctrl+K`, Corridor Guide Zone 8) pass with `pageErrors: []` and `consoleErrors: []` (confirming `maplibre-contour` `worker: true` + `sharedDemProtocolUrl` produce zero WebWorker/CSP/MapLibre errors).

---

## 6. Design Calls Settled Explicitly

1. **Compiled Static Guide & Generated Tiny Metadata (`spokane-guide.json` + `src/data/sectorsMeta.ts`):** Guide prose (`~138 KB`) moves to on-demand `public/data/spokane-guide.json`, while lightweight sector labels (`SOUTH_HILL_AREAS`), `QUICK_JUMP_PRESETS`, `DEFAULT_ORIGIN`, and `SPOKANE_LOCAL_PLACES` (~`3–4 KB` total) are emitted by `scripts/build-trails.mjs` into `src/data/sectorsMeta.ts` so `data/sectors/*.json` remains the sole editable place even for quick-jumps and local address search places.
2. **Remove Legacy `public/data/spokane-trails.geojson` Cleanly:** Rather than shipping both the old `999 KB` file and the split files (which would bloat git and Pages artifacts), replace `spokane-trails.geojson` cleanly with `spokane-featured.geojson` + `spokane-network.geojson` and update any scripts/tests checking counts to inspect both.
3. **Stage 2 Idle Delay (`300 ms` + `requestIdleCallback`):** Use `requestIdleCallback` (timeout `1500ms`) or `setTimeout(300)` fallback, preempted immediately by `Explore` tab click, Command Center `All Trails`, or a non-hero `?trail=` URL param.
4. **Prefetch on Intent (`onMouseEnter` / `onFocus`):** Attach preloading callbacks to trigger buttons in `App.tsx` and `TrailDrawer.tsx` so modal clicks feel instantaneous even after `React.lazy()` code-splitting.

---

## 7. What's Left to the Builder

1. Write a one-time migration script during implementation to extract exact existing objects from `scripts/build-trails.mjs` and `src/data/palouseFreemanGuide.ts` into `data/sectors/*.json`, `data/guide/*.json`, `data/osm-naming-sectors.json`, and `data/private-trails.json` — do **not** re-type descriptions, coordinates, or 2026 rules by hand.
2. Determine internal helper function signatures across `scripts/pipeline/*.mjs` and unit/validation assertions inside `scripts/validate-data.mjs`.
3. Implement lightweight `<ModalFallback />` UI and exact React `<Suspense>` boundaries in `src/App.tsx`.

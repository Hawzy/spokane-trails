# Spokane Trail Explorer Pipeline & Desktop Load-Speed Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the trail pipeline into modular single-source JSON data files + pipeline stages, add a sub-second integrity validator, and cut desktop initial payload and MapLibre contour/DEM work for faster loading and smoother interaction.

**Architecture:** Extract all curated sector metadata, trails, landmarks, private exclusions, and Corridor Guide tables into `data/sectors/*.json`, `data/guide/*.json`, `data/osm-naming-sectors.json`, and `data/private-trails.json`, orchestrated by `scripts/pipeline/*` and verified offline by `scripts/validate-data.mjs`. Serve tiered static payloads (`spokane-featured.geojson` + `spokane-trailheads.json` + `spokane-landmarks.geojson` immediately; `spokane-network.geojson` + `spokane-private-trails.geojson` on idle/demand; `spokane-guide.json` on modal open), enable `maplibre-contour` `worker: true` with `sharedDemProtocolUrl`, lazy-load modals, and replace `@turf/turf` with zero-dependency spherical math.

**Tech Stack:** React 18, TypeScript, Vite 5, Tailwind CSS, MapLibre GL 4.7, `maplibre-contour@0.1.1`, Node 22+ (`node --experimental-strip-types --test`), Playwright.

**Spec:** [2026-11-21-pipeline-and-speed-design.md](file:///c:/github/agy/trails/docs/superpowers/specs/2026-11-21-pipeline-and-speed-design.md)

## Global Constraints

- **100% Static GitHub Pages:** Keep `base: './'` in `vite.config.ts`, relative `./data/...` fetches in `src/`, and committed `public/data/*` + `src/data/sectorsMeta.ts` so `.github/workflows/deploy.yml` builds cleanly offline without running Overpass.
- **Preserved `.cache/` Compatibility:** Keep Overpass JSON and Terrarium PNG tile formats in `.cache/` compatible so `npm run build:data` completes offline using cached tiles.
- **`maplibre-contour@0.1.1` Blob Worker Compatibility:** Use built-in inline Blob worker (`worker: true`) and `sharedDemProtocolUrl` via `setupMaplibre(maplibregl)` without extra Vite worker plugins.
- **Platform Commands:** Run local commands in Windows PowerShell 5 using `; if ($LASTEXITCODE -eq 0) { ... }` (never `&&`) and `npm.cmd` / `npx.cmd`; keep Linux Node 22 CI compatibility.
- **UI & Test Invariants:** Preserve `header.height < 108`, `local-rules-card.y < 860` at `1440x900`, zero `/#\d+/` in trail names or `closest-trails-list`, unique webcam IDs, and `pageErrors: []` / `consoleErrors: []` across all Playwright milestones.
- **Test Isolation:** Place Node unit tests in `tests-unit/*.test.mjs` so Playwright (`testDir: './tests'`) never executes them.

## Review Focus

1. **Non-hero URL deep-link (`/?trail=<osm-id>`) arriving before Stage 2 loads:** Must immediately trigger Stage 2 instead of resetting `selectedTrailId` back to `'rocket-gulch'`, display `'rocket-gulch'` safely while loading, and select the target non-hero trail cleanly when Stage 2 lands — pinned by unit/state logic + Playwright deep-link assertion in **Task 6**.
2. **Failed `spokane-guide.json` or Stage 2 fetch poisoning cached promises:** Rejections in `loadSpokaneGuide()` or Stage 2 loading must clear the in-flight promise cache and expose retry UI rather than locking the session broken — pinned by unit test in **Task 4**.
3. **Modal opened via click or `Ctrl+K` before lazy chunk or guide fetch resolves:** Must open `<dialog>` without Suspense crash, show accessible loading fallback, and honor Escape/close while loading — pinned by Playwright assertions + lazy fallback behavior in **Task 4** & **Task 6**.
4. **`maplibre-contour` `worker: true` + `sharedDemProtocolUrl` failing under Chromium WebGL/CSP:** Must produce zero console/worker errors while rendering 3D terrain relief, hillshade, and 20ft vector contours cleanly — pinned by Playwright runtime error + visual check in **Task 5** & **Task 6**.
5. **Silent data loss or metadata drift during monolith extraction:** Exact parity (`51` featured + `368` network = `419` trails, `38` trailheads stamped with `area_id`, `30` webcams, `183` private ways, hero `length_mi ±0.01`, `elevation_gain_ft ±2`) and synced `src/data/sectorsMeta.ts` — pinned by validator & parity tests in **Task 2** & **Task 3**.

## File Structure

| File | Responsibility |
|---|---|
| `src/utils/geodesic.ts` | Pure WGS84 Haversine miles, initial compass bearing, and 72-step geodesic circle GeoJSON (replaces `@turf/turf`) |
| `src/utils/geo.ts` | Re-exports generated `sectorsMeta.ts`, uses `geodesic.ts`, simplifies `classifySouthHillArea(trailheadId, trailheadById)` |
| `data/sectors/*.json` (8 files) | Single source of truth per radial sector: metadata, quick-jumps, trailheads (with zone bounds + webcams), hero trails, ASCII landmarks |
| `data/guide/*.json` (3 files) | Field guide KPIs/calendar (`overview.json`), `CORRIDOR_BENCHMARK_ROUTES` (`benchmarks.json`), `MASTER_ZONE_REFERENCE` + sub-trails + boundaries (`zones.json`) |
| `data/osm-naming-sectors.json`, `data/private-trails.json` | Fallback unnamed-way naming sectors and manual private/hazard exclusions |
| `scripts/pipeline/{load-content,osm,dem,metrics,emit,validate}.mjs` | Focused composable pipeline modules + integrity checker |
| `scripts/build-trails.mjs`, `scripts/validate-data.mjs` | Thin `build:data` orchestrator (~120 lines) and `<1s` offline `validate:data` CLI |
| `public/data/spokane-{featured,network,private-trails,landmarks}.geojson`, `spokane-trailheads.json`, `spokane-guide.json` | Tiered static runtime assets generated by `build:data` |
| `src/data/sectorsMeta.ts` | Tiny (~3–4 KB) generated TS exports (`SOUTH_HILL_AREAS`, `QUICK_JUMP_PRESETS`, `DEFAULT_ORIGIN`, `ADDRESS_PRESETS`, `SPOKANE_LOCAL_PLACES`) |
| `src/types/guide.ts`, `src/utils/guideLoader.ts` | Type-only Corridor Guide interfaces + cached lazy loader (`loadSpokaneGuide`, `prefetchSpokaneGuide`) |
| `src/components/CorridorGuideModal.tsx` | Fetches `spokane-guide.json` on open, shows loading/retry UI, computes filter/zone counts dynamically |
| `src/components/MapExplorer25D.tsx` | `worker: true`, `sharedDemProtocolUrl` DEM sharing, accepts `landmarksGeoJSON` prop instead of inline `SOUTH_HILL_LANDMARKS` |
| `src/App.tsx`, `src/components/TrailDrawer.tsx`, `src/components/CommandCenterModal.tsx` | Stage 1/Stage 2 loader, lazy modals + prefetch triggers, deep-link Stage 2 acceleration |

---

### Task 1: Zero-Dependency Geodesic Math

**Files:**
- Create: `src/utils/geodesic.ts`
- Modify: `src/utils/geo.ts:1-15,649-677,904-919`
- Modify: `package.json:15-24`
- Modify: `vite.config.ts:12-20`
- Test: `tests-unit/geo.test.mjs`

**Interfaces:**
- Consumes: `[number, number]` `[lng, lat]` coordinates and `OriginLocation`
- Produces:
  - `haversineDistanceMiles(from: [number, number], to: [number, number]): number`
  - `initialBearingDegrees(from: [number, number], to: [number, number]): number`
  - `createCirclePolygonFeature(center: [number, number], radiusMiles: number, steps?: number): GeoJSON.Feature<GeoJSON.Polygon>`

- [ ] **Step 1: Write the failing geodesic unit test**

Create `tests-unit/geo.test.mjs` testing `haversineDistanceMiles`, `initialBearingDegrees`, and `createCirclePolygonFeature` against known `@turf/turf` values in Spokane (`57th & Regal [-117.3695, 47.6025]` to `Rocket Gulch [-117.39927, 47.61374]` -> `~1.59 mi`, bearing `~299 deg NW`; `5 mi` circle -> `72` steps / `73` closed coordinates with `first === last`).

- [ ] **Step 2: Run unit test to verify it fails**

Run: `node --experimental-strip-types --test tests-unit/geo.test.mjs`  
Expected: FAIL (`Cannot find module '../src/utils/geodesic.ts'`).

- [ ] **Step 3: Implement `src/utils/geodesic.ts` and rewire `src/utils/geo.ts`, `package.json`, `vite.config.ts`**

1. Implement `haversineDistanceMiles`, `initialBearingDegrees`, and `createCirclePolygonFeature` (`R = 3958.7613` miles, closed 73-vertex spherical destination ring) in `src/utils/geodesic.ts`.
2. Replace `import * as turf from '@turf/turf'` in `src/utils/geo.ts` (`computeProximityStats` + `createRadiusGeoJSON`) with calls to `geodesic.ts`.
3. Remove `"@turf/turf"` from `package.json` dependencies, remove `turf: ['@turf/turf']` from `manualChunks` in `vite.config.ts`, and run `npm.cmd install` so `package-lock.json` is clean.

- [ ] **Step 4: Run tests and production build to verify pass**

Run: `node --experimental-strip-types --test tests-unit/geo.test.mjs ; if ($LASTEXITCODE -eq 0) { npm.cmd run build }`  
Expected: PASS (`tests-unit/geo.test.mjs` 100%, `tsc -b && vite build` 0 errors, no `turf-*.js` emitted in `dist/assets/`).

- [ ] **Step 5: Commit**

```powershell
git add src/utils/geodesic.ts src/utils/geo.ts package.json package-lock.json vite.config.ts tests-unit/geo.test.mjs ; if ($LASTEXITCODE -eq 0) { git commit -m "perf(geo): replace @turf/turf with zero-dependency geodesic math" }
```

---

### Task 2: Single-Source Content Registry (`data/`) & Offline Validator

**Files:**
- Create: `data/sectors/*.json` (8 files matching `SOUTH_HILL_AREAS` IDs)
- Create: `data/guide/overview.json`, `data/guide/benchmarks.json`, `data/guide/zones.json`
- Create: `data/osm-naming-sectors.json`, `data/private-trails.json`
- Create: `scripts/pipeline/validate.mjs`, `scripts/validate-data.mjs`
- Modify: `package.json:7-15` (add `"validate:data"` and `"test:unit"`)
- Test: `tests-unit/validate-data.test.mjs`

**Interfaces:**
- Consumes: `data/sectors/*.json`, `data/guide/*.json`, `data/osm-naming-sectors.json`, `data/private-trails.json`, and built `public/data/*` + `src/data/sectorsMeta.ts`
- Produces:
  - Schema for `data/sectors/<id>.json`: `{ sector: SouthHillAreaMeta & { quickJumps, localPlaces? }, trailheads: Array<TrailheadMetadata & { area_id?, classificationRules }>, curatedTrails: CuratedHeroTrailInput[], landmarks: LandmarkFeatureInput[] }`
  - `validateRegistry(rootDir: string): { errors: string[], stats: Record<string, number> }` and `validateBuiltArtifacts(rootDir: string): { errors: string[], stats: Record<string, number> }` in `scripts/pipeline/validate.mjs`
  - CLI `node scripts/validate-data.mjs` exiting `1` with diagnostics on any validation failure and `0` on success.

- [ ] **Step 1: Snapshot pre-refactor baseline metrics for parity testing**

Run a short read-only `node -e` script writing `.cache/refactor-baseline.json` (gitignored `.cache/`) capturing exact pre-refactor totals (`419` trails, `51` hero IDs + `length_mi` + `elevation_gain_ft`, `38` trailhead IDs, `30` webcam IDs, `183` private feature IDs, `CORRIDOR_BENCHMARK_ROUTES.length`, `MASTER_ZONE_REFERENCE.length`, `SEASONAL_ACCESS_CALENDAR.length`, `SOUTH_HILL_LANDMARKS.features.length`).

- [ ] **Step 2: Write failing unit tests for `scripts/pipeline/validate.mjs` in `tests-unit/validate-data.test.mjs`**

Assert that `validateRegistry` and `validateBuiltArtifacts` pass cleanly on a valid fixture directory and FAIL with descriptive messages on: (a) duplicate trailhead/trail/webcam IDs, (b) dangling benchmark or calendar `trailId`, (c) missing one of the 8 `SOUTH_HILL_AREAS` sector files, (d) `/#\d+/` inside any trail `properties.name`, (e) non-finite or `< 2` coordinate vertices, and (f) out-of-sync `sectorsMeta.ts` quick-jump IDs (Review Focus #5).

- [ ] **Step 3: Run unit test to verify failure**

Run: `node --test tests-unit/validate-data.test.mjs`  
Expected: FAIL (`Cannot find module '../scripts/pipeline/validate.mjs'`).

- [ ] **Step 4: Scripted extraction of existing inline objects into `data/` + implement validator**

1. Run a temporary migration script (reading `scripts/build-trails.mjs`, `src/data/palouseFreemanGuide.ts`, `src/utils/geo.ts`, and `src/components/MapExplorer25D.tsx` via ESM import / clean AST evaluation, then deleting the temporary script immediately once written) to generate exact verbatim JSON files in `data/sectors/*.json`, `data/guide/*.json`, `data/osm-naming-sectors.json`, and `data/private-trails.json`. Verify JSON parses cleanly and baseline item counts match `.cache/refactor-baseline.json` (`38` trailheads, `51` curated trails, `30` webcams).
2. Implement `scripts/pipeline/validate.mjs` and `scripts/validate-data.mjs` checking every invariant in Review Focus #5 + Goal section (`data/` registry checks always run; built `public/data/*` + `sectorsMeta.ts` checks run when artifacts exist or `--built` is passed). Add `"validate:data": "node scripts/validate-data.mjs"` and `"test:unit": "node --experimental-strip-types --test tests-unit/*.test.mjs"` to `package.json`.

- [ ] **Step 5: Run tests and offline validator**

Run: `node --test tests-unit/validate-data.test.mjs ; if ($LASTEXITCODE -eq 0) { npm.cmd run validate:data }`  
Expected: PASS (`validate-data.test.mjs` passes all 6 failure cases; `validate:data` exits `0` reporting registry counts matching baseline).

- [ ] **Step 6: Commit**

```powershell
git add data scripts/pipeline/validate.mjs scripts/validate-data.mjs tests-unit/validate-data.test.mjs package.json ; if ($LASTEXITCODE -eq 0) { git commit -m "refactor(data): extract single-source sector/guide JSON registry and add offline validator" }
```

---

### Task 3: Modular Pipeline (`scripts/pipeline/*`), Thin `build-trails.mjs` & Tiered Outputs

**Files:**
- Create: `scripts/pipeline/load-content.mjs`, `scripts/pipeline/osm.mjs`, `scripts/pipeline/dem.mjs`, `scripts/pipeline/metrics.mjs`, `scripts/pipeline/emit.mjs`
- Modify: `scripts/build-trails.mjs` (reduce from ~6,693 lines to ~120 lines orchestrating pipeline modules)
- Create: `public/data/spokane-featured.geojson`, `public/data/spokane-network.geojson`, `public/data/spokane-landmarks.geojson`, `public/data/spokane-guide.json`, `src/data/sectorsMeta.ts`
- Update: `public/data/spokane-trailheads.json` (adds `area_id`), `public/data/spokane-private-trails.geojson`
- Test: `tests-unit/pipeline-parity.test.mjs`

**Interfaces:**
- Consumes: `data/` registry via `loadContent(rootDir)` and cached Overpass/Terrarium tiles in `.cache/`
- Produces:
  - `public/data/spokane-featured.geojson` (51 `hero: true` 3D features)
  - `public/data/spokane-network.geojson` (368 `hero: false` 3D features)
  - `public/data/spokane-private-trails.geojson` (183 features)
  - `public/data/spokane-trailheads.json` (38 trailheads stamped with `area_id`)
  - `public/data/spokane-landmarks.geojson` (all sector landmarks)
  - `public/data/spokane-guide.json` (structured payload matching `CorridorGuidePayload` in Task 4)
  - `src/data/sectorsMeta.ts` (typed generated constants `SOUTH_HILL_AREAS`, `QUICK_JUMP_PRESETS`, `DEFAULT_ORIGIN`, `ADDRESS_PRESETS`, `SPOKANE_LOCAL_PLACES`)

- [ ] **Step 1: Write failing parity test in `tests-unit/pipeline-parity.test.mjs`**

Assert existence and exact parity of the tiered artifacts (`spokane-featured.geojson` === `51`, `spokane-network.geojson` === `368`, zero overlapping IDs, combined `419`, `spokane-trailheads.json` === `38` all with valid `area_id`, `spokane-private-trails.geojson` === `183`, `spokane-landmarks.geojson` matching baseline count, `spokane-guide.json` matching baseline array counts, and every hero trail matching `.cache/refactor-baseline.json` within `±0.01 mi` length and `±2 ft` elevation gain). Also run `validateBuiltArtifacts(ROOT)`.

- [ ] **Step 2: Run parity test to verify failure**

Run: `node --test tests-unit/pipeline-parity.test.mjs`  
Expected: FAIL (`ENOENT: spokane-featured.geojson` not yet emitted).

- [ ] **Step 3: Implement `scripts/pipeline/{load-content,osm,dem,metrics,emit}.mjs` and slim `scripts/build-trails.mjs`**

1. Preserve `classifyZoneAndTrailhead` priority order (`lng > -117.045` North Idaho guard first, then WA bounding checks loaded from sector definitions + existing fallbacks) and `deriveAuthenticBluffName` + `.cache/` Terrarium/Overpass formats verbatim inside `osm.mjs` / `dem.mjs` / `metrics.mjs`.
2. Implement `emit.mjs` to write the 6 static JSON/GeoJSON files under `public/data/` + formatted `src/data/sectorsMeta.ts` cleanly, then invoke `validateBuiltArtifacts(ROOT)` at the end of `scripts/build-trails.mjs` before exiting. Keep `spokane-trails.geojson` untouched until Task 6 cleans it up (so `src/App.tsx` still builds on every commit along the way).

- [ ] **Step 4: Run `npm.cmd run build:data`, `npm.cmd run validate:data`, and parity test**

Run: `npm.cmd run build:data ; if ($LASTEXITCODE -eq 0) { node --test tests-unit/pipeline-parity.test.mjs }`  
Expected: PASS (`build:data` completes offline from `.cache/`, `validate:data` exits `0`, `pipeline-parity.test.mjs` passes 100%).

- [ ] **Step 5: Commit**

```powershell
git add scripts/pipeline scripts/build-trails.mjs public/data/spokane-featured.geojson public/data/spokane-network.geojson public/data/spokane-landmarks.geojson public/data/spokane-guide.json public/data/spokane-trailheads.json public/data/spokane-private-trails.geojson src/data/sectorsMeta.ts tests-unit/pipeline-parity.test.mjs ; if ($LASTEXITCODE -eq 0) { git commit -m "refactor(pipeline): modularize build-trails and emit tiered static assets + sectorsMeta" }
```

---

### Task 4: On-Demand Field Guide (`spokane-guide.json`), Generated `sectorsMeta` & Legacy Guide Removal

**Files:**
- Create: `src/types/guide.ts`
- Create: `src/utils/guideLoader.ts`
- Modify: `src/types/trails.ts` (add `area_id?: SouthHillAreaId`, `LandmarksGeoJSON`, `SectorMeta`)
- Modify: `src/utils/geo.ts` (import & re-export `SOUTH_HILL_AREAS`, `QUICK_JUMP_PRESETS`, `DEFAULT_ORIGIN`, `ADDRESS_PRESETS`, `SPOKANE_LOCAL_PLACES` from `../data/sectorsMeta`; remove duplicate arrays & `TRAILHEAD_AREA_MAP`, resolving via `trailhead?.area_id` or lightweight generated lookup map)
- Modify: `src/components/CorridorGuideModal.tsx` (fetch `spokane-guide.json` via `loadSpokaneGuide()`, add loading/error retry UI inside `<dialog>`, compute all filter counts dynamically from arrays)
- Remove: `src/data/palouseFreemanGuide.ts`
- Test: `tests-unit/guide-loader.test.mjs`

**Interfaces:**
- Consumes: `public/data/spokane-guide.json`, `src/data/sectorsMeta.ts`
- Produces:
  - `CorridorGuidePayload` interface in `src/types/guide.ts` containing exact keys matching migrated exports: `MONTH_LABELS`, `COUNTY_SEASON_NOTE_2026`, `CROSS_CORRIDOR_KPIS`, `PRE_TRIP_CHECKLIST_2026`, `CROSS_BORDER_COMPARISON_ROWS`, `OPERATIONAL_CONDITIONS_2026`, `SEASONAL_ACCESS_CALENDAR`, `CORRIDOR_BENCHMARK_ROUTES`, `MASTER_ZONE_REFERENCE`, `MICA_PEAK_SUBTRAILS`, `BOUNDARY_REALITIES`, `NORTH_IDAHO_SUBTRAILS`, `SOUTHWEST_TRANSECTS_AND_SUBTRAILS`, `SOUTHWEST_AGENCY_SPLITS`, `SOUTH_HILL_VALLEY_SUBTRAILS`
  - `loadSpokaneGuide(fetcher?: typeof fetch): Promise<CorridorGuidePayload>`, `prefetchSpokaneGuide(fetcher?: typeof fetch): void`, `resetGuideCacheForTest(): void` in `src/utils/guideLoader.ts`

- [ ] **Step 1: Write failing unit tests in `tests-unit/guide-loader.test.mjs`**

Test: (a) concurrent `loadSpokaneGuide(mockFetch)` calls issue `mockFetch` once and resolve the same cached payload; (b) if `mockFetch` rejects once, the cache is cleared cleanly so the subsequent `loadSpokaneGuide(mockFetch)` call retries and succeeds (Review Focus #2); (c) `prefetchSpokaneGuide` swallows network failures silently and allows subsequent retry.

- [ ] **Step 2: Run unit test to verify failure**

Run: `node --experimental-strip-types --test tests-unit/guide-loader.test.mjs`  
Expected: FAIL (`Cannot find module '../src/utils/guideLoader.ts'`).

- [ ] **Step 3: Create `src/types/guide.ts`, implement `src/utils/guideLoader.ts`, wire `sectorsMeta.ts`, refactor `CorridorGuideModal.tsx`, and delete `palouseFreemanGuide.ts`**

1. Define `CorridorGuidePayload` and move guide interfaces (`CalendarMonthStatus`, `SeasonalFacilityRow`, `CorridorRouteBenchmark`, `MasterZoneEntry`, `CrossBorderRuleRow`, `MicaSubTrailRow`, `BoundaryRealityItem`) into `src/types/guide.ts`.
2. Implement `loadSpokaneGuide`, `prefetchSpokaneGuide`, and `resetGuideCacheForTest` in `src/utils/guideLoader.ts` (clearing in-flight `cachePromise` inside `.catch(...)`).
3. Update `src/types/trails.ts` (`area_id`, `LandmarksGeoJSON`) and `src/utils/geo.ts` (consume generated `src/data/sectorsMeta.ts` — keep `classifySouthHillArea(trailheadId, trailheads?)` backward compatible for existing callers while looking up `area_id` from generated `TRAILHEAD_AREA_MAP` inside `sectorsMeta.ts` or optional `trailheads`).
4. Refactor `src/components/CorridorGuideModal.tsx` to load `guide` state asynchronously on `isOpen`, display an inline loading spinner or `"Retry Loading Guide"` button on fetch error (keeping `data-testid="corridor-guide-modal"` rendered cleanly), and derive every benchmark/zone filter label count dynamically via `CORRIDOR_BENCHMARK_ROUTES.filter(...)` and `MASTER_ZONE_REFERENCE.filter(...)`.
5. Remove `src/data/palouseFreemanGuide.ts`.

- [ ] **Step 4: Run unit tests and TypeScript + Vite build**

Run: `npm.cmd run test:unit ; if ($LASTEXITCODE -eq 0) { npm.cmd run build }`  
Expected: PASS (`test:unit` passes all specs including `guide-loader.test.mjs`; `npm run build` succeeds with smaller main chunk).

- [ ] **Step 5: Commit**

```powershell
git rm -f src/data/palouseFreemanGuide.ts ; if ($LASTEXITCODE -eq 0) { git add src/types/ src/utils/ src/components/CorridorGuideModal.tsx tests-unit/guide-loader.test.mjs } ; if ($LASTEXITCODE -eq 0) { git commit -m "perf(guide): load Corridor Guide on-demand from spokane-guide.json and wire sectorsMeta" }
```

---

### Task 5: Worker Contours, Shared DEM Protocol & Dynamic Landmarks in `MapExplorer25D.tsx`

**Files:**
- Modify: `src/components/MapExplorer25D.tsx:25-115,395-555,1185-1230` (enable `worker: true`, use `sharedDemProtocolUrl`, add `landmarksGeoJSON?: LandmarksGeoJSON | null` prop, update `'south-hill-landmarks'` source dynamically, remove inline `SOUTH_HILL_LANDMARKS`)
- Modify: `src/App.tsx:720-745` (temporarily pass `landmarksGeoJSON={null}` or fetch `./data/spokane-landmarks.geojson` cleanly before Task 6 full loading wiring so app compiles smoothly; Task 6 finishes full tiered loading)

**Interfaces:**
- Consumes: `landmarksGeoJSON: LandmarksGeoJSON | null` prop from `App.tsx`, `contourDemSource.sharedDemProtocolUrl` from `maplibre-contour@0.1.1`
- Produces: Single shared worker DEM tile pipeline across terrain, hillshade, and 20ft contours + dynamically updated `'south-hill-landmarks'` GeoJSON source

- [ ] **Step 1: Verify baseline `npm.cmd run build` passes before edits**

Run: `npm.cmd run build`

- [ ] **Step 2: Update `contourDemSource` and DEM sources in `src/components/MapExplorer25D.tsx`**

1. Set `worker: true` in `new mlcontour.DemSource(...)` ([MapExplorer25D.tsx:26-32](file:///c:/github/agy/trails/src/components/MapExplorer25D.tsx#L26-L32)).
2. Point both `spokane-dem.tiles` and `spokane-hillshade-dem.tiles` to `[contourDemSource.sharedDemProtocolUrl]` ([MapExplorer25D.tsx:441-455](file:///c:/github/agy/trails/src/components/MapExplorer25D.tsx#L441-L455)).
3. Replace hardcoded `SOUTH_HILL_LANDMARKS` constant (~290 lines) with optional `landmarksGeoJSON: LandmarksGeoJSON | null` prop defaulting `'south-hill-landmarks'` to `{ type: 'FeatureCollection', features: [] }` and syncing via `useEffect` + `src.setData(...)` on `mapLoaded`. Notice keep `ROCKET_GULCH_STAIRCASE_GEOJSON` line overlay intact.

- [ ] **Step 3: Temporarily wire `landmarksGeoJSON={null}` or direct fetch cleanly in `src/App.tsx` and build**

Run: `npm.cmd run build`  
Expected: PASS (`0` TypeScript errors, reduced bundle size in `MapExplorer25D`).

- [ ] **Step 4: Commit**

```powershell
git add src/components/MapExplorer25D.tsx src/App.tsx ; if ($LASTEXITCODE -eq 0) { git commit -m "perf(map): enable contour worker, shared DEM protocol, and dynamic landmarks GeoJSON" }
```

---

### Task 6: Two-Stage Hydration, Lazy Code-Split Modals, Legacy Cleanup & E2E Proof

**Files:**
- Modify: `src/App.tsx` (Stage 1 immediate + Stage 2 idle/triggered loading, URL deep-link Stage 2 acceleration + preservation guard, `React.lazy` modals + `<Suspense>` + hover/focus prefetch, mobile triggers if touched — leave mobile classes untouched unless needed)
- Modify: `src/components/TrailDrawer.tsx`, `src/components/CommandCenterModal.tsx` (accept `networkStatus` + trigger `onRequireFullNetwork()` on switching to `Explore` or `All Trails`; also attach prefetch on hover/focus)
- Remove: `public/data/spokane-trails.geojson`
- Modify: `package.json`, `.github/workflows/deploy.yml` (run `npm run validate:data` in CI & `"verify"` script)
- Modify: `tests/spokane-trails.spec.ts` (verify Stage 1 fast boot, non-hero deep-link `/?trail=<osm-id>` loading cleanly without fallback regression, zero console/worker errors across terrain/contour/hillshade & all 9 milestones)
- Test: `tests-unit/hydration.test.mjs`, `tests/spokane-trails.spec.ts`

**Interfaces:**
- Consumes: `./data/spokane-featured.geojson`, `./data/spokane-trailheads.json`, `./data/spokane-landmarks.geojson`, `./data/spokane-network.geojson`, `./data/spokane-private-trails.geojson`, `loadSpokaneGuide` / `prefetchSpokaneGuide`
- Produces:
  - `src/utils/trailHydration.ts`: `shouldAccelerateNetworkLoad(opts: { initialTrailId: string; featuredIds: ReadonlySet<string>; activeTab?: string; commandScope?: string }): boolean` and `resolveSelectedTrail<T extends { properties: { id: string } }>(features: readonly T[], requestedId: string, networkStatus: 'idle' | 'loading' | 'loaded' | 'error'): { displayTrail: T | null; resolvedId: string; preserveRequestedId: boolean }`
  - `TrailDrawerProps` adds `onRequireFullNetwork?: () => void;` (called when clicking the `Explore` tab) and `networkStatus?: 'idle' | 'loading' | 'loaded' | 'error';`
  - `CommandCenterModalProps` adds `onRequireFullNetwork?: () => void;` (called when clicking `All Trails`) and `networkStatus?: 'idle' | 'loading' | 'loaded' | 'error';`

- [ ] **Step 1: Write failing unit tests in `tests-unit/hydration.test.mjs`**

Test `shouldAccelerateNetworkLoad(opts)` and `resolveSelectedTrail(features, requestedId, networkStatus)` in `src/utils/trailHydration.ts` proving:
1. Initial `?trail=iller-creek-loop` (non-hero) sets `shouldAccelerateNetworkLoad({ initialTrailId: 'iller-creek-loop', featuredIds }) === true` when Stage 1 (`featured`) loads without it (Review Focus #1).
2. While `networkStatus !== 'loaded'`, `resolveSelectedTrail` falls back visually to `'rocket-gulch'` (`displayTrail.properties.id === 'rocket-gulch'`) while returning `{ resolvedId: 'rocket-gulch', preserveRequestedId: true }` so `selectedTrailId` (`'iller-creek-loop'`) is not clobbered.
3. Once Stage 2 merges `iller-creek-loop` into `features`, `resolveSelectedTrail` returns `displayTrail.properties.id === 'iller-creek-loop'` (`preserveRequestedId: false`).
4. If `networkStatus === 'loaded'` and `?trail=non-existent` is truly invalid, fallback returns `{ resolvedId: 'rocket-gulch', preserveRequestedId: false }`.

- [ ] **Step 2: Run unit test to verify failure**

Run: `node --experimental-strip-types --test tests-unit/hydration.test.mjs`  
Expected: FAIL (`Cannot find module '../src/utils/trailHydration.ts'`).

- [ ] **Step 3: Implement `src/utils/trailHydration.ts`, update `src/App.tsx`, `TrailDrawer.tsx`, `CommandCenterModal.tsx`, `package.json`, `.github/workflows/deploy.yml`, and remove legacy `spokane-trails.geojson`**

1. Create `src/utils/trailHydration.ts` matching `hydration.test.mjs`.
2. In `src/App.tsx`:
   - Fetch Stage 1 (`spokane-featured.geojson`, `spokane-trailheads.json`, `spokane-landmarks.geojson`).
   - Start Stage 2 (`spokane-network.geojson`, `spokane-private-trails.geojson`) via `requestIdleCallback(..., { timeout: 1500 })` / `setTimeout(..., 300)` fallback, OR immediately when `shouldAccelerateNetworkLoad(...)` triggers (`non-hero ?trail=`, `Explore` tab click, `All Trails` click). Keep `selectedTrailId` preserved while Stage 2 is pending, and clear pending fetch state cleanly if Stage 2 rejects so retries succeed.
   - Code-split `AddressSearchModal`, `WebcamModal`, `CorridorGuideModal`, `CommandCenterModal` with `React.lazy()` + `<Suspense fallback={null}>` (rendering lightweight modal spinner only while open if chunk is still loading), and prefetch chunks + `prefetchSpokaneGuide()` on hover/focus or `Ctrl+K`.
3. Delete `public/data/spokane-trails.geojson`.
4. Add `npm run validate:data` to `package.json`'s `verify` script and `.github/workflows/deploy.yml`.
5. Update `tests/spokane-trails.spec.ts` to add a non-hero deep-link Stage 2 test case (`/?trail=iller-creek-loop`), confirm `spokane-featured.geojson` serves Stage 1 cleanly and `spokane-network.geojson` merges cleanly without errors, confirm zero `consoleErrors` / `pageErrors` with `worker: true` + `sharedDemProtocolUrl`, and verify Milestones 1–9 screenshots (`01`..`18`).

- [ ] **Step 4: Run full verification suite (unit tests, data validation, production build, Playwright E2E) + inspect bundle/payload sizes**

Run:
```powershell
npm.cmd run test:unit ; if ($LASTEXITCODE -eq 0) { npm.cmd run validate:data } ; if ($LASTEXITCODE -eq 0) { npm.cmd run build } ; if ($LASTEXITCODE -eq 0) { npx.cmd playwright test }
```
Also inspect `dist/assets/` bundle sizes and `artifacts/screenshots/{01,17,18}*.png` via `read_file`.  
Expected: `test:unit` PASS, `validate:data` exits `0`, `npm run build` PASS (zero `turf` chunk, lazy modal chunks split cleanly), `npx playwright test` PASS (`pageErrors: []`, `consoleErrors: []`, layout invariants satisfied).

- [ ] **Step 5: Commit**

```powershell
git add -A ; if ($LASTEXITCODE -eq 0) { git commit -m "perf: two-stage static trail hydration, lazy modals, and full E2E verification" }
```

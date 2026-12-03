# Hub Trails Floating Selector Palette Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a lazy-loaded, non-blocking floating "Hub Trails" selector palette beside `TrailDrawer` (triggered from UI pills or 3D map trailhead pins) for rapid-fire live 3D comparison of sibling trails at any of the 38 Spokane/Idaho trailhead hubs.

**Architecture:** Extract pure hub-grouping, fallback-safe filtering/sorting, `ArrowUp`/`ArrowDown` stepping, and angle-preserving midpoint camera math into `src/utils/hubTrails.ts`. Render a non-modal `<dialog popover="manual">` (`src/components/HubTrailsPalette.tsx`, lazy-loaded via `React.lazy`) styled via `:is([open], :popover-open)` so the map and `TrailDrawer` stay interactive while open. Wire map `trailhead-circles` clicks, compact drawer/header triggers, and `durationMs: 450` sibling camera glides in `MapExplorer25D.tsx`, `TrailDrawer.tsx`, and `App.tsx`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, MapLibre GL JS v4, Node `node:test` (`--experimental-strip-types`), Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-03-hub-trails-palette-design.md`

## Global Constraints

- Pure static client-side build (`base: './'`, zero new npm dependencies).
- Lazy-load `HubTrailsPalette` (`React.lazy`) so `HubTrailsPalette` is NOT fetched on initial cold boot and initial HTML-referenced gzipped JS (`~76 KB`) does not regress.
- Maintain `<header>` height `< 108px` and `[data-testid="local-rules-card"]` `y < 860px` at `1440×900`.
- Non-modal `<dialog popover="manual">` (with `dialog.show()` fallback when `showPopover` is absent) — no modal backdrop, no inert page, and never closes when clicking trails, scrubbing the elevation chart, or rotating the 3D map.

## Review Focus

1. **Overlapping map trailhead pin vs. trail line click:** Clicking a `trailhead-circles` dot on the 3D map must open/focus that trailhead in `HubTrailsPalette` without also firing an underlying `trails-core`/`trails-casing` trail click.
2. **External trail selection while palette is open:** Selecting a trail in another zone (via top preset pills, `Explore (419)`, or map click) while `HubTrailsPalette` is open must sync the palette's active trailhead to the newly selected trail's `trailhead_id`.
3. **Hub with zero hero trails (`antoine-peak-west`, `spokane-temple-browns-pines`) under `★ Featured` filter:** When `onlyFeatured` is active on a hub whose `heroCount === 0`, `filterAndSortHubTrails` must gracefully return all trails at that hub (`effectiveOnlyFeatured: false`) rather than rendering an empty list.
4. **Stale search query across hub switches:** Switching trailheads via the `<select>` dropdown must clear `filterQuery` so a search term typed for Rocket Gulch does not hide all routes at the newly selected hub.
5. **Arrow-key stepping vs. form controls:** `ArrowUp`/`ArrowDown` rapid-stepping must only fire inside the trail list container, never hijacking `<select>` or filter `<input>` keystrokes.

---

### Task 1: Hub Trails Pure Logic & Camera Helpers

**Files:**
- Create: `src/utils/hubTrails.ts`
- Test: `tests-unit/hub-trails.test.mjs`

**Interfaces:**
- Consumes: `TrailFeature`, `TrailheadMetadata`, `CameraView` from `src/types/trails.ts`; `haversineDistanceMiles` or inline midpoint helper (use pure coordinate math so Node `--experimental-strip-types` runs without bundler aliases).
- Produces:
  - `export type HubSortMode = 'featured' | 'short' | 'climb';`
  - `export interface ZoneHubGroup { zone: string; hubs: Array<{ id: string; name: string; totalCount: number; featuredCount: number }>; }`
  - `export function groupTrailheadsByZone(trailheads: readonly TrailheadMetadata[], trails: readonly TrailFeature[]): ZoneHubGroup[]`
  - `export function filterAndSortHubTrails(opts: { trails: readonly TrailFeature[]; trailheadId: string; onlyFeatured: boolean; sortBy: HubSortMode; query: string }): { items: TrailFeature[]; totalAtHub: number; featuredAtHub: number; effectiveOnlyFeatured: boolean }`
  - `export function stepTrailSelection(trailIds: readonly string[], currentTrailId: string, delta: 1 | -1): string | null`
  - `export function buildSiblingGlideCamera(trail: Pick<TrailFeature, 'geometry'>, currentCamera: CameraView): CameraView`

- [ ] **Step 1: Write failing unit tests in `tests-unit/hub-trails.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSiblingGlideCamera,
  filterAndSortHubTrails,
  groupTrailheadsByZone,
  stepTrailSelection,
} from '../src/utils/hubTrails.ts';

const sampleTrailheads = [
  { id: 'rocket-gulch-market', name: 'Rocket Gulch & High Drive Bluff', zone: 'South Hill / High Drive Bluff' },
  { id: 'antoine-peak-west', name: 'Antoine Peak West', zone: 'Spokane Valley / North' },
];

const sampleTrails = [
  {
    properties: { id: 'rg-short', name: 'Rocket Gulch', trailhead_id: 'rocket-gulch-market', hero: true, length_mi: 1.3, elevation_gain_ft: 384 },
    geometry: { type: 'LineString', coordinates: [[-117.40, 47.61, 700], [-117.41, 47.62, 600]] },
  },
  {
    properties: { id: 'rg-long-climb', name: 'High Drive Spine', trailhead_id: 'rocket-gulch-market', hero: false, length_mi: 4.8, elevation_gain_ft: 640 },
    geometry: { type: 'LineString', coordinates: [[-117.40, 47.60, 700], [-117.42, 47.63, 710]] },
  },
  {
    properties: { id: 'antoine-net', name: 'Antoine Summit Loop', trailhead_id: 'antoine-peak-west', hero: false, length_mi: 5.2, elevation_gain_ft: 1120 },
    geometry: { type: 'LineString', coordinates: [[-117.18, 47.75, 800], [-117.17, 47.76, 950]] },
  },
];

test('groupTrailheadsByZone groups hubs by zone with total and featured trail counts', () => {
  const groups = groupTrailheadsByZone(sampleTrailheads, sampleTrails);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].hubs[0].totalCount, 2);
  assert.equal(groups[0].hubs[0].featuredCount, 1);
  assert.equal(groups[1].hubs[0].featuredCount, 0);
});

test('filterAndSortHubTrails filters, sorts, and falls back when a hub has 0 featured trails', () => {
  const rgFeatured = filterAndSortHubTrails({
    trails: sampleTrails,
    trailheadId: 'rocket-gulch-market',
    onlyFeatured: true,
    sortBy: 'featured',
    query: '',
  });
  assert.equal(rgFeatured.effectiveOnlyFeatured, true);
  assert.deepEqual(rgFeatured.items.map((t) => t.properties.id), ['rg-short']);

  // Review Focus #3: hub with 0 hero trails falls back to showing all trails at hub
  const antoineFallback = filterAndSortHubTrails({
    trails: sampleTrails,
    trailheadId: 'antoine-peak-west',
    onlyFeatured: true,
    sortBy: 'featured',
    query: '',
  });
  assert.equal(antoineFallback.effectiveOnlyFeatured, false);
  assert.deepEqual(antoineFallback.items.map((t) => t.properties.id), ['antoine-net']);

  const rgClimb = filterAndSortHubTrails({
    trails: sampleTrails,
    trailheadId: 'rocket-gulch-market',
    onlyFeatured: false,
    sortBy: 'climb',
    query: 'spine',
  });
  assert.deepEqual(rgClimb.items.map((t) => t.properties.id), ['rg-long-climb']);
});

test('stepTrailSelection steps forward/backward and handles missing active trail', () => {
  const ids = ['a', 'b', 'c'];
  assert.equal(stepTrailSelection(ids, 'a', 1), 'b');
  assert.equal(stepTrailSelection(ids, 'c', 1), 'c');
  assert.equal(stepTrailSelection(ids, 'a', -1), 'a');
  assert.equal(stepTrailSelection(ids, 'unknown', 1), 'a');
  assert.equal(stepTrailSelection([], 'a', 1), null);
});

test('buildSiblingGlideCamera moves center to trail midpoint while preserving zoom, pitch, and bearing', () => {
  const cam = buildSiblingGlideCamera(sampleTrails[0], {
    center: [-117.3695, 47.6025],
    zoom: 15.8,
    pitch: 67,
    bearing: 42,
  });
  assert.deepEqual(cam.center, [-117.41, 47.62]);
  assert.equal(cam.zoom, 15.8);
  assert.equal(cam.pitch, 67);
  assert.equal(cam.bearing, 42);
});
```

- [ ] **Step 2: Run unit test to verify it fails**

Run: `node --experimental-strip-types --test tests-unit/hub-trails.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `src/utils/hubTrails.ts`).

- [ ] **Step 3: Implement `src/utils/hubTrails.ts`**

Use only `import type` from `../types/trails.ts` so Node `--experimental-strip-types` executes directly. Compute trail midpoint as `coords[Math.floor(coords.length / 2)]` (`[lng, lat]`) matching `getTrailMidpointLngLat` in `src/utils/geo.ts`.

- [ ] **Step 4: Run unit tests to verify pass**

Run: `npm.cmd run test:unit`
Expected: PASS (all unit tests green).

---

### Task 2: Non-Modal `HubTrailsPalette` Component & Popover Styling

**Files:**
- Modify: `src/index.css:68-82`
- Create: `src/components/HubTrailsPalette.tsx`

**Interfaces:**
- Consumes: `groupTrailheadsByZone`, `filterAndSortHubTrails`, `stepTrailSelection`, `HubSortMode` from `src/utils/hubTrails.ts`; `NetworkLoadStatus` from `src/utils/trailHydration.ts`.
- Produces:
  ```ts
  export interface HubTrailsPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    activeTrailheadId: string;
    selectedTrailId: string;
    trailheads: TrailheadMetadata[];
    trails: TrailFeature[];
    networkStatus: NetworkLoadStatus;
    onSelectSiblingTrail: (trailId: string) => void;
    onSelectHubTrailhead: (trailheadId: string) => void;
  }
  export const HubTrailsPalette: React.FC<HubTrailsPaletteProps>;
  ```

- [ ] **Step 1: Add `.hub-trails-popover` rule in `src/index.css`**

Define `.hub-trails-popover { display: none; }` and `.hub-trails-popover:is([open], :popover-open) { display: flex; flex-direction: column; }` so both `dialog.showPopover()` (`:popover-open`) and fallback `dialog.show()` (`[open]`) display identically without overriding closed state.

- [ ] **Step 2: Implement `src/components/HubTrailsPalette.tsx`**

Key behavior & test IDs pinned by spec and Review Focus:
- Native `<dialog ref={dialogRef} {...({ popover: 'manual' } as React.DialogHTMLAttributes<HTMLDialogElement>)} data-testid="hub-trails-palette" aria-labelledby={titleId}>` positioned at `isolated-panel hub-trails-popover fixed inset-x-3 bottom-3 lg:inset-auto lg:left-[456px] lg:top-[72px] lg:w-[320px] max-h-[52vh] lg:max-h-[calc(100vh-96px)] z-30 m-0 rounded-2xl border border-slate-700/85 bg-basalt-900/95 p-0 text-slate-100 shadow-2xl backdrop-blur-xl overflow-hidden`.
- Open/close effect: if `'showPopover' in HTMLElement.prototype`, call `dialog.showPopover()` / `dialog.hidePopover()` guarded by `dialog.matches(':popover-open')`; else call `dialog.show()` / `dialog.close()` guarded by `dialog.open`.
- Header with `<h2>` (`id={titleId}`: `"Hub Trails"`), subtitle `"Click or ↑/↓ to compare live in 3D"`, and `<button data-testid="close-hub-trails-palette" onClick={onClose} aria-label="Close Hub Trails selector">`.
- `<select data-testid="hub-trails-select" value={activeTrailheadId}>` with `<optgroup label={group.zone}>` options `"{hub.name} ({hub.totalCount})"`. `onChange` resets `query` to `''` (Review Focus #4) and calls `onSelectHubTrailhead(e.target.value)`.
- Scope & sort strip: `All ({totalAtHub})` (`data-testid="hub-scope-all"`), `★ Featured ({featuredAtHub})` (`data-testid="hub-scope-featured"`, disabled when `featuredAtHub === 0`), and sort buttons (`Featured`, `Shortest`, `Climb`).
- Filter `<input data-testid="hub-trails-filter-input">` rendered when `totalAtHub > 6`.
- Trail list container (`data-testid="hub-trails-list"`) handling `onKeyDown` for `ArrowDown` (`delta = 1`) and `ArrowUp` (`delta = -1`) ONLY on that container (Review Focus #5), calling `onSelectSiblingTrail(nextId)` and focusing `[data-trail-id="${nextId}"]`.
- Each trail row (`data-testid={`hub-trail-item-${trail.properties.id}`}`, `data-trail-id={trail.properties.id}`, `aria-current={isSelected ? 'true' : undefined}`) calls `onSelectSiblingTrail(trail.properties.id)` without closing the palette.

- [ ] **Step 3: Verify TypeScript build compiles cleanly**

Run: `npm.cmd run build`
Expected: PASS (`tsc -b && vite build` exits 0).

---

### Task 3: App Wiring, Map Trailhead Pin Clicks, Sibling Glide & E2E Tests

**Files:**
- Modify: `src/components/MapExplorer25D.tsx:56-82,877-909,1267-1290`
- Modify: `src/components/TrailDrawer.tsx:70-94,390-412`
- Modify: `src/App.tsx`
- Modify: `tests/spokane-trails.spec.ts`

**Interfaces:**
- Consumes: `HubTrailsPalette` (via `React.lazy`), `buildSiblingGlideCamera` from `src/utils/hubTrails.ts`.
- Produces:
  - `MapExplorer25DProps`: add `onSelectTrailhead?: (trailheadId: string) => void;` and extend `cameraTarget` type with `durationMs?: number`.
  - `TrailDrawerProps`: add `isHubTrailsOpen?: boolean; onToggleHubTrails?: () => void; onPrefetchHubTrails?: () => void; hubTrailCount?: number;`.

- [ ] **Step 1: Wire `durationMs` camera glide & `trailhead-circles` pin clicks in `src/components/MapExplorer25D.tsx`**

1. In `cameraTarget` `useEffect`, if `typeof cameraTarget.durationMs === 'number'`, call `map.easeTo({ center, zoom, pitch, bearing, duration: cameraTarget.durationMs, essential: true })` and `return`.
2. Add `click`, `mouseenter`, and `mouseleave` handlers on `'trailhead-circles'` calling `onSelectTrailheadRef.current?.(String(id))`.
3. In `interactiveLayers` (`trails-core`, `trails-casing`, `trail-selected-slope-segments`) `click` handler, guard: `if (map.queryRenderedFeatures(e.point, { layers: ['trailhead-circles'] }).length > 0) return;` (Review Focus #1).

- [ ] **Step 2: Add compact `Hub Trails` trigger pill in `src/components/TrailDrawer.tsx` & `src/App.tsx` and wire `LazyHubTrailsPalette`**

1. In `TrailDrawer.tsx` badge row (next to zone/difficulty/distance badges, adding zero extra vertical rows), add `<button type="button" data-testid="drawer-open-hub-trails-btn" aria-pressed={Boolean(isHubTrailsOpen)} onClick={onToggleHubTrails} onMouseEnter={onPrefetchHubTrails} onFocus={onPrefetchHubTrails}>` labeled `Hub Trails ({hubTrailCount})`.
2. In `App.tsx`:
   - Lazy-load `HubTrailsPalette` (`loadHubTrailsPalette` + `LazyHubTrailsPalette` + `prefetchHubTrails`), rendered only when `openedHubTrails` is `true` inside `<ModalErrorBoundary>`.
   - Add header button `data-testid="header-open-hub-trails-btn"` next to `Hub Sort`.
   - Track `isHubTrailsOpen` and `hubPaletteTrailheadId` (synced via `useEffect` whenever `selectedTrail?.properties.trailhead_id` changes so external zone jumps keep the palette synced — Review Focus #2).
   - Opening the palette triggers `requireFullNetworkUrgent()`.
   - `handleSelectSiblingTrail(trailId)`: stops orbit/fly, clears hover puck, sets `selectedTrailId(trailId)`, and sets `cameraTarget` using `buildSiblingGlideCamera(feat, currentCamera)` with `durationMs: 450`.
   - `handleSelectHubTrailhead(trailheadId)`: sets `hubPaletteTrailheadId(trailheadId)`, opens palette, selects lead hero/first trail at that hub, and flies to `th.camera`.

- [ ] **Step 3: Add Playwright E2E coverage in `tests/spokane-trails.spec.ts`**

Add assertions verifying:
1. Cold boot does NOT request `HubTrailsPalette` chunk (`requestedUrls.some(u => u.includes('HubTrailsPalette')) === false`), `<header>` height `< 108px`, and `local-rules-card` `y < 860px`.
2. Clicking `drawer-open-hub-trails-btn` opens `[data-testid="hub-trails-palette"]` showing Rocket Gulch sibling routes.
3. Setting a custom bearing (`Flip 180°` or slider), then rapid-fire clicking two sibling trails (`hub-trail-item-...`) updates `selected-trail-title` and keeps `hub-trails-palette` visible while preserving the camera `bearing` in the URL!
4. Pressing `ArrowDown` inside `hub-trails-list` advances selection to the next sibling trail.
5. Typing a filter in `hub-trails-filter-input` and switching hubs via `hub-trails-select` resets the filter input to `''` and updates `selected-trail-title` to the new hub's lead trail.

- [ ] **Step 4: Run full verification & performance budgets**

Run: `npm.cmd run test:unit; if ($LASTEXITCODE -eq 0) { npm.cmd run build }; if ($LASTEXITCODE -eq 0) { npm.cmd run perf:bundle }; if ($LASTEXITCODE -eq 0) { npm.cmd run perf:bench -- --assert-budgets }; if ($LASTEXITCODE -eq 0) { npx.cmd playwright test }`
Expected: All unit tests pass, initial HTML JS gzip remains `~76 KB`, perf budgets pass, and `3/3` Playwright E2E tests pass with `0` console/page errors.

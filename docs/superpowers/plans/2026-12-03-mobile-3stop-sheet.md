# Mobile 3-Stop Snap Sheet & Compact Terrain Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the permanently half-open `48vh` mobile drawer and `640px` terrain dock with a map-first 3-stop snap sheet (`Peek` ↔ `Half` ↔ `Full`), auto-tuck on map drag, and a compact mobile `Layers` popover below `1024px`.

**Architecture:** Extract pure 3-stop state transitions, drag-threshold resolution, map-interaction auto-tuck, and camera bottom-padding math into `src/utils/mobileSheet.ts`. Upgrade `TrailDrawer.tsx` to render a single responsive DOM tree across `peek` (`< 12%` height), `half` (`45dvh`, prioritizing the touch-scrubbable 3D elevation chart), and `full` (`86dvh`), controlled from `App.tsx` so map drags and `HubTrailsPalette` automatically tuck the sheet to `peek`. Hide the `256px` `terrain-control-dock` below `lg:` (`1024px`) in favor of a compact `lg:hidden` `Layers` popover next to `Flip 180°`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS (`dvh` + `safe-area-inset`), MapLibre GL JS v4, Node `node:test` (`--experimental-strip-types`), Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-03-mobile-3stop-sheet-design.md`

## Global Constraints

- Pure React + TypeScript + Tailwind CSS (`base: './'`, zero new npm dependencies).
- Leave `>= 1024px` (`lg:`) desktop layout and desktop layout budgets (`<header>` `< 108px`, `local-rules-card` `y < 860px`, initial HTML JS gzip `~76 KB`) unchanged.
- Default mobile/tablet (`< 1024px`) sheet stop on cold boot is `'peek'` (`<= 120px` height at `390×844`).
- Use dynamic viewport units (`dvh`) and `viewport-fit=cover` safe-area insets (`env(safe-area-inset-*)`).

## Review Focus

1. **Zero duplicate `data-testid`s across responsive breakpoints:** `selected-trail-title`, `drawer-open-hub-trails-btn`, `fly-trail-btn`, and `mobile-sheet-toggle` must each appear once in the DOM so Playwright strict-mode locators never collide on either `390×844` or `1440×900`.
2. **Tab promotion from `Half` to `Full`:** Selecting `Explore (419)` or `Reviews & Hub` while on `< 1024px` must promote `mobileSheetStop` to `'full'` so list/review content is never clipped or hidden in `'half'`.
3. **Selective auto-tuck on map interaction:** Panning/touching the 3D map canvas tucks `'half'` → `'peek'`, leaves `'full'` untouched (preventing accidental collapse near the top edge of an `86dvh` sheet), and leaves `'peek'` unchanged.
4. **Non-overlapping mobile `HubTrailsPalette` + `TrailDrawer`:** Opening `HubTrailsPalette` on `< 1024px` tucks `TrailDrawer` to `'peek'` and anchors `HubTrailsPalette` at `bottom-[112px]` above the peek bar so neither covers the other or the top `<header>`.
5. **Touch scrubbing on `ElevationProfileChart`:** `<svg data-testid="elevation-profile-svg">` sets `touch-none` so horizontal finger dragging scrubs the 3D slope puck smoothly on mobile instead of triggering browser pan gestures.

---

### Task 1: Pure Mobile Sheet State Machine & Camera Padding Helpers

**Files:**
- Create: `src/utils/mobileSheet.ts`
- Test: `tests-unit/mobile-sheet.test.mjs`

**Interfaces:**
- Consumes: none.
- Produces:
  - `export type MobileSheetStop = 'peek' | 'half' | 'full';`
  - `export function cycleMobileSheetStop(current: MobileSheetStop): MobileSheetStop` (`peek -> half -> full -> peek`)
  - `export function stepMobileSheetStop(current: MobileSheetStop, direction: 'up' | 'down'): MobileSheetStop`
  - `export function resolveSheetDragStop(current: MobileSheetStop, deltaY: number, thresholdPx?: number): MobileSheetStop` (`deltaY <= -threshold` steps `'up'`; `deltaY >= threshold` steps `'down'`; default `thresholdPx = 36`)
  - `export function resolveSheetStopOnMapInteract(current: MobileSheetStop): MobileSheetStop` (`'half' -> 'peek'`; `'peek'` and `'full'` unchanged)
  - `export function getMobileCameraBottomPadding(stop: MobileSheetStop): number` (`peek: 116`, `half: 300`, `full: 360`)

- [ ] **Step 1: Write failing unit tests in `tests-unit/mobile-sheet.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cycleMobileSheetStop,
  getMobileCameraBottomPadding,
  resolveSheetDragStop,
  resolveSheetStopOnMapInteract,
  stepMobileSheetStop,
} from '../src/utils/mobileSheet.ts';

test('cycleMobileSheetStop and stepMobileSheetStop transition cleanly across peek, half, and full', () => {
  assert.equal(cycleMobileSheetStop('peek'), 'half');
  assert.equal(cycleMobileSheetStop('half'), 'full');
  assert.equal(cycleMobileSheetStop('full'), 'peek');

  assert.equal(stepMobileSheetStop('peek', 'up'), 'half');
  assert.equal(stepMobileSheetStop('half', 'up'), 'full');
  assert.equal(stepMobileSheetStop('full', 'up'), 'full');
  assert.equal(stepMobileSheetStop('full', 'down'), 'half');
  assert.equal(stepMobileSheetStop('half', 'down'), 'peek');
  assert.equal(stepMobileSheetStop('peek', 'down'), 'peek');
});

test('resolveSheetDragStop respects 36px swipe threshold in both directions', () => {
  assert.equal(resolveSheetDragStop('peek', -20), 'peek');
  assert.equal(resolveSheetDragStop('peek', -42), 'half');
  assert.equal(resolveSheetDragStop('half', -50), 'full');
  assert.equal(resolveSheetDragStop('full', 45), 'half');
  assert.equal(resolveSheetDragStop('half', 40), 'peek');
});

test('resolveSheetStopOnMapInteract tucks half to peek while preserving peek and full (Review Focus #3)', () => {
  assert.equal(resolveSheetStopOnMapInteract('half'), 'peek');
  assert.equal(resolveSheetStopOnMapInteract('peek'), 'peek');
  assert.equal(resolveSheetStopOnMapInteract('full'), 'full');
});

test('getMobileCameraBottomPadding returns compact bottom padding for peek vs expanded stops', () => {
  assert.equal(getMobileCameraBottomPadding('peek'), 116);
  assert.equal(getMobileCameraBottomPadding('half'), 300);
  assert.equal(getMobileCameraBottomPadding('full'), 360);
});
```

- [ ] **Step 2: Run unit test to verify it fails**

Run: `node --experimental-strip-types --test tests-unit/mobile-sheet.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `src/utils/mobileSheet.ts`).

- [ ] **Step 3: Implement `src/utils/mobileSheet.ts`**

Implement the five pure functions matching the exact signatures and values above.

- [ ] **Step 4: Run unit tests to verify pass**

Run: `npm.cmd run test:unit`
Expected: PASS (all unit tests green).

- [ ] **Step 5: Commit**

```bash
git add src/utils/mobileSheet.ts tests-unit/mobile-sheet.test.mjs
git commit -m "feat: add pure 3-stop mobile sheet state and camera padding helpers"
```

---

### Task 2: 3-Stop `TrailDrawer`, Touch Chart Scrubbing & Mobile `HubTrailsPalette` Offset

**Files:**
- Modify: `index.html:5`
- Modify: `src/components/ElevationProfileChart.tsx:276-286`
- Modify: `src/components/HubTrailsPalette.tsx:125-132`
- Modify: `src/components/TrailDrawer.tsx:70-130,308-615`

**Interfaces:**
- Consumes: `MobileSheetStop`, `cycleMobileSheetStop`, `resolveSheetDragStop`, `stepMobileSheetStop` from `src/utils/mobileSheet.ts`.
- Produces:
  - `TrailDrawerProps` additions:
    ```ts
    mobileSheetStop?: MobileSheetStop;
    onMobileSheetStopChange?: (next: MobileSheetStop) => void;
    ```

- [ ] **Step 1: Add `viewport-fit=cover`, SVG `touch-none`, and mobile `HubTrailsPalette` offset**

1. In `index.html:5`, update viewport meta to `content="width=device-width, initial-scale=1.0, viewport-fit=cover"`.
2. In `src/components/ElevationProfileChart.tsx`, add `touch-none` to `<svg data-testid="elevation-profile-svg">` className (Review Focus #5).
3. In `src/components/HubTrailsPalette.tsx:129`, anchor mobile popover above the peek bar: `bottom-[112px] max-h-[46dvh] lg:max-h-[calc(100dvh-96px)]` (keeping `top-auto w-auto max-w-[calc(100vw-1.5rem)] lg:inset-auto lg:max-w-none lg:left-[456px] lg:top-[72px] lg:w-[324px]`) (Review Focus #4).

- [ ] **Step 2: Implement 3-stop `peek` / `half` / `full` layout & swipe handle in `src/components/TrailDrawer.tsx`**

1. Accept optional `mobileSheetStop` and `onMobileSheetStopChange` props (falling back to internal `useState<MobileSheetStop>('peek')` if omitted).
2. Size `<aside data-testid="trail-intelligence-drawer">`:
   - Safe-area bottom padding on mobile: `pb-[env(safe-area-inset-bottom,0px)] lg:pb-0`.
   - Height class by stop (`< 1024px` only, overridden by `lg:max-h-none`):
     - `'peek'`: `max-h-[124px]`
     - `'half'`: `max-h-[45dvh]`
     - `'full'`: `max-h-[86dvh]`
3. Upgrade the mobile sheet top bar (`lg:hidden`):
   - Pointer drag tracking (`onPointerDown` / `onPointerUp` / `onPointerCancel` on the header strip) calling `resolveSheetDragStop(stop, e.clientY - startY)`.
   - `<button data-testid="mobile-sheet-toggle">` cycles `cycleMobileSheetStop(stop)` with clear label (`"Chart & Details"` in `peek`, `"Full Explorer (419)"` in `half`, `"Collapse to Map"` in `full`).
   - When `stop !== 'peek'`, show a compact `<button data-testid="mobile-sheet-tuck-btn" aria-label="Minimize trail sheet to peek bar">` stepping down (`onMobileSheetStopChange('peek')`).
4. Preserve **single DOM instances** of all `data-testid`s (Review Focus #1):
   - Hide the top tab bar in `peek` (`${isPeek ? 'hidden lg:flex' : 'flex'}`); clicking `drawer-tab-trails-list` or `drawer-tab-conditions` calls `setStop('full')` (Review Focus #2).
   - Keep the badge row (`zone`, `selected-trail-difficulty`, `prox`, `drawer-open-hub-trails-btn`) and `<h1 data-testid="selected-trail-title">` visible in all stops (`truncate lg:whitespace-normal` in `peek`), paired on `peek` with an inline `<span className="lg:hidden font-mono text-[11px] text-slate-300">{length_mi} mi • +{elevation_gain_ft}'</span>` and compact `<button data-testid="mobile-peek-fly-btn" onClick={onToggleFlyTrail}>`.
   - Hide description and Hike/Run/MTB pace switcher in `peek` and `half` (`${isPeek || isHalf ? 'hidden lg:block' : ''}` / `${isPeek || isHalf ? 'hidden lg:grid' : 'grid'}`) so `half` (`45dvh`) displays the 4-metric strip + `fly-trail-btn` + `ElevationProfileChart` immediately above the fold without scrolling!
   - Hide the 4-metric strip, full action row, warning badge, and tab content in `peek` (`${isPeek ? 'hidden lg:grid' : 'grid'}`, `${isPeek ? 'hidden lg:flex' : 'flex'}`, `${isPeek ? 'hidden lg:block' : ''}`).

- [ ] **Step 3: Verify TypeScript build and unit tests**

Run: `npm.cmd run test:unit; if ($LASTEXITCODE -eq 0) { npm.cmd run build }`
Expected: PASS (`0` errors).

- [ ] **Step 4: Commit**

```bash
git add index.html src/components/ElevationProfileChart.tsx src/components/HubTrailsPalette.tsx src/components/TrailDrawer.tsx
git commit -m "feat: upgrade TrailDrawer to 3-stop mobile peek/half/full snap sheet"
```

---

### Task 3: Mobile `Layers` Popover, Map Auto-Tuck, `100dvh` Wiring & E2E Verification

**Files:**
- Modify: `src/components/MapExplorer25D.tsx:56-85,960-970,1305-1335`
- Modify: `src/App.tsx:190-290,690-830,1080-1315`
- Modify: `tests/spokane-trails.spec.ts`

**Interfaces:**
- Consumes: `MobileSheetStop`, `getMobileCameraBottomPadding`, `resolveSheetStopOnMapInteract` from `src/utils/mobileSheet.ts`; `mobileSheetStop` / `onMobileSheetStopChange` on `TrailDrawer`.
- Produces:
  - `MapExplorer25DProps` additions:
    ```ts
    onUserMapInteract?: () => void;
    mobileBottomPaddingPx?: number;
    ```

- [ ] **Step 1: Write failing Playwright E2E tests in `tests/spokane-trails.spec.ts`**

Add test `'Mobile 3-stop snap sheet starts in compact Peek, reveals 3D chart in Half, auto-tucks on map drag, and provides Layers popover'`:
1. At `390×844` on `/?trail=rocket-gulch`, assert `trail-intelligence-drawer` bounding box `height <= 128` (`< 16%` of `844px` viewport) and `selected-trail-title` + `drawer-open-hub-trails-btn` are visible.
2. Assert desktop `terrain-control-dock` is hidden both at `390×844` and `768×1024`, while `mobile-layers-btn` is visible; clicking `mobile-layers-btn` opens `mobile-layers-popover`, clicking `mobile-basemap-satellite-25d` updates URL to `basemap=satellite-25d`, and closing hides the popover.
3. Click `mobile-sheet-toggle` (`peek -> half`): assert `elevation-profile-card` is visible inside viewport (`y + height <= 844`) without scrolling.
4. Simulate user drag/mousedown on `.maplibregl-canvas` (`x: 195, y: 240`): assert `trail-intelligence-drawer` auto-tucks back to `peek` (`height <= 128`).
5. Click `mobile-sheet-toggle` twice (`peek -> half -> full`), then click `drawer-open-hub-trails-btn`: assert `trail-intelligence-drawer` tucks to `peek` (`height <= 128`) and `hub-trails-palette` renders above it without overlapping (`paletteBox.y + paletteBox.height <= drawerBox.y + 4`).

- [ ] **Step 2: Run targeted Playwright test to verify RED failure**

Run: `npx.cmd playwright test -g "Mobile 3-stop snap sheet"`
Expected: FAIL (`mobile-layers-btn` missing / initial drawer height `~405px > 128px`).

- [ ] **Step 3: Wire `MapExplorer25D.tsx` and `App.tsx`**

1. In `MapExplorer25D.tsx`:
   - Call `onUserMapInteractRef.current?.()` inside `map.on('mousedown')` and `map.on('touchstart')`.
   - Use `mobileBottomPaddingPx ?? 116` for `isMobile` bottom padding in `map.flyTo`.
2. In `App.tsx`:
   - Switch root container from `h-screen` to `h-dvh`, tighten mobile `<header>` padding (`p-1.5 sm:p-2.5 pt-[max(0.375rem,env(safe-area-inset-top))]`), and change `terrain-control-dock` from `hidden sm:flex` to `hidden lg:flex`.
   - Track `mobileSheetStop` (`useState<MobileSheetStop>('peek')`) and `isMobileLayersOpen` (`useState<boolean>(false)`).
   - Wire `handleUserMapInteract`: updates `setMobileSheetStop((prev) => resolveSheetStopOnMapInteract(prev))` and closes `isMobileLayersOpen`.
   - When opening `HubTrailsPalette` (`toggleHubTrails` when opening, or `handleSelectHubTrailhead`), set `setMobileSheetStop('peek')`.
   - Render `lg:hidden` floating controls (`top-[98px] right-2.5 z-20 flex items-center gap-1.5`): `<button data-testid="mobile-layers-btn">` (`Layers`) + existing `Flip 180°` pill, plus compact `<div data-testid="mobile-layers-popover">` when `isMobileLayersOpen` is true (`Topo` / `USGS` / `Satellite`, `Golden` / `Noon` / `Dusk`, `20ft Topo` / `Houses` / `Private` / `Trail Cams`).
   - Pass `mobileSheetStop` and `onMobileSheetStopChange={setMobileSheetStop}` to `<TrailDrawer />`, and `onUserMapInteract={handleUserMapInteract}` + `mobileBottomPaddingPx={getMobileCameraBottomPadding(mobileSheetStop)}` to `<LazyMapExplorer25D />`.

- [ ] **Step 4: Run full verification & performance budgets**

Run: `npm.cmd run test:unit; if ($LASTEXITCODE -eq 0) { npm.cmd run build }; if ($LASTEXITCODE -eq 0) { npm.cmd run perf:bundle }; if ($LASTEXITCODE -eq 0) { npm.cmd run perf:bench -- --assert-budgets }; if ($LASTEXITCODE -eq 0) { npx.cmd playwright test }`
Expected: All unit tests pass, initial HTML JS gzip remains `~76 KB`, perf budgets pass, and all `7/7` Playwright E2E tests pass (updating `05-mobile-responsive-drawer.png` cleanly).

- [ ] **Step 5: Commit**

```bash
git add src/components/MapExplorer25D.tsx src/App.tsx tests/spokane-trails.spec.ts artifacts/screenshots/05-mobile-responsive-drawer.png
git commit -m "feat: wire mobile Layers popover, map drag auto-tuck, and 3-stop sheet E2E tests"
```

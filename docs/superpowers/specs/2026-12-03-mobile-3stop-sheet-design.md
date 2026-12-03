# Mobile 3-Stop Snap Sheet & Compact Terrain Controls — Short Design

**Date:** 2026-12-03
**Size:** Small change

## Intent & Why
Make mobile and tablet (`< 1024px`) exploration map-first instead of covered by UI bars: replace the permanently open `48vh` bottom sheet and `sm:` `256px` terrain dock with a 3-stop bottom snap sheet (`Peek` ↔ `Half` ↔ `Full`) that defaults to a slim **Peek** bar (`< 12%` of screen height) and tucks back down automatically when the user pans or rotates the 3D map.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Leave **~78–82% of the mobile viewport open** to the 3D terrain on initial load (`Peek` state).
  - Support stepping and vertical drag/swipe between **`Peek` (`~88px`)**, **`Half` (`~44dvh`)**, and **`Full` (`~86dvh`)**, and automatically tuck `Half` → `Peek` when touching/dragging the 3D map.
  - Give `< 1024px` users a compact floating **Layers** popover (`Topo` / `USGS` / `Satellite`, lighting, `20ft Topo`, `Houses`, `Private`, `Trail Cams`) next to `Flip 180°` while hiding the `256px` desktop dock below `lg:` (`1024px`).
  - Use dynamic viewport units (`100dvh`) and `viewport-fit=cover` safe-area insets so mobile browser bars and home indicators never clip bottom controls.
- **Non-Goals:** Changing the `>= 1024px` (`lg:`) desktop side-by-side `TrailDrawer` + `HubTrailsPalette` + `terrain-control-dock` layout.
- **Anti-Goals:** Opening the sheet at `48vh` on cold mobile boot; stacking `HubTrailsPalette` on top of an expanded `TrailDrawer` on mobile; regressing bundle budgets (`~76 KB` initial JS gzip) or desktop layout guards (`<header>` `< 108px`, `local-rules-card` `y < 860px`).

## Constraints
- Pure React + TypeScript + Tailwind CSS (`base: './'`, zero new npm dependencies).
- Preserve existing desktop E2E selectors (`mobile-sheet-toggle`, `drawer-open-hub-trails-btn`, `selected-trail-title`, etc.).
- Follow `modern-web-guidance` (`content-first-noise-reduction`, `form-factor-adaptation`, `responsive-design`): persistent bars `< 12%` viewport height, `dvh` units, `env(safe-area-inset-*)` padding, and touch-friendly hit targets.

## Approaches Considered
1. **3-Stop Snap Sheet (`Peek` ↔ `Half` ↔ `Full`) + Auto-Tuck on Map Drag + Compact Mobile Layers Popover *(Selected)*:** Map-first default (`Peek`), side-by-side 3D chart scrubbing in `Half`, full `Explore (419)` / rules in `Full`, and clean basemap switching on phones.
2. **2-Stop Pill ↔ Full Sheet (`~72px` ↔ `88dvh`):** Simpler state machine, but eliminates split-screen elevation chart scrubbing while watching the 3D puck move on the map.

## Behavior & Builder Calls
- **User-decided:**
  - 3-stop `Peek` / `Half` / `Full` mobile bottom sheet defaulting to `Peek`.
  - Auto-tuck `Half` → `Peek` when dragging/interacting with the 3D map.
  - Hide the `256px` `3D Topo` dock below `1024px` behind a compact floating **Map Layers** pill.
- **Builder calls:**
  - **Sheet stops (`src/utils/mobileSheet.ts` + `TrailDrawer.tsx`):**
    - `peek`: Drag handle + compact header showing `selected-trail-title`, difficulty badge, `mi • +ft`, drive mins, **`▶ Fly`**, **`Hub Trails (N)`**, and **`Chart / Details`** expand control (`padding-bottom: max(0.625rem, env(safe-area-inset-bottom))`).
    - `half` (`max-h-[44dvh]`): Prioritizes key stats + `Slope-Grade 3D Profile` chart above the fold (with horizontal touch scrubbing on the SVG) so the upper ~56% shows the 3D terrain puck live.
    - `full` (`max-h-[86dvh]`): Full `3D Profile & Rules` / `Explore (419)` / `Reviews & Hub` tabs and scrollable body; tapping `Explore (419)` from `half` promotes the sheet to `full`.
    - Vertical pointer/touch drag (`> 36px` threshold) on the drag header steps cleanly up (`peek → half → full`) or down (`full → half → peek`), alongside tap-to-cycle/minimize buttons.
  - **Mobile coexistence with `HubTrailsPalette`:** Opening `HubTrailsPalette` on `< 1024px` tucks `TrailDrawer` to `peek` and anchors the palette above the peek bar (`bottom-[104px] max-h-[46dvh]`) so tapping sibling trails updates both the 3D map and the peek bar cleanly.
  - **Mobile Header & Camera Padding:** Tighten `< 640px` top `<header>` spacing (`p-1.5 gap-1.5`) and update `MapExplorer25D` mobile `flyTo` bottom padding from `340px` to match the active sheet height (`116px` in `peek`, `300px` in `half`) so trails center naturally in the open 3D view.

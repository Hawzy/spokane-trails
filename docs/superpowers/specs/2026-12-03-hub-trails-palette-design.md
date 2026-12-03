# Hub Trails Floating Selector Palette — Short Design

**Date:** 2026-12-03
**Size:** Small change

## Intent & Why
Pull the *"trailhead hub → associated trails → click to inspect in 3D"* workflow out of `WebcamModal` into a dedicated, non-blocking floating selector palette so users can rapid-fire click through sibling routes at a trailhead while watching both the 3D bluff ribbon and the left `TrailDrawer` elevation profile update live side-by-side.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Keep the selector open alongside the interactive 3D map and `TrailDrawer` for rapid sibling-trail comparison.
  - Let users open or switch hubs from a **Hub Trails** button, a 38-trailhead dropdown inside the palette, or by clicking any **trailhead dot** directly on the 3D map.
  - Preserve the user's current 3D `pitch`, `bearing`, and `zoom` when gliding between sibling trails at the same hub.
- **Non-Goals:** Replacing `CommandCenterModal` (`Hub Sort` radial table) or `TrailDrawer`'s `Explore (419)` tab.
- **Anti-Goals:** Modal backdrops or click-outside light-dismiss that closes the palette when interacting with the map; resetting the user's custom 3D camera angle on every sibling click; increasing `<header>` height (`< 108px`) or pushing `local-rules-card` below `y = 860px` at `1440×900`.

## Constraints
- Pure static React + TypeScript + Tailwind (`base: './'`).
- Lazy-loaded (`React.lazy`) so initial entry JS (`~76 KB` gzip) and `96/100` Lighthouse score do not regress.
- Opening the palette calls `requireFullNetworkUrgent()` so all 419 Stage 1 + Stage 2 trails across all 38 trailheads are available.
- Uses a non-modal `<dialog popover="manual">` (with `dialog.show()` fallback where `popover` is unavailable) and explicit close button (`✕`) per `modern-web-guidance` `dialog` Rule 2 (non-inert page, top-layer panel).

## Approaches Considered
1. **Floating "Hub Trails" Palette beside `TrailDrawer` *(Selected)*:** `~312px` wide panel anchored at `lg:left-[456px] lg:top-[72px]`, leaving both the left elevation chart (`432px`) and center/right 3D terrain unobstructed.
2. **Bottom-Center Horizontal Card Strip:** Rejected — shows only 3–4 routes at once and collides with the `SCRUB / 3D RECON` telemetry pill.
3. **Inline Accordion inside `TrailDrawer`:** Rejected — pushes `Slope-Grade 3D Profile` and `Access & Live Conditions` below the fold during comparison.

## Behavior & Builder Calls
- **User-decided:**
  - Floating non-modal palette beside `TrailDrawer`.
  - Stays open across trail clicks for rapid-fire live comparison.
  - Angle-preserving camera glide to each clicked sibling trail's midpoint.
- **Builder calls:**
  - **Entry points:**
    1. Compact **`Hub Trails (N)`** button in `TrailDrawer`'s trailhead badge strip (and in the top header bar next to `Hub Sort`).
    2. Clicking any `trailhead-circles` marker on the 2.5D MapLibre canvas opens the palette focused on that trailhead.
  - **Inside `HubTrailsPalette.tsx`:**
    - Trailhead `<select>` switcher grouping all 38 hubs by zone with live route counts (selecting a *new* hub flies to that trailhead's `camera` preset and selects its lead trail).
    - Quick scope/sort strip (`All` vs `★ Featured`, sorted by length or climb) + optional filter input when a hub has `>8` trails (like Rocket Gulch's 52 routes).
    - Compact scrollable trail rows showing hero badge, name, `length_mi`, `+elevation_gain_ft`, difficulty dot, and active highlight—supporting both mouse click and `ArrowUp`/`ArrowDown` keyboard stepping for instant comparison.
  - **Sibling Glide:** Selecting a trail within the currently viewed hub updates `selectedTrailId` and eases camera `center` (`450ms`) to `getTrailMidpointLngLat(trail)` while preserving `currentCamera.zoom`, `currentCamera.pitch`, and `currentCamera.bearing`.

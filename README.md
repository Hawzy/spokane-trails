# Spokane Bluff & Basin Trail Explorer (V2 — 2.5D Topographic WebGL)

An interactive, zero-API-key-required **2.5D Topographic Trail Intelligence Web Application** for **Spokane, WA**, featuring **South Hill's High Drive Bluff & Rocket Gulch** (from Rocket Market and the 85-box-step WTA timber staircase at E 43rd Ave & S Hatch Rd along Manito Golf & Country Club down to Hangman/Latah Creek), **Dishman Hills** (Iller Creek / Rocks of Sharon), **Beacon Hill / Camp Sekani**, **Riverside State Park** (Bowl & Pitcher / Trail 25), **Little Spokane River Natural Area** (Knothead / Painted Rocks), **Antoine Peak**, **Saltese Uplands**, **Liberty Lake Regional Park**, and **Mount Spokane State Park**.

---

## ✨ Key Features & V2 Flagship Architecture

### 1. Zero-Key First 2.5D Topographic Terrain, 20ft Vector Contours, 3D Houses & Slope-Grade Engine
- **MapLibre GL v4+ `z=14` 3DEP DEM Relief:** Streams high-resolution keyless **AWS Open Data / USGS 3DEP Terrarium DEM tiles (`maxzoom: 14`)** (`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`) with real-time hillshading, atmospheric sky & horizon blending, and a user-adjustable **3D Bluff Relief Exaggeration Slider** (`1.0x` to `2.0x`, default `1.45x`).
- **Dynamic 20-ft & 100-ft Vector Elevation Contours (`maplibre-contour`):** Generates real-time vector topographic isolines in feet (`20 ft` minor hairlines + `100 ft` bold index contours with curved inline `2,300 ft` / `2,200 ft` / `2,100 ft` labels) draped over **both** 2.5D Shaded Topo and 2.5D Satellite modes.
- **3D Extruded Residential Parcels & 180° Reverse-Angle Inspection:** Renders real 3D building footprints (`fill-extrusion` via OpenFreeMap) along South Hill's bluff rim alongside a **1-click `Flip 180°` button** and **`360°` Camera Bearing Slider** so hikers can verify from the creek side looking uphill that every trail respects public rights-of-way without crossing residential parcels.
- **Sun & Atmosphere Presets:** Switch on the fly between **Golden Hour (`285° NW`)** warm rim-lighting, **Alpine Noon (`315° NW`)**, and **Twilight Relief (`260° W`)** — toning topographic brightness to prevent glare while accentuating steep basalt chutes.
- **FATMAP-Style 3D Slope-Grade Color Ribbon:** Every selected trail is segmented in 3D space and along the synced SVG elevation profile by instantaneous slope steepness:
  - **Cruiser (`<6%`):** Emerald (`#10b981`)
  - **Moderate (`6–13%`):** Amber (`#fbbf24`)
  - **Steep Chute (`13%+`):** Flame Rose (`#f43f5e`)
  - Includes 3D `START` / `END` anchors and interactive trail feature **Waypoints** (e.g., *85 Box-Steps*, *Manito Rim*, *Creek Bench*, *CCC Bridge*, *Big Rock*).
- **`"▶ Fly Trail 3D"` Recon & Hillside Orbit:**
  - **Fly Trail 3D:** Smooth `requestAnimationFrame` drone recon that glides along the 3D trail from `0.0 mi` to finish while synchronizing the elevation chart crosshair and live telemetry HUD.
  - **Orbit 3D:** One-click `360°` camera rotation at `pitch: 64°` around any selected trail's midpoint.
- **3 Basemap Modes (+ Optional Google 3D Mode):**
  1. **2.5D Topo Terrain:** Warm-graded topographic terrain with custom shaded relief & South Hill landmark callouts.
  2. **2.5D USGS Topo Quad:** Official USGS National Map topographic quadrangles (`basemap.nationalmap.gov`) draped over the 3D terrain.
  3. **2.5D Satellite Hybrid:** High-resolution aerial imagery (`World_Imagery` / `USGSImageryOnly`) draped over the 3D DEM so you can see ponderosa pine canopies, basalt cliffs, Manito Golf & Country Club fairways, and Rocket Market.

### 2. Automated Build-Time 3D GeoJSON & Survey-GPS DEM Pipeline (`npm run build:data`)
- **`scripts/build-trails.mjs`** queries the **OpenStreetMap Overpass API** across Spokane's trail systems with retry/backoff and local caching in `.cache/`, stitches exact GPS-surveyed OpenStreetMap way chains (starting Rocket Gulch at the true 30-ft S Hatch Rd public right-of-way just south of Rocket Market at `726 E 43rd Ave`), strictly excludes `access=private` and `golf=*` ways, assigns authentic Spokane micro-sector names, hydrates 3D feature waypoints, and samples true 3D elevation (`[lng, lat, elev_m]`) directly from **AWS / USGS 3DEP Terrarium DEM PNG tiles (`z=14`)**.
- Outputs:
  - `public/data/spokane-featured.geojson` + `public/data/spokane-network.geojson` (tiered 419-trail 3D GeoJSON — 51 featured hero trails loaded immediately in Stage 1 plus 368 regional network trails hydrated in Stage 2, with smoothed elevation gain in feet, max/average slope grade %, length in miles, waypoints, and difficulty classification).
  - `public/data/spokane-trailheads.json`, `public/data/spokane-landmarks.geojson`, `public/data/spokane-private-trails.geojson`, and `public/data/spokane-guide.json` (curated local pass rules, seasonal fee schedules, dog/bike regulations, post-hike POIs, georeferenced Spokane County / Mt. Spokane webcam metadata, and on-demand WA/ID Corridor Guide payload).

### 3. DoorDash-Style "Start From Address" Search, Vibe Filters & Activity Pace Calculator
- Prominent top **"Explore Near Address"** pill defaulted to *"South Hill — Rocket Market (E 43rd & Hatch)"*.
- Powered by keyless CORS-enabled **Photon (`photon.komoot.io`)** with fallback to **Nominatim (`nominatim.openstreetmap.org`)** scoped to the Spokane / Coeur d'Alene bounding box, plus instant South Hill / Metro presets and browser GPS.
- Drops a custom **"Home Base" pin**, draws a dashed radius filter ring (`Within 1 mi`, `3 mi`, `5 mi`, `15 mi`, `All Spokane`), computes straight-line distance + estimated drive/bike/walk minutes via zero-dependency `src/utils/geodesic.ts`, and dynamically re-sorts the **"Explore"** trail list.
- **1-Click Vibe & Companion Filters:** Filter closest trails instantly by `⭐ Featured`, `🐕 Dog OK`, `🚵 MTB`, `🎟️ $0 Free`, or `🌲 Shaded`.
- **Activity Mode Pace Switcher:** Physics-based moving-time calculator (`Hike` Naismith rule, `Trail Run` Grade-Adjusted Pace, and `MTB` climb/flow pacing — automatically flagging `No Bikes` in hike-only sanctuaries).

### 4. Above-the-Fold Access Bento, Live NWS/AQI Telemetry & Aerial Webcam Recon
- **Verified Spokane Pass & Access Rules:**
  - **Rocket Gulch / High Drive Bluff:** Free ($0, no pass required; street parking by Rocket Market at E 43rd & Hatch or High Drive pullouts), Dogs (leashed) & MTB allowed.
  - **Little Spokane River Natural Area (Knothead / Painted Rocks):** WA Discover Pass Required ($45/yr or $10/day) + prominent crimson warning badge: *"Wildlife Protection Area: NO Dogs, NO Bikes, NO Horses."*
  - **Riverside State Park (Bowl & Pitcher):** WA Discover Pass Required ($45/yr or $10/day), Dogs (leashed) & Bikes allowed.
  - **Mount Spokane State Park:** Seasonal badge (`Apr 1–Nov 30` Discover Pass; `Dec 1–Mar 31` WA Sno-Park Permit + Groomed Sticker at Selkirk Lodge).
  - **Dishman Hills / Antoine Peak / Saltese:** Free Year-Round ($0 Spokane County Conservation Futures).
  - **Liberty Lake Regional Park:** Seasonal County Fee ($10/day May 15–Sept 27 at Zephyr Rd; $0 off-season & at Idaho Rd / McKenzie; Discover Pass NOT valid).
- **Live Keyless Weather & Smoke AQI:** Real-time `fetch()` to **National Weather Service (`api.weather.gov`)** (including 8-period hourly temperature sparklines) and **Open-Meteo Air Quality (`air-quality-api.open-meteo.com`)** calibrated for trailhead elevation.
- **Spokane Trailhead Aerial Recon & Webcams Modal:** Combines a real zoom-16 high-resolution aerial staging mosaic centered on each camera's exact `[lng, lat]` coordinates, lot fill/surface estimates, NWS hourly temperature trend strip, and direct links to Spokane County (`https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List`) & Spokane Nordic camera portals.
- **1-Click 3D GPX Export:** Client-side `.gpx` generator with `<ele>` tags for Garmin, Apple Watch, Strava, or Trailforks.

---

## 🚀 Quick Start (Zero API Keys Required)

```bash
# 1. Install dependencies
npm install

# 2. Build 3D Spokane Trail GeoJSON & sample AWS Terrarium DEM tiles (cached in .cache/)
npm run build:data

# 3. Start local Vite development server (http://localhost:5173)
npm run dev

# 4. Build production bundle (relative base './' for GitHub Pages)
npm run build

# 5. Run Playwright E2E visual verification & screenshot suite
npx playwright test
```

---

## 🌐 One-Click GitHub Pages Deployment

1. Push this repository (`main` branch) to GitHub (works free on any public repository under your existing GitHub account — no separate GitHub account required).
2. In your GitHub repository, navigate to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) automatically caches `.cache/` (Overpass + AWS DEM tiles), runs `npm run build:data` and `npm run build`, and deploys `./dist` to `https://<username>.github.io/<repo>/`.
5. Because `vite.config.ts` uses `base: './'` and all application state is persisted in URL query parameters (`?trail=rocket-gulch&lat=47.6152&lng=-117.3935&pitch=62&bearing=-105`), deep links never trigger SPA 404s on GitHub Pages.

---

## 🔑 Optional Google Maps 3D & Places Enhancer (`VITE_GOOGLE_MAPS_API_KEY`)

The entire application works 100% out-of-the-box with **zero API keys**. If you wish to unlock the optional **Google Photorealistic 3D Tiles (`<gmp-map-3d>`)** basemap toggle and live **Google Places UI Kit (`<gmp-place-details>`)** review widgets inside the trail drawer:

1. Create a `.env` file locally (or add a GitHub Actions secret named `VITE_GOOGLE_MAPS_API_KEY`):
   ```env
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
   ```
2. Enable the **Map Tiles API** (Photorealistic 3D Tiles) and **Places API (New)** in Google Cloud Console.
3. Rebuild (`npm run build`) or restart `npm run dev`. When unset, those tabs remain cleanly hidden with zero console warnings.

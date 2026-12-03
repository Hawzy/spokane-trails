import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'artifacts', 'screenshots');

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

test.describe('Spokane Bluff & Basin 2.5D Trail Explorer V2 — Visual & Functional Suite', () => {
  test('Full E2E visual verification across all 9 Spokane V2 trail explorer milestones', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const requestedUrls: string[] = [];

    page.on('request', (req) => {
      requestedUrls.push(req.url());
    });

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon')) {
          consoleErrors.push(text);
        }
      }
    });

    // -------------------------------------------------------------------------
    // MILESTONE 1: Desktop 1440x900 — Golden-Hour 2.5D Hero View & Rocket Gulch V2
    // -------------------------------------------------------------------------
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?trail=rocket-gulch', { waitUntil: 'networkidle' });

    expect(requestedUrls.some((u) => u.includes('spokane-featured.geojson'))).toBe(true);
    expect(requestedUrls.some((u) => u.includes('spokane-trails.geojson'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('spokane-guide.json'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('CorridorGuideModal'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('CommandCenterModal'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('AddressSearchModal'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('WebcamModal'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('HubTrailsPalette'))).toBe(false);

    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');
    await expect(page.getByTestId('active-origin-label')).toContainText('57th & Regal');
    await expect(page.getByTestId('header-live-conditions-pill')).toContainText('Sunset');
    await expect(page.getByTestId('elevation-profile-card')).toBeVisible();
    await expect(page.getByTestId('trail-waypoints-strip')).toContainText('85 Box-Steps');
    await expect(page.getByTestId('fly-trail-btn')).toBeVisible();
    await expect(page.getByTestId('lighting-btn-golden-hour')).toBeVisible();
    await expect(page.getByTestId('local-rules-card')).toContainText('Free ($0');

    // Verify above-the-fold Bento discipline: local-rules-card is visible without clipping below 900px
    const rulesBox = await page.getByTestId('local-rules-card').boundingBox();
    expect(rulesBox).not.toBeNull();
    if (rulesBox) {
      expect(rulesBox.y).toBeLessThan(860);
    }

    // Allow WebGL 2.5D DEM & Golden-Hour hillshade tiles to settle
    await page.waitForTimeout(4500);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '01-south-hill-rocket-gulch-25d.png'),
      fullPage: false,
    });

    // -------------------------------------------------------------------------
    // MILESTONE 2: 2.5D Satellite-over-DEM Mode, Fly Trail 3D Recon & Slope Scrubbing
    // -------------------------------------------------------------------------
    await page.getByTestId('basemap-btn-satellite-25d').click();

    // Exercise "Fly Trail 3D" recon animation briefly and verify 3D puck telemetry syncs
    await page.getByTestId('fly-trail-btn').click();
    await page.waitForTimeout(900);
    await expect(page.getByTestId('floating-puck-telemetry')).toBeVisible();
    await page.getByTestId('fly-trail-btn').click(); // Stop Recon

    // Hover along the steep ravine section of the SVG elevation profile
    const svg = page.getByTestId('elevation-profile-svg');
    const box = await svg.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.42, box.y + box.height * 0.45);
    }
    await expect(page.getByTestId('floating-puck-telemetry')).toBeVisible();

    await page.waitForTimeout(3800);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '02-satellite-3d-bluff-selected.png'),
      fullPage: false,
    });

    await page.mouse.move(10, 10);

    // -------------------------------------------------------------------------
    // MILESTONE 2B: 180° Reverse Creek-Up View + 3D Extruded Houses + 20ft Contours + Private Trails
    // -------------------------------------------------------------------------
    await expect(page.getByTestId('flip-camera-180-btn')).toBeVisible();
    await expect(page.getByTestId('toggle-3d-buildings-btn')).toContainText('Houses');
    await expect(page.getByTestId('toggle-3d-buildings-btn')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('toggle-contours-btn')).toContainText('20ft Topo');
    await expect(page.getByTestId('toggle-contours-btn')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('toggle-private-trails-btn')).toContainText('Private Trails');
    await expect(page.getByTestId('toggle-private-trails-btn')).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('flip-camera-180-btn').click();
    await page.waitForTimeout(4200);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '06-reverse-180-creek-up-3d-houses.png'),
      fullPage: false,
    });

    // Flip back to default South Hill angle before Milestone 3
    await page.getByTestId('flip-camera-180-btn').click();
    await page.waitForTimeout(1500);

    // -------------------------------------------------------------------------
    // MILESTONE 3: DoorDash-Style Address Search, Vibe Filters & Authentic Naming
    // -------------------------------------------------------------------------
    await page.getByTestId('drawer-tab-trails-list').click();
    const listContainer = page.getByTestId('closest-trails-list');
    await expect(listContainer).toBeVisible();
    await expect(page.getByTestId('drawer-tab-trails-list')).toContainText('Explore (419)', {
      timeout: 10000,
    });
    await expect(page.getByTestId('vibe-chip-all')).toContainText('All (419)');
    await expect(page.getByTestId('vibe-chip-dogs')).toContainText(/\(\d+\)/);
    await expect(page.getByTestId('vibe-chip-free')).toContainText(/\(\d+\)/);

    // Assert zero synthetic "#577" OSM trail IDs appear in trail list titles
    const listText = await listContainer.innerText();
    expect(listText).not.toMatch(/#\d+/);

    // Verify sequential keyboard reachability across off-screen content-visibility: auto boundary (idx 7 -> 8 -> 9 -> 10)
    const trailItems = listContainer.locator('[data-testid^="trail-list-item-"]');
    await trailItems.nth(7).focus();
    await page.keyboard.press('Tab');
    await expect(trailItems.nth(8)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(trailItems.nth(9)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(trailItems.nth(10)).toBeFocused();

    await page.getByTestId('explore-near-address-pill').click();
    const addressDialog = page.getByTestId('address-search-dialog');
    await expect(addressDialog).toBeVisible();

    const searchInput = page.getByTestId('address-search-input');
    await searchInput.fill('1702 S Grand Blvd, South Hill');
    await page.waitForTimeout(550);

    // Select 5 mi radius chip and choose Manito Park South Hill result
    await page.getByTestId('radius-chip-5').click();
    await page.getByTestId('address-result-0').click();
    await expect(addressDialog).toBeHidden();
    await expect(page.getByTestId('active-origin-label')).toContainText('Manito Park');

    // Re-open the DoorDash-style search bar so both the South Hill search modal and re-sorted Closest Trails list are visible side-by-side
    await page.getByTestId('explore-near-address-pill').click();
    await expect(addressDialog).toBeVisible();
    await page.waitForTimeout(1800);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '03-doordash-address-search.png'),
      fullPage: false,
    });

    await page.getByTestId('radius-chip-all').click();
    await page.getByTestId('close-address-modal').click();
    await expect(addressDialog).toBeHidden();
    await page.getByTestId('drawer-tab-overview').click();

    // -------------------------------------------------------------------------
    // MILESTONE 4: Little Spokane Rules ("NO Dogs, NO Bikes") & Aerial Webcam Recon
    // -------------------------------------------------------------------------
    await page.getByTestId('basemap-btn-topo-25d').click();
    await page.getByTestId('preset-pill-little-spokane').click();
    await page.waitForTimeout(2200);

    await expect(page.getByTestId('selected-trail-title')).toContainText('Knothead Valley');
    await expect(page.getByTestId('trailhead-warning-badge')).toContainText(
      'NO Dogs, NO Bikes, NO Horses'
    );
    await expect(page.getByTestId('activity-mode-mtb')).toContainText('No Bikes');
    await expect(page.getByTestId('pass-badge-pill')).toContainText('WA Discover Pass Required');

    // Verify Reviews & Hub tab shows verified stewardship reference with zero fake post form
    await page.getByTestId('drawer-tab-conditions').click();
    await expect(page.getByTestId('verified-stewardship-intel')).toBeVisible();
    await expect(page.getByTestId('reviews-conditions-hub').locator('form')).toHaveCount(0);
    await expect(page.getByTestId('reviews-conditions-hub')).not.toContainText('SpokaneTrailSteward');
    await page.getByTestId('drawer-tab-overview').click();

    // Open Spokane County Trailhead Aerial Recon & Webcam Modal, verify Phillips Creek & Iller Creek
    await page.getByTestId('open-webcam-modal-btn').click();
    const webcamDialog = page.getByTestId('webcam-modal-dialog');
    await expect(webcamDialog).toBeVisible();
    await expect(page.getByTestId('webcam-aerial-zoom-toggle')).toBeVisible();

    await page.getByTestId('webcam-item-phillips-creek-cam').click();
    await expect(page.getByTestId('webcam-associated-trails')).toContainText('Phillips Creek', {
      timeout: 10000,
    });
    await expect(webcamDialog).not.toContainText('% Full');
    const phillipsHrefs = await webcamDialog
      .locator('a[href]')
      .evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href));
    expect(new Set(phillipsHrefs).size).toBe(phillipsHrefs.length);

    await page.getByTestId('webcam-item-iller-creek-cam').click();
    await page.waitForTimeout(2600);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '04-little-spokane-rules-and-cams.png'),
      fullPage: false,
    });

    // Click associated trail Fly 3D inside WebcamModal -> closes modal & jumps to Iller Creek
    await page
      .getByTestId('webcam-associated-trails')
      .locator('[data-testid^="webcam-fly-trail-"]')
      .first()
      .click();
    await expect(webcamDialog).toBeHidden();
    await expect(page.getByTestId('selected-trail-title')).toContainText('Iller Creek');

    // -------------------------------------------------------------------------
    // MILESTONE 5: Mobile Responsive Viewport (390x844) with Bottom Sheet
    // -------------------------------------------------------------------------
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId('preset-pill-south-hill').click();
    await page.waitForTimeout(2800);

    await expect(page.getByTestId('mobile-sheet-toggle')).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '05-mobile-responsive-drawer.png'),
      fullPage: false,
    });

    // -------------------------------------------------------------------------
    // MILESTONE 6: Freeman SD #358 & Old Palouse Corridor Guide + Mica Peak 3D Jump
    // -------------------------------------------------------------------------
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(800);

    await page.getByTestId('open-corridor-guide-btn').click();
    const corridorDialog = page.getByTestId('corridor-guide-modal');
    await expect(corridorDialog).toBeVisible();
    await expect(corridorDialog).toContainText('Valleyford Community Park');
    await expect(corridorDialog).toContainText('Lower California Creek');

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '11-freeman-palouse-corridor-guide.png'),
      fullPage: false,
    });

    await page.getByTestId('corridor-tab-reference').click();
    await expect(corridorDialog).toContainText('Wilson Conservation Area');
    await expect(corridorDialog).toContainText('509-598-0003');

    await page.getByTestId('corridor-tab-benchmarks').click();
    await page.getByTestId('benchmark-fly-mica-peak-california-saltese-loop').click();
    await expect(corridorDialog).toBeHidden();
    await page.waitForTimeout(2600);

    await expect(page.getByTestId('selected-trail-title')).toContainText('Mica Peak');
    await expect(page.getByTestId('trailhead-warning-badge')).toContainText(
      'California Cr. DNR Logging'
    );

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '12-mica-peak-3d-belmont.png'),
      fullPage: false,
    });

    // Milestone 7: West Lake CdA–State Line (ID) & Temple/Camp Caro Corridor + Header Layout Guard
    await page.getByTestId('open-corridor-guide-btn').click();
    await expect(corridorDialog).toBeVisible();
    await expect(corridorDialog).toContainText('Nov 9, 2026');
    await expect(corridorDialog).toContainText('Oct 6, 2026');

    await page.getByTestId('corridor-tab-boundaries').click();
    await expect(corridorDialog).toContainText('Class 1');
    await expect(corridorDialog).toContainText('Class 2');
    await expect(corridorDialog).toContainText('16093 W Riverview Dr');
    await expect(corridorDialog).toContainText('584-unit');

    await page.getByTestId('corridor-tab-benchmarks').click();
    await expect(corridorDialog).toContainText('73.2 mi');
    await page.getByTestId('benchmark-filter-west_cda_stateline_id').click();
    await page.waitForTimeout(250);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '13-west-cda-corridor-guide.png'),
      fullPage: false,
    });

    await page.getByTestId('benchmark-fly-tubbs-hill-perimeter-loop').click();
    await expect(corridorDialog).toBeHidden();
    await page.waitForTimeout(2600);

    await expect(page.getByTestId('selected-trail-title')).toContainText('Tubbs Hill');
    await expect(page.getByTestId('trailhead-warning-badge')).toBeVisible();

    const headerBox = await page.locator('header').first().boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox!.height).toBeLessThan(108);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '14-north-idaho-3d-explorer.png'),
      fullPage: false,
    });

    // Milestone 8: Southwest & West Spokane Trails, Turnbull NWR & Channeled Scablands
    await page.getByTestId('open-corridor-guide-btn').click();
    await expect(corridorDialog).toBeVisible();
    await expect(corridorDialog).toContainText('Sep 2026');
    await expect(corridorDialog).toContainText('Feb 2027');
    await expect(corridorDialog).toContainText('Oct 19–23, 2026');

    await page.getByTestId('corridor-tab-reference').click();
    await page.getByTestId('zone-filter-7').click();
    await expect(corridorDialog).toContainText('Turnbull National Wildlife Refuge');
    await expect(corridorDialog).toContainText('Fishtrap');

    await page.getByTestId('corridor-tab-benchmarks').click();
    await page.getByTestId('benchmark-filter-west_plains_scablands').click();
    await page.waitForTimeout(250);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '15-southwest-scablands-guide.png'),
      fullPage: false,
    });

    await page.getByTestId('benchmark-fly-turnbull-stubblefield-pine-blackhorse').click();
    await expect(corridorDialog).toBeHidden();
    await page.waitForTimeout(2600);

    await expect(page.getByTestId('selected-trail-title')).toContainText('Turnbull');
    await expect(page.getByTestId('trailhead-warning-badge')).toBeVisible();

    const headerBoxM8 = await page.locator('header').first().boundingBox();
    expect(headerBoxM8).not.toBeNull();
    expect(headerBoxM8!.height).toBeLessThan(108);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '16-turnbull-scablands-3d.png'),
      fullPage: false,
    });

    // -------------------------------------------------------------------------
    // MILESTONE 9: South Hill Command Center (57th & Regal Hub), Accessible Sortable Dispatch & Zone 8
    // -------------------------------------------------------------------------
    await page.getByTestId('open-command-center-btn').click();
    const ccDialog = page.getByTestId('command-center-modal');
    await expect(ccDialog).toBeVisible();

    await page.getByTestId('cc-origin-preset-0').click();
    await expect(page.getByTestId('active-origin-label')).toContainText('57th & Regal');

    const thDrive = page.locator('th:has([data-testid="cc-sort-drive"])');
    const thGain = page.locator('th:has([data-testid="cc-sort-gain"])');
    await expect(thDrive).toHaveAttribute('aria-sort', 'ascending');
    expect(await thGain.getAttribute('aria-sort')).toBeNull();

    await page.getByTestId('cc-sort-gain').click();
    await expect(thGain).toHaveAttribute('aria-sort', 'ascending');
    expect(await thDrive.getAttribute('aria-sort')).toBeNull();

    await page.getByTestId('cc-sort-gain').click();
    await expect(thGain).toHaveAttribute('aria-sort', 'descending');
    await expect(page.getByTestId('cc-sort-status')).toContainText('Sorted by');

    await page.getByTestId('cc-area-south_hill_core').click();
    await page.waitForTimeout(250);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '17-south-hill-command-center.png'),
      fullPage: false,
    });

    await page.getByTestId('cc-fly-ben-burr-underhill-liberty-udistrict').click();
    await expect(ccDialog).toBeHidden();
    await page.waitForTimeout(2600);

    await expect(page.getByTestId('selected-trail-title')).toContainText('Ben Burr');

    const headerBoxM9 = await page.locator('header').first().boundingBox();
    expect(headerBoxM9).not.toBeNull();
    expect(headerBoxM9!.height).toBeLessThan(108);

    const rulesBoxM9 = await page.getByTestId('local-rules-card').boundingBox();
    expect(rulesBoxM9).not.toBeNull();
    if (rulesBoxM9) {
      expect(rulesBoxM9.y).toBeLessThan(860);
    }

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '18-ben-burr-south-hill-3d.png'),
      fullPage: false,
    });

    await page.getByTestId('open-corridor-guide-btn').click();
    await expect(corridorDialog).toBeVisible();
    await page.getByTestId('corridor-tab-reference').click();
    await page.getByTestId('zone-filter-8').click();
    await expect(corridorDialog).toContainText('85.00 ac');
    await expect(corridorDialog).toContainText('10.88 ac');
    await expect(corridorDialog).toContainText('Oct 16');
    await page.getByTestId('close-corridor-guide-btn').click();
    await expect(corridorDialog).toBeHidden();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('Two-stage hydration, non-hero deep link (?trail=iller-creek-loop), lazy modals, and Stage 2 retry recovery', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1) Stage 1 renders 51 featured trails immediately before Stage 2 finishes, then Explore settles to 419
    let releaseNetworkGate: (() => void) | null = null;
    const networkGate = new Promise<void>((resolve) => {
      releaseNetworkGate = resolve;
    });
    await page.route('**/data/spokane-network.geojson', async (route) => {
      await networkGate;
      await route.continue();
    });

    const bootUrls: string[] = [];
    page.on('request', (req) => {
      bootUrls.push(req.url());
    });

    await page.goto('/?trail=rocket-gulch');
    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');
    await expect(page.getByTestId('drawer-tab-trails-list')).toContainText('Explore (51)');
    expect(bootUrls.some((u) => u.includes('spokane-featured.geojson'))).toBe(true);
    expect(bootUrls.some((u) => u.includes('spokane-guide.json'))).toBe(false);
    expect(bootUrls.some((u) => u.includes('CorridorGuideModal'))).toBe(false);
    expect(bootUrls.some((u) => u.includes('CommandCenterModal'))).toBe(false);

    await page.getByTestId('drawer-tab-trails-list').click();
    await expect(page.getByTestId('drawer-network-loading')).toBeVisible();
    releaseNetworkGate?.();
    await expect(page.getByTestId('drawer-tab-trails-list')).toContainText('Explore (419)', {
      timeout: 10000,
    });
    await page.unroute('**/data/spokane-network.geojson');

    // 2) Failed Stage 2 request clears in-flight lock so Retry recovers cleanly
    let failNetwork = true;
    await page.route('**/data/spokane-network.geojson', async (route) => {
      if (failNetwork) {
        await route.fulfill({
          status: 503,
          contentType: 'text/plain',
          body: 'Simulated Stage 2 error',
        });
        return;
      }
      await route.continue();
    });

    await page.goto('/?trail=rocket-gulch');
    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');
    await page.getByTestId('drawer-tab-trails-list').click();
    await expect(page.getByTestId('drawer-network-error')).toBeVisible({ timeout: 10000 });
    failNetwork = false;
    await page.getByTestId('drawer-network-retry-btn').click();
    await expect(page.getByTestId('drawer-tab-trails-list')).toContainText('Explore (419)', {
      timeout: 10000,
    });
    await page.unroute('**/data/spokane-network.geojson');

    // 3) Non-hero deep link (/?trail=iller-creek-loop) + Ctrl+K lazy Command Center with zero console/page errors
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('favicon')) {
        consoleErrors.push(msg.text());
      }
    });

    let releaseDeepLinkGate: (() => void) | null = null;
    const deepLinkGate = new Promise<void>((resolve) => {
      releaseDeepLinkGate = resolve;
    });
    await page.route('**/data/spokane-network.geojson', async (route) => {
      await deepLinkGate;
      await route.continue();
    });

    await page.goto('/?trail=iller-creek-loop');
    // Visual fallback shows Rocket Gulch while URL deep-link remains intact pending Stage 2
    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');
    expect(page.url()).toContain('trail=iller-creek-loop');

    releaseDeepLinkGate?.();
    await expect(page.getByTestId('selected-trail-title')).toContainText('Iller Creek Loop', {
      timeout: 10000,
    });
    expect(page.url()).toContain('trail=iller-creek-loop');
    await page.unroute('**/data/spokane-network.geojson');

    // Verify Ctrl+K mounts lazy CommandCenterModal and All 419 Trails displays Iller Creek Loop
    await page.keyboard.press('Control+k');
    const ccDialog = page.getByTestId('command-center-modal');
    await expect(ccDialog).toBeVisible();
    await page.getByTestId('cc-scope-all').click();
    await expect(page.getByTestId('cc-scope-all')).toContainText('All 419 Trails');
    await page.getByTestId('cc-search-input').fill('Iller Creek Loop');
    await expect(page.getByTestId('cc-fly-iller-creek-loop')).toBeVisible();
    await page.getByTestId('close-command-center').click();
    await expect(ccDialog).toBeHidden();

    // 4) Pre-Stage-2 programmatic Fly 3D selection of non-hero trail centers map camera once Stage 2 loads
    let releasePreStage2FlyGate: (() => void) | null = null;
    const preStage2FlyGate = new Promise<void>((resolve) => {
      releasePreStage2FlyGate = resolve;
    });
    await page.route('**/data/spokane-network.geojson', async (route) => {
      await preStage2FlyGate;
      await route.continue();
    });

    await page.goto('/?trail=rocket-gulch');
    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');
    await page.getByTestId('open-corridor-guide-btn').click();
    const guideModal = page.getByTestId('corridor-guide-modal');
    await expect(guideModal).toBeVisible();
    await page.getByTestId('corridor-tab-benchmarks').click();
    await page.getByTestId('benchmark-fly-iller-creek-tower-mtn-flank').click();
    await expect(guideModal).toBeHidden();

    releasePreStage2FlyGate?.();
    await expect(page.getByTestId('selected-trail-title')).toContainText('Iller Creek', {
      timeout: 10000,
    });
    await expect(page).toHaveURL(/bearing=165/, { timeout: 10000 });
    await page.unroute('**/data/spokane-network.geojson');

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('ModalErrorBoundary catches lazy modal chunk failure cleanly with reload and close recovery', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route('**/WebcamModal*', (route) => route.abort('failed'));

    await page.goto('/?trail=rocket-gulch', { waitUntil: 'networkidle' });
    await page.getByTestId('dock-webcam-btn').click();

    const fallback = page.getByTestId('modal-load-error-fallback');
    await expect(fallback).toBeVisible({ timeout: 10000 });
    await expect(fallback).toContainText('Failed to load modal — Reload');
    await expect(page.getByTestId('reload-modal-error-boundary')).toBeVisible();

    await page.getByTestId('close-modal-error-boundary').click();
    await expect(fallback).toBeHidden();
    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');

    // Verify map explorer remains responsive after closing the modal error fallback
    await page.getByTestId('preset-pill-little-spokane').click();
    await expect(page.getByTestId('selected-trail-title')).toContainText('Knothead Valley');

    const unexpectedPageErrors = pageErrors.filter(
      (msg) => !msg.includes('Failed to fetch dynamically imported module')
    );
    expect(unexpectedPageErrors).toEqual([]);
  });

  test('HubTrailsPalette rapid-fire sibling comparison, bearing preservation, ArrowDown stepping, and hub switch', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const bootUrls: string[] = [];
    page.on('request', (req) => bootUrls.push(req.url()));
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('favicon')) {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?trail=rocket-gulch&bearing=44&pitch=66');

    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');
    expect(bootUrls.some((u) => u.includes('HubTrailsPalette'))).toBe(false);

    // Layout guards at 1440x900
    const headerBox = await page.locator('header').first().boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox!.height).toBeLessThan(108);
    const rulesBox = await page.getByTestId('local-rules-card').boundingBox();
    expect(rulesBox).not.toBeNull();
    expect(rulesBox!.y).toBeLessThan(860);

    // Open & close Hub Trails palette via header trigger, then re-open via drawer trigger
    await page.getByTestId('header-open-hub-trails-btn').click();
    const palette = page.getByTestId('hub-trails-palette');
    await expect(palette).toBeVisible();
    await page.getByTestId('header-open-hub-trails-btn').click();
    await expect(palette).toBeHidden();

    await page.getByTestId('drawer-open-hub-trails-btn').click();
    await expect(palette).toBeVisible();
    await expect(palette).toContainText('Hub Trails (52)', { timeout: 10000 });

    // Rapid-fire click sibling trails: palette stays open AND custom bearing=44 is preserved!
    const siblingButtons = page
      .getByTestId('hub-trails-list')
      .locator('button[data-trail-id]');
    const secondTitle = await siblingButtons.nth(1).locator('span.truncate').first().innerText();
    await siblingButtons.nth(1).click();
    await expect(palette).toBeVisible();
    await expect(page.getByTestId('selected-trail-title')).toContainText(secondTitle);
    await expect(page).toHaveURL(/bearing=44/);

    // ArrowDown stepping inside hub-trails-list advances to next sibling trail
    const thirdTitle = await siblingButtons.nth(2).locator('span.truncate').first().innerText();
    await siblingButtons.nth(1).focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('selected-trail-title')).toContainText(thirdTitle);
    await expect(palette).toBeVisible();

    // Review Focus #5: ArrowDown inside filter <input> does NOT hijack keystrokes or step trail selection
    const filterInput = page.getByTestId('hub-trails-filter-input');
    await filterInput.focus();
    await filterInput.fill('Ponderosa');
    await expect(filterInput).toHaveValue('Ponderosa');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('selected-trail-title')).toContainText(thirdTitle);

    // Filter input resets when switching hub via <select> (Review Focus #4), AND immediate sibling
    // click preserves the NEW hub's bearing=135 rather than stale Rocket Gulch bearing=44
    await page.getByTestId('hub-trails-select').selectOption('tubbs-hill-cda');
    await expect(page.getByTestId('selected-trail-title')).toContainText('Tubbs Hill');
    const tubbsSecondTitle = await siblingButtons
      .nth(1)
      .locator('span.truncate')
      .first()
      .innerText();
    await siblingButtons.nth(1).click();
    await expect(page.getByTestId('selected-trail-title')).toContainText(tubbsSecondTitle);
    await expect(page).toHaveURL(/bearing=135/);

    // Switching back to Rocket Gulch (which has >6 trails) shows empty filter input
    await page.getByTestId('hub-trails-select').selectOption('rocket-gulch-market');
    await expect(page.getByTestId('hub-trails-filter-input')).toHaveValue('');

    // Review Focus #3: ★ Featured toggle on a 0-hero hub (antoine-peak-west) falls back to showing all routes
    await page.getByTestId('hub-scope-featured').click();
    await expect(page.getByTestId('hub-scope-featured')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('hub-trails-select').selectOption('antoine-peak-west');
    await expect(siblingButtons).toHaveCount(1);
    await expect(page.getByTestId('hub-scope-all')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('selected-trail-title')).toContainText('Antoine Peak');

    // External zone pill jump syncs active hub in open palette (Review Focus #2)
    await page.getByTestId('preset-pill-dishman').click();
    await expect(page.getByTestId('hub-trails-select')).toHaveValue('dishman-hills-iller-creek');

    // Explicit close button hides palette
    await page.getByTestId('close-hub-trails-palette').click();
    await expect(palette).toBeHidden();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('HubTrailsPalette mobile 390x844 popover stays within viewport with reachable close button', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?trail=rocket-gulch');
    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');

    await page.getByTestId('drawer-open-hub-trails-btn').click();
    const palette = page.getByTestId('hub-trails-palette');
    await expect(palette).toBeVisible();

    const paletteBox = await palette.boundingBox();
    expect(paletteBox).not.toBeNull();
    expect(paletteBox!.y).toBeGreaterThan(80);
    expect(paletteBox!.x).toBeGreaterThanOrEqual(0);
    expect(paletteBox!.x + paletteBox!.width).toBeLessThanOrEqual(390);

    const closeBtn = page.getByTestId('close-hub-trails-palette');
    const closeBox = await closeBtn.boundingBox();
    expect(closeBox).not.toBeNull();
    expect(closeBox!.x + closeBox!.width).toBeLessThanOrEqual(390);

    await closeBtn.click();
    await expect(palette).toBeHidden();
  });

  test('HubTrailsPalette Stage 2 network error displays retry banner without empty quotes and recovers', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    let failStage2 = true;
    await page.route('**/data/spokane-network.geojson', async (route) => {
      if (failStage2) {
        await route.fulfill({ status: 503, contentType: 'text/plain', body: 'Stage 2 error' });
        return;
      }
      await route.continue();
    });

    await page.goto('/?trail=rocket-gulch');
    await page.getByTestId('drawer-open-hub-trails-btn').click();
    const palette = page.getByTestId('hub-trails-palette');
    await expect(palette).toBeVisible();

    await page.getByTestId('hub-trails-select').selectOption('antoine-peak-west');
    await expect(page.getByTestId('hub-trails-network-error')).toBeVisible({ timeout: 10000 });
    await expect(palette).not.toContainText('No routes match');

    failStage2 = false;
    await page.getByTestId('hub-trails-network-retry').click();
    const siblingButtons = page.getByTestId('hub-trails-list').locator('button[data-trail-id]');
    await expect(siblingButtons).toHaveCount(1, { timeout: 10000 });
    await expect(page.getByTestId('selected-trail-title')).toContainText('Antoine Peak');
    await page.unroute('**/data/spokane-network.geojson');
  });

  test('Mobile 3-stop snap sheet starts in compact Peek, reveals 3D chart in Half, auto-tucks on map drag, and provides Layers popover', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?trail=rocket-gulch');

    const drawer = page.getByTestId('trail-intelligence-drawer');
    await expect(page.getByTestId('selected-trail-title')).toContainText('Rocket Gulch');
    await expect(page.getByTestId('drawer-open-hub-trails-btn')).toBeVisible();

    // 1) Starts in compact Peek (< 16% of 844px viewport) leaving ~80% open for 3D map
    const peekBox = await drawer.boundingBox();
    expect(peekBox).not.toBeNull();
    expect(peekBox!.height).toBeLessThanOrEqual(128);

    // 2) Desktop 256px terrain dock is hidden below 1024px (both 390px phone and 768px tablet), replaced by mobile-layers-btn below <header>
    await expect(page.getByTestId('terrain-control-dock')).toBeHidden();
    const layersBtn = page.getByTestId('mobile-layers-btn');
    await expect(layersBtn).toBeVisible();
    const mHeaderBox = await page.locator('header').first().boundingBox();
    const layersBtnBox = await layersBtn.boundingBox();
    expect(mHeaderBox).not.toBeNull();
    expect(layersBtnBox).not.toBeNull();
    expect(layersBtnBox!.height).toBeGreaterThanOrEqual(28);
    await layersBtn.click();
    const layersPopover = page.getByTestId('mobile-layers-popover');
    await expect(layersPopover).toBeVisible();
    await page.getByTestId('mobile-basemap-satellite-25d').click();
    await expect(page).toHaveURL(/basemap=satellite-25d/);
    await layersBtn.click();
    await expect(layersPopover).toBeHidden();

    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByTestId('terrain-control-dock')).toBeHidden();
    await page.setViewportSize({ width: 390, height: 844 });

    // 3) Out-of-strip vertical swipe on handle strip (releasing outside the strip on the map) steps Peek -> Half without poisoning next tap
    const handleBox = await page.getByTestId('mobile-sheet-toggle').boundingBox();
    expect(handleBox).not.toBeNull();
    await page.mouse.move(340, handleBox!.y + handleBox!.height / 2);
    await page.mouse.down();
    await page.mouse.move(340, handleBox!.y - 140, { steps: 5 });
    await page.mouse.up();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'half');
    const chartCard = page.getByTestId('elevation-profile-card');
    await expect(chartCard).toBeVisible();
    await expect
      .poll(async () => {
        const box = await chartCard.boundingBox();
        return box ? box.y + box.height : Infinity;
      })
      .toBeLessThanOrEqual(844);

    // Scrubbing SVG in Half displays FloatingPuckTelemetryPill ABOVE the Half drawer (not occluded behind it)
    const svgBox = await page.getByTestId('elevation-profile-svg').boundingBox();
    expect(svgBox).not.toBeNull();
    await page.mouse.move(svgBox!.x + svgBox!.width * 0.5, svgBox!.y + svgBox!.height * 0.5);
    const puck = page.getByTestId('floating-puck-telemetry');
    await expect(puck).toBeVisible();
    const puckBox = await puck.boundingBox();
    const halfDrawerBox = await drawer.boundingBox();
    expect(puckBox).not.toBeNull();
    expect(halfDrawerBox).not.toBeNull();
    expect(puckBox!.y + puckBox!.height).toBeLessThanOrEqual(halfDrawerBox!.y + 4);
    await page.mouse.move(10, 10);

    // Verify next tap on mobile-sheet-toggle was NOT poisoned by the right-side swipe (steps Half -> Full)
    await page.getByTestId('mobile-sheet-toggle').click();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'full');
    await page.getByTestId('mobile-sheet-tuck-btn').click();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'peek');
    await page.getByTestId('mobile-sheet-toggle').click();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'half');
    await expect
      .poll(async () => (await drawer.boundingBox())?.y ?? 0)
      .toBeGreaterThan(420);

    // 4) Interacting with the 3D map canvas auto-tucks Half -> Peek
    const canvas = page.locator('.maplibregl-canvas').first();
    await expect(canvas).toBeVisible({ timeout: 10000 });
    await page.mouse.click(195, 240);
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'peek');
    await expect
      .poll(async () => (await drawer.boundingBox())?.height ?? Infinity)
      .toBeLessThanOrEqual(128);

    // 5) Half -> Explore (419) promotes sheet to Full; picking a trail tucks back to Peek & Overview;
    //    opening HubTrailsPalette tucks drawer to Peek without overlap, and expanding drawer closes HubTrailsPalette
    await page.getByTestId('mobile-sheet-toggle').click();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'half');
    await page.getByTestId('drawer-tab-trails-list').click();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'full');
    await page
      .getByTestId('closest-trails-list')
      .locator('[data-testid^="trail-list-item-"]')
      .nth(1)
      .click();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'peek');

    await page.getByTestId('drawer-open-hub-trails-btn').click();
    const palette = page.getByTestId('hub-trails-palette');
    await expect(palette).toBeVisible();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'peek');

    // Wait for 300ms CSS height transition on drawer to settle
    await page.waitForTimeout(350);
    const finalDrawerBox = await drawer.boundingBox();
    const finalPaletteBox = await palette.boundingBox();
    expect(finalDrawerBox).not.toBeNull();
    expect(finalPaletteBox).not.toBeNull();
    expect(finalPaletteBox!.y + finalPaletteBox!.height).toBeLessThanOrEqual(
      finalDrawerBox!.y + 4
    );

    // Landscape 844x390 keeps hub-trails-list usable (> 80px tall)
    await page.setViewportSize({ width: 844, height: 390 });
    const landscapeListBox = await page.getByTestId('hub-trails-list').boundingBox();
    expect(landscapeListBox).not.toBeNull();
    expect(landscapeListBox!.height).toBeGreaterThan(80);
    await page.setViewportSize({ width: 390, height: 844 });

    // Expanding sheet on mobile closes HubTrailsPalette so top-layer popover never obscures Half/Full sheet
    await page.getByTestId('mobile-sheet-toggle').click();
    await expect(drawer).toHaveAttribute('data-mobile-stop', 'half');
    await expect(palette).toBeHidden();

    expect(pageErrors).toEqual([]);
  });
});

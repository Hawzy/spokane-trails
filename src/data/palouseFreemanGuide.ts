import type { CorridorTier } from '../types/trails';

export type CalendarMonthStatus = 'open' | 'restricted' | 'closed';

export interface SeasonalMonthEntry {
  status: CalendarMonthStatus;
  code: string;
  detail: string;
}

export interface SeasonalFacilityRow {
  id: string;
  name: string;
  subtitle: string;
  trailheadId: string;
  trailId: string;
  months: SeasonalMonthEntry[];
}

export interface CorridorRouteBenchmark {
  id: string;
  trailId: string;
  trailheadId: string;
  name: string;
  shortName: string;
  tier: Exclude<CorridorTier, 'spokane_basin'>;
  tierLabel: string;
  distanceMiles: number;
  elevationGainFt: number;
  bikesAllowed: boolean;
  equestrianFriendly: boolean;
  accessSummary: string;
}

export interface MasterZoneEntry {
  id: string;
  zone: 1 | 2 | 3;
  zoneLabel: string;
  name: string;
  communityAndAddress: string;
  acreageAndManager: string;
  distanceSummary: string;
  elevationSummary: string;
  allowedUses: string;
  passAndSeasonalNotes: string;
  trailId?: string;
  trailheadId?: string;
}

export interface MicaSubTrailRow {
  id: string;
  name: string;
  distanceAndProfile: string;
  trailTypeAndDirection: string;
  accessRulesAndHighlights: string;
  trailId: string;
}

export interface BoundaryRealityItem {
  id: string;
  title: string;
  summary: string;
  trailId?: string;
}

export const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const OPERATIONAL_CONDITIONS_2026 = [
  {
    id: 'no-discover-pass',
    badge: '$0 Free Entry',
    tone: 'emerald' as const,
    title: 'Zero Discover Pass or Parking Fees Across FSD #358 & Dishman',
    detail:
      'No Washington State Discover Pass or parking fee is required at any trailhead inside Freeman School District #358, Dishman Hills units, or South Hill city/county parks. Fees apply only mid-May through September at Liberty Lake Regional Park’s main Zephyr Road lot ($10/day, $70/yr).',
  },
  {
    id: 'seasonal-gates',
    badge: 'Seasonal Gates',
    tone: 'amber' as const,
    title: 'Valleyford Park, County Restrooms & Wilson Gate Restrictions',
    detail:
      'Valleyford Community Park (managed by FSD #358, 509-291-3695) opens strictly May 1 – September 30 and locks Oct 1 – Apr 30. Spokane County Parks closed all park restrooms and seasonal gates Sept 27, 2026 until Spring 2027 (and removed trash cans). DHC’s Wilson Conservation Area gate opens seasonally Mon–Thu 9:00 a.m.–3:00 p.m. + Tue guided hikes; call 509-598-0003 (ed@dishmanhills.org).',
  },
  {
    id: 'mica-logging-hunt',
    badge: 'DNR Alert + Hunt',
    tone: 'rose' as const,
    title: 'Mica Peak DNR Logging Closure & Oct 15 – Dec 15 Reservation Hunt',
    detail:
      'A County & WTA alert posted Jan 23, 2026 closed the WA DNR lower section of California Creek Trail "until further notice" for active timber harvest (projected July reopening, still listed on County/WTA alert feeds in fall 2026)—use Saltese Ridge Trail when signage is posted. WDFW Reservation Deer & Turkey Hunt runs Oct 15 – Dec 15 outside the 5-acre Belmont lot; wear blaze orange.',
  },
  {
    id: 'county-rules-ebikes',
    badge: 'County & IEP Rules',
    tone: 'sky' as const,
    title: 'Leash Rule, Burn Ban (Jun 26, 2026) & Class 1/3 E-Bike Policy',
    detail:
      'Dogs must remain on a physical leash at all times. Campfires and metal detecting are prohibited in Conservation Areas (unincorporated County burn & charcoal BBQ ban ordered June 26, 2026). Class 1 & 3 pedal-assist e-bikes are allowed on natural singletrack wherever traditional bikes are allowed unless posted otherwise; Class 2 throttle e-bikes & electric motos are prohibited outside lots. Mica Peak non-motorized walk-in/bike/horse travel is IEP permit-exempt (Starr Rd gate locked).',
  },
] as const;

export const COUNTY_SEASON_NOTE_2026 =
  'County Season Note: Spokane County summer park restroom and gate services ended Sept 27, 2026 until Spring 2027.';

function buildMonthRow(entries: Array<[CalendarMonthStatus, string, string]>): SeasonalMonthEntry[] {
  return entries.map(([status, code, detail]) => ({ status, code, detail }));
}

export const SEASONAL_ACCESS_CALENDAR: SeasonalFacilityRow[] = [
  {
    id: 'valleyford-park',
    name: 'Valleyford Community Park (FSD #358)',
    subtitle: 'Open May 1–Sep 30 • Gate locked Oct–Apr',
    trailheadId: 'valleyford-freeman-palouse',
    trailId: 'valleyford-california-creek-path',
    months: buildMonthRow([
      ['closed', 'GATE', 'Gate locked Oct 1 – Apr 30 (Freeman School District #358 off-season).'],
      ['closed', 'GATE', 'Gate locked Oct 1 – Apr 30 (Freeman School District #358 off-season).'],
      ['closed', 'GATE', 'Gate locked Oct 1 – Apr 30 (Freeman School District #358 off-season).'],
      ['closed', 'GATE', 'Gate locked Oct 1 – Apr 30; reopens May 1.'],
      ['open', 'OPEN', 'Open May 1 – Sep 30, dawn to dusk (free 15 stalls, restrooms, creek path).'],
      ['open', 'OPEN', 'Open May 1 – Sep 30, dawn to dusk.'],
      ['open', 'OPEN', 'Open May 1 – Sep 30, dawn to dusk.'],
      ['open', 'OPEN', 'Open May 1 – Sep 30, dawn to dusk.'],
      ['open', 'OPEN', 'Open through Sept 30 before Oct 1 winter gate lock.'],
      ['closed', 'GATE', 'Gate locked Oct 1 – Apr 30.'],
      ['closed', 'GATE', 'Gate locked Oct 1 – Apr 30.'],
      ['closed', 'GATE', 'Gate locked Oct 1 – Apr 30.'],
    ]),
  },
  {
    id: 'mica-saltese-upper',
    name: 'Mica Peak – Saltese Ridge & Upper Trails',
    subtitle: 'Belmont Rd plowed • Hunt Oct 15–Dec 15',
    trailheadId: 'mica-peak-belmont',
    trailId: 'mica-peak-california-saltese-loop',
    months: buildMonthRow([
      ['open', 'OPEN', 'Open for snowshoeing & XC ski; Belmont Rd plowed & sanded in winter (no webcam).'],
      ['open', 'OPEN', 'Open winter recreation; stay clear of FAA dome compound at 5,209 ft.'],
      ['open', 'OPEN', 'Open; Saltese Ridge bypasses lower DNR timber harvest.'],
      ['open', 'OPEN', 'Open; watch for muddy spring thaw ruts on logging road approaches.'],
      ['open', 'OPEN', 'Open; Saltese Ridge wildflowers bloom (avoid Silicate Slide hikers — bike-only DH).'],
      ['open', 'OPEN', 'Open across 1,794 County acres & 5,000+ ac contiguous block (burn ban June 26, 2026).'],
      ['open', 'OPEN', 'Open summer alpine crest to Windy Point (4,800–5,100 ft).'],
      ['open', 'OPEN', 'Open; zero water on mountain — carry all hydration.'],
      ['open', 'OPEN', 'Open; larch & aspen start turning gold in late September.'],
      ['restricted', 'HUNT', 'WDFW Hunt by Reservation begins Oct 15–Dec 15; wear blaze orange.'],
      ['restricted', 'HUNT', 'WDFW Hunt by Reservation (deer/turkey) active; avoid A Cart before the Horse.'],
      ['restricted', 'HUNT', 'WDFW Hunt by Reservation runs through Dec 15; plowed winter lot afterward.'],
    ]),
  },
  {
    id: 'mica-lower-ca-creek',
    name: 'Mica Peak – Lower California Creek (DNR)',
    subtitle: 'Closed Jan 23–Jul 2026 (DNR harvest)',
    trailheadId: 'mica-peak-belmont',
    trailId: 'mica-peak-california-saltese-loop',
    months: buildMonthRow([
      ['closed', 'DNR', 'Closed Jan 23, 2026 for active DNR timber harvest; use Saltese Ridge bypass.'],
      ['closed', 'DNR', 'Closed for active DNR timber harvest; use Saltese Ridge bypass.'],
      ['closed', 'DNR', 'Closed for active DNR timber harvest; use Saltese Ridge bypass.'],
      ['closed', 'DNR', 'Closed for active DNR timber harvest; use Saltese Ridge bypass.'],
      ['closed', 'DNR', 'Closed for active DNR timber harvest until expected July 2026 reopening; use Saltese Ridge bypass.'],
      ['closed', 'DNR', 'Closed for active DNR timber harvest; verify County/WTA signage before entering.'],
      ['open', 'OPEN', 'Projected July reopening (verify County & WTA alert feeds in fall 2026).'],
      ['open', 'OPEN', 'Open once logging gates clear (verify trailhead DNR signage).'],
      ['open', 'OPEN', 'Open once logging gates clear (verify County/WTA alert feed).'],
      ['restricted', 'HUNT', 'Oct 15–Dec 15 reservation hunt & adjacent state hunt seasons; check DNR logging notices.'],
      ['restricted', 'HUNT', 'Hunt season active; verify DNR logging closure status on County/WTA feeds.'],
      ['restricted', 'HUNT', 'Hunt season through Dec 15; verify DNR logging closure status.'],
    ]),
  },
  {
    id: 'wilson-conservation',
    name: 'Wilson Conservation Area (DHC)',
    subtitle: 'Mon–Thu 9am–3pm seasonal • Call DHC',
    trailheadId: 'wilson-conservation-dhc',
    trailId: 'wilson-conservation-overview-loop',
    months: buildMonthRow([
      ['restricted', 'CALL', 'Call DHC (509-598-0003 / ed@dishmanhills.org) for winter gate hours.'],
      ['restricted', 'CALL', 'Call DHC (509-598-0003) before driving to Willow Springs Rd gate.'],
      ['restricted', 'M-TH', 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m. + Tue guided hikes; call to verify.'],
      ['restricted', 'M-TH', 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m. + Tue guided hikes.'],
      ['restricted', 'M-TH', 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m.; peak songbird migration.'],
      ['restricted', 'M-TH', 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m.'],
      ['restricted', 'M-TH', 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m.'],
      ['restricted', 'M-TH', 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m.'],
      ['restricted', 'M-TH', 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m.'],
      ['restricted', 'M-TH', 'Seasonal gate Mon–Thu 9:00 a.m.–3:00 p.m.; call 509-598-0003 for late-fall shifts.'],
      ['restricted', 'CALL', 'Call DHC (509-598-0003) to verify winter/seasonal gate schedule.'],
      ['restricted', 'CALL', 'Call DHC (509-598-0003) to verify winter/seasonal gate schedule.'],
    ]),
  },
  {
    id: 'iller-stevens-glenrose',
    name: 'Iller Creek, Rocks of Sharon & Glenrose',
    subtitle: 'Trails open all year • Restrooms end Sep 27',
    trailheadId: 'dishman-hills-iller-creek',
    trailId: 'stevens-creek-rocks-of-sharon',
    months: buildMonthRow([
      ['open', 'OPEN', 'Trails open all year; seasonal restrooms locked. Live webcams at Iller, Stevens, Glenrose.'],
      ['open', 'OPEN', 'Trails open all year; check trailhead webcams for ice/snowpack.'],
      ['open', 'OPEN', 'Trails open all year; trillium & early wildflowers emerge along Iller Creek.'],
      ['open', 'OPEN', 'Trails open all year; Glenrose 2025 wildfire fuels work complete, all trails open.'],
      ['open', 'OPEN', 'Trails open all year; peak balsamroot on West Ridge & Rocks of Sharon.'],
      ['open', 'OPEN', 'Trails open all year; aggressive biting flies on sunny Iller breaks in late spring.'],
      ['open', 'OPEN', 'Trails open all year; free dawn–dusk access, zero Discover Pass required.'],
      ['open', 'OPEN', 'Trails open all year; dry basalt & granite exposures.'],
      ['open', 'OPEN', 'Trails open until Sep 27 county restroom/gate seasonal shutdown.'],
      ['open', 'OPEN', 'Trails remain open all year; County summer restrooms closed Sep 27–Spring 2027.'],
      ['open', 'OPEN', 'Trails open all year; carry traction on shaded granite/basalt stairs.'],
      ['open', 'OPEN', 'Trails open all year; inspect lot snow depth on Spokane County trailhead webcams.'],
    ]),
  },
  {
    id: 'slavin-conservation',
    name: 'James T. Slavin Conservation Area',
    subtitle: 'Spring thaw horse ban (Mar–May)',
    trailheadId: 'slavin-conservation-area',
    trailId: 'slavin-conservation-figure-eight',
    months: buildMonthRow([
      ['open', 'OPEN', 'Open for winter hiking, XC skiing & birding; webcam at Keeney Rd lot.'],
      ['open', 'OPEN', 'Open winter preserve in Liberty SD #362; lake views across 628 acres.'],
      ['restricted', 'HORSE', 'Seasonal spring thaw equestrian restriction typically active Mar–May; hike OK.'],
      ['restricted', 'HORSE', 'Seasonal spring thaw equestrian restriction; muddy clay around 5-acre lake.'],
      ['restricted', 'HORSE', 'Spring thaw equestrian restriction continues; check County horse-ban alert lift.'],
      ['open', 'OPEN', 'Open for hiking, equestrian & 121-species birding; check TH signage regarding MTB.'],
      ['open', 'OPEN', 'Open daily dawn–dusk; free parking at 12806/12900 S Keeney Rd.'],
      ['open', 'OPEN', 'Open; open meadows around Quail & Goldeneye Loops.'],
      ['open', 'OPEN', 'Open; County summer restrooms close Sep 27.'],
      ['open', 'OPEN', 'Open autumn meadow walk (no trash cans on site; pack-in pack-out).'],
      ['open', 'OPEN', 'Open late autumn; check Keeney Rd webcam before driving.'],
      ['open', 'OPEN', 'Open winter preserve; XC ski & birding around wetlands.'],
    ]),
  },
  {
    id: 'liberty-lake-main',
    name: 'Liberty Lake Regional Park (Main Lot)',
    subtitle: '$10 Zephyr fee mid-May–Sep • Idaho Rd free',
    trailheadId: 'liberty-lake-regional',
    trailId: 'liberty-lake-cedar-falls-loop',
    months: buildMonthRow([
      ['open', 'OPEN', 'Off-season free parking at 3707 S Zephyr Rd & free Idaho Rd TH (webcam).'],
      ['open', 'OPEN', 'Off-season free entry; winter trail access toward Cedar Grove & Split Creek.'],
      ['open', 'OPEN', 'Off-season free entry until mid-May vehicle fee window.'],
      ['open', 'OPEN', 'Off-season free entry before mid-May gate fee begins.'],
      ['restricted', '$10', '$10/day ($70/yr) vehicle fee mid-May–Sep at Zephyr lot; Idaho Rd & MacKenzie free.'],
      ['restricted', '$10', '$10/day ($70/yr) fee at main Zephyr lot; free online permit req. for Hughes Cabin.'],
      ['restricted', '$10', '$10/day ($70/yr) fee at Zephyr lot; Idaho Rd TH free year-round w/ webcam.'],
      ['restricted', '$10', '$10/day ($70/yr) fee at Zephyr lot; Cedar Grove old-growth shade stay cool.'],
      ['restricted', '$10', '$10/day ($70/yr) through Sep; County restrooms/seasonal gate close Sep 27.'],
      ['open', 'OPEN', 'Off-season free entry resumes Oct; autumn cedar & larch foliage.'],
      ['open', 'OPEN', 'Off-season free entry at both Zephyr Rd & Idaho Rd lots.'],
      ['open', 'OPEN', 'Off-season free entry; winter snowshoe & BC ski toward Mica Peak crest.'],
    ]),
  },
];

export const CORRIDOR_BENCHMARK_ROUTES: CorridorRouteBenchmark[] = [
  {
    id: 'bench-mica-liberty-traverse',
    trailId: 'mica-peak-liberty-lake-traverse',
    trailheadId: 'mica-peak-belmont',
    name: 'Mica Peak – Liberty Lake Traverse (1-Way)',
    shortName: 'Mica Peak – Liberty Lake Traverse (1...',
    tier: 'freeman_sd_358',
    tierLabel: 'Freeman SD #358',
    distanceMiles: 11.5,
    elevationGainFt: 2600,
    bikesAllowed: true,
    equestrianFriendly: true,
    accessSummary: 'Free at Belmont TH ($10/day Liberty Lake Zephyr lot mid-May–Sept); 3,200 ft E-bound loss.',
  },
  {
    id: 'bench-mica-core',
    trailId: 'mica-peak-california-saltese-loop',
    trailheadId: 'mica-peak-belmont',
    name: 'Mica Peak Core Summit/View Loop',
    shortName: 'Mica Peak Core Summit/View Loop',
    tier: 'freeman_sd_358',
    tierLabel: 'Freeman SD #358',
    distanceMiles: 10.0,
    elevationGainFt: 2000,
    bikesAllowed: true,
    equestrianFriendly: true,
    accessSummary: 'Stops near Windy Point (4,800–5,100 ft); 5,209 ft FAA radar dome summit closed; check DNR alert.',
  },
  {
    id: 'bench-liberty-lake-loop',
    trailId: 'liberty-lake-cedar-falls-loop',
    trailheadId: 'liberty-lake-regional',
    name: 'Liberty Lake Loop (via Cedar Grove)',
    shortName: 'Liberty Lake Loop (via Cedar Grove)',
    tier: 'freeman_perimeter',
    tierLabel: 'Adjacent Perimeter',
    distanceMiles: 8.4,
    elevationGainFt: 1500,
    bikesAllowed: true,
    equestrianFriendly: true,
    accessSummary: '$10/day Zephyr lot mid-May–Sept; Idaho Rd & MacKenzie lots free year-round.',
  },
  {
    id: 'bench-iller-tower-flank',
    trailId: 'iller-creek-tower-mtn-flank',
    trailheadId: 'dishman-hills-iller-creek',
    name: 'Iller Creek + Tower Mtn Flank Loop',
    shortName: 'Iller Creek + Tower Mtn Flank Loop',
    tier: 'old_palouse_gateway',
    tierLabel: 'Old Palouse Corridor',
    distanceMiles: 7.8,
    elevationGainFt: 2033,
    bikesAllowed: true,
    equestrianFriendly: false,
    accessSummary: 'Adds Upper Valley & unmaintained Tower Mtn flank; summit comm-tower ridgeline is closed private land.',
  },
  {
    id: 'bench-saltese-uplands',
    trailId: 'saltese-uplands-flats-loop',
    trailheadId: 'saltese-uplands-morrow',
    name: 'Saltese Uplands Full Loop',
    shortName: 'Saltese Uplands Full Loop',
    tier: 'freeman_perimeter',
    tierLabel: 'Adjacent Perimeter',
    distanceMiles: 5.9,
    elevationGainFt: 616,
    bikesAllowed: true,
    equestrianFriendly: true,
    accessSummary: 'Free + Henry Rd webcam; 7.0 mi total network overlooking restored Saltese Flats & Doris Morrison Center.',
  },
  {
    id: 'bench-high-drive-bluff',
    trailId: 'high-drive-bluff-main-spine',
    trailheadId: 'rocket-gulch-market',
    name: 'High Drive Bluff Route (23-mi system)',
    shortName: 'High Drive Bluff Route (23-mi system)',
    tier: 'old_palouse_gateway',
    tierLabel: 'Old Palouse Corridor',
    distanceMiles: 5.5,
    elevationGainFt: 548,
    bikesAllowed: true,
    equestrianFriendly: false,
    accessSummary: '500+ ac City + Friends of the Bluff network; bikes allowed, horses prohibited; 57th & Hatch overlooks Hangman Valley.',
  },
  {
    id: 'bench-glenrose-cliffs',
    trailId: 'glenrose-cliffs-ponderosa-loop',
    trailheadId: 'dishman-glenrose-phillips',
    name: 'Glenrose Cliffs / Ponderosa Springs',
    shortName: 'Glenrose Cliffs / Ponderosa Springs',
    tier: 'old_palouse_gateway',
    tierLabel: 'Old Palouse Corridor',
    distanceMiles: 5.5,
    elevationGainFt: 1575,
    bikesAllowed: true,
    equestrianFriendly: false,
    accessSummary: 'Free + Thierman webcam; includes 2025 Keystone addition; 2025 fuels work complete, horses discouraged.',
  },
  {
    id: 'bench-iller-standard',
    trailId: 'iller-creek-rocks-of-sharon',
    trailheadId: 'dishman-hills-iller-creek',
    name: 'Iller Creek Standard Ridge Loop',
    shortName: 'Iller Creek Standard Ridge Loop',
    tier: 'old_palouse_gateway',
    tierLabel: 'Old Palouse Corridor',
    distanceMiles: 5.0,
    elevationGainFt: 1200,
    bikesAllowed: true,
    equestrianFriendly: false,
    accessSummary: '9001 E Holman Rd cul-de-sac + webcam; climbs past seasonal Iller Creek wildflowers to Rocks of Sharon.',
  },
  {
    id: 'bench-glenrose-flying-l',
    trailId: 'phillips-creek-flying-l-trail',
    trailheadId: 'dishman-glenrose-phillips',
    name: 'Glenrose Flying L Trail (RT)',
    shortName: 'Glenrose Flying L Trail (RT)',
    tier: 'old_palouse_gateway',
    tierLabel: 'Old Palouse Corridor',
    distanceMiles: 4.5,
    elevationGainFt: 660,
    bikesAllowed: true,
    equestrianFriendly: false,
    accessSummary: '2.2–2.25 mi OW (4.5 mi RT) from 4102 S Sunderland Dr behind Ponderosa Elementary; intermittent cellular webcam.',
  },
  {
    id: 'bench-rocks-of-sharon',
    trailId: 'stevens-creek-rocks-of-sharon',
    trailheadId: 'dishman-stevens-creek',
    name: 'Rocks of Sharon (via Stevens Creek TH)',
    shortName: 'Rocks of Sharon (via Stevens Creek T...',
    tier: 'freeman_sd_358',
    tierLabel: 'Freeman SD #358',
    distanceMiles: 3.3,
    elevationGainFt: 800,
    bikesAllowed: true,
    equestrianFriendly: false,
    accessSummary: '9102 S Stevens Creek Rd (inside FSD #358); ~500 ft/mi uphill to 3,400–3,586 ft Big Rock; live webcam.',
  },
  {
    id: 'bench-slavin-loop',
    trailId: 'slavin-conservation-figure-eight',
    trailheadId: 'slavin-conservation-area',
    name: 'James T. Slavin Main Loop',
    shortName: 'James T. Slavin Main Loop',
    tier: 'freeman_perimeter',
    tierLabel: 'Adjacent Perimeter',
    distanceMiles: 3.1,
    elevationGainFt: 548,
    bikesAllowed: true,
    equestrianFriendly: true,
    accessSummary: '12806/12900 S Keeney Rd + webcam; spring thaw horse ban (Mar–May); verify TH signage regarding bikes.',
  },
  {
    id: 'bench-wilson-loop',
    trailId: 'wilson-conservation-overview-loop',
    trailheadId: 'wilson-conservation-dhc',
    name: 'Wilson Conservation Area Loop',
    shortName: 'Wilson Conservation Area Loop',
    tier: 'freeman_sd_358',
    tierLabel: 'Freeman SD #358',
    distanceMiles: 2.8,
    elevationGainFt: 300,
    bikesAllowed: false,
    equestrianFriendly: false,
    accessSummary: '6712 E Willow Springs Rd (DHC, 137 ac); open seasonally Mon–Thu 9am–3pm; call 509-598-0003.',
  },
  {
    id: 'bench-hazels-creek',
    trailId: 'hazels-creek-paleochannel-walk',
    trailheadId: 'moran-south-hill-greenways',
    name: "Hazel's Creek Conservation Paths",
    shortName: "Hazel's Creek Conservation Paths",
    tier: 'old_palouse_gateway',
    tierLabel: 'Old Palouse Corridor',
    distanceMiles: 1.3,
    elevationGainFt: 0,
    bikesAllowed: false,
    equestrianFriendly: false,
    accessSummary: '~10 ac City Stormwater Ice Age paleochannel & red barn at 42nd Ave & S Ray St; street parking only.',
  },
];

export const MASTER_ZONE_REFERENCE: MasterZoneEntry[] = [
  // Zone 1: Inside Freeman School District 358 (8 entries)
  {
    id: 'z1-mica-core',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Mica Peak Conservation Area (Core Network)',
    communityAndAddress: 'Mica — Belmont Rd TH, 20002 E Belmont Rd (47.5744, -117.1355)',
    acreageAndManager: '1,794 ac County (5,000+ ac contiguous block; + WA DNR & IEP flanks)',
    distanceSummary: '10.0 mi core hiking trails (26.0 mi w/ roads & MTB on Trailforks); Saltese Ridge: ~1.5 mi',
    elevationSummary: '1,934–2,500 ft gain; High pt 4,800–5,100 ft (5,209 ft FAA summit closed)',
    allowedUses: 'Hike, MTB (Silicate Slide is bike-only DH), Class 1/3 e-bike, Horse, XC Ski, Snowshoe',
    passAndSeasonalNotes: 'Free (IEP permit-exempt). Belmont Rd plowed in winter (no webcam). Check DNR California Cr. logging alert; WDFW reservation hunt Oct 15–Dec 15.',
    trailId: 'mica-peak-california-saltese-loop',
    trailheadId: 'mica-peak-belmont',
  },
  {
    id: 'z1-mica-traverse',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Mica Peak to Liberty Lake Traverse',
    communityAndAddress: 'Mica to Liberty Lake — 20002 E Belmont Rd to 3707 S Zephyr Rd',
    acreageAndManager: 'Spokane County Parks & WA DNR',
    distanceSummary: '11.5 mi one-way (23.0 mi RT without shuttle; ~14 mi w/ spurs)',
    elevationSummary: '2,600 ft gain (3,200 ft loss E-bound); ~5,100 ft conservation crest',
    allowedUses: 'Hike, MTB, Horse, Winter Snowshoe / Backcountry Ski',
    passAndSeasonalNotes: 'Free at Belmont TH ($10/day at Liberty Lk Zephyr lot mid-May–Sept). Free online permit req. for Hughes Cabin / campground.',
    trailId: 'mica-peak-liberty-lake-traverse',
    trailheadId: 'mica-peak-belmont',
  },
  {
    id: 'z1-rocks-sharon',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Dishman Hills – Rocks of Sharon (Stevens Creek)',
    communityAndAddress: 'Palouse Hwy / Tower Mtn — 9102 S Stevens Creek Rd (47.5720, -117.2897)',
    acreageAndManager: '966.62 ac County + DHC (1,159+ ac unit total)',
    distanceSummary: '3.3 mi RT to Big Rock; 5.0–7.6 mi w/ Upper Valley / Iller loops',
    elevationSummary: '800–900 ft gain (up to 1,791 ft on 7.6-mi loop); High pt 3,400–3,586 ft',
    allowedUses: 'Hike, Rock Climb, MTB, Class 1/3 e-bike, XC Ski, Snowshoe (Horses not listed)',
    passAndSeasonalNotes: 'Free. Open year-round, dawn–dusk; Live trailhead webcam.',
    trailId: 'stevens-creek-rocks-of-sharon',
    trailheadId: 'dishman-stevens-creek',
  },
  {
    id: 'z1-wilson',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Wilson Conservation Area',
    communityAndAddress: 'Palouse Hwy / Willow Springs — 6712 E Willow Springs Rd (47.5698, -117.3141)',
    acreageAndManager: '137 ac; Dishman Hills Conservancy (DHC)',
    distanceSummary: '2.5–3.0 mi RT (~2.8 mi midpoint) to Overview at Wilson',
    elevationSummary: '~300 ft gain',
    allowedUses: 'Hike, Birding, Nature Study (check DHC rules)',
    passAndSeasonalNotes: 'Free. Seasonal gate: Open Mon–Thu 9:00 a.m.–3:00 p.m. + Tue guided hikes; call 509-598-0003 to verify.',
    trailId: 'wilson-conservation-overview-loop',
    trailheadId: 'wilson-conservation-dhc',
  },
  {
    id: 'z1-valleyford',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Valleyford Community Park',
    communityAndAddress: 'Valleyford — 11418 E Palouse Hwy (north of Connor Rd)',
    acreageAndManager: '22 ac; Owned/Operated by Freeman SD #358 w/ County Parks (509-291-3695)',
    distanceSummary: 'Exact mileage unpublished; short accessible & creekside trails',
    elevationSummary: 'Flat along California Creek',
    allowedUses: 'Walking, Nature Trails, Picnicking, Playground, Basketball & Volleyball Courts',
    passAndSeasonalNotes: 'Free. Strictly Seasonal: Open May 1 – Sept 30, dawn–dusk (closed Oct 1 – Apr 30).',
    trailId: 'valleyford-california-creek-path',
    trailheadId: 'valleyford-freeman-palouse',
  },
  {
    id: 'z1-shelley-altmeyer',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Shelley Altmeyer Park',
    communityAndAddress: 'Rockford — 300 W Emma St (47.4514, -117.1371)',
    acreageAndManager: 'Town of Rockford Parks',
    distanceSummary: 'Exact mileage unpublished; short town park paths',
    elevationSummary: 'Flat',
    allowedUses: 'Walking, Running, Cycling',
    passAndSeasonalNotes: 'Free. Open year-round.',
    trailId: 'rockford-shelley-altmeyer-walk',
    trailheadId: 'valleyford-freeman-palouse',
  },
  {
    id: 'z1-rockford-town',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Rockford Town Park / SE Spokane Co. Fairgrounds',
    communityAndAddress: 'Rockford — 100 S First St / 102 S Willow St',
    acreageAndManager: 'Town of Rockford / Fairgrounds',
    distanceSummary: 'Exact mileage unpublished; flat fairground & park grounds',
    elevationSummary: 'Flat (near Rock Creek)',
    allowedUses: 'Walking, Community Events, Seasonal Lion’s Club Farm Museum',
    passAndSeasonalNotes: 'Free day walking outside September Fair events.',
    trailId: 'rockford-shelley-altmeyer-walk',
    trailheadId: 'valleyford-freeman-palouse',
  },
  {
    id: 'z1-hangman-silver-hill',
    zone: 1,
    zoneLabel: 'Zone 1: Inside Freeman SD #358',
    name: 'Hangman Valley – Silver Hill & Mt. Hope Loops',
    communityAndAddress: 'Hangman Valley / Valleyford / Mt. Hope / Rockford (County roads)',
    acreageAndManager: 'Spokane County Public Works ROW (surrounded by private farms)',
    distanceSummary: '29.7 mi (Silver Hill gravel loop) to 70+ mi road loops',
    elevationSummary: '2,318 ft gain (Silver Hill gravel loop)',
    allowedUses: 'Gravel Cycling, Road Cycling, Distance Running',
    passAndSeasonalNotes: 'Free public roads open year-round (washboard in wet months; avoid narrow Hatch Rd 1.3 mi @ 5–8% zero shoulder).',
    trailId: 'hangman-silver-hill-palouse-gravel',
    trailheadId: 'valleyford-freeman-palouse',
  },
  // Zone 2: South Hill to Old Palouse Gateway Corridor (8 entries)
  {
    id: 'z2-iller-creek',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: 'Dishman Hills – Iller Creek North & Tower Mtn',
    communityAndAddress: 'Spokane Valley / South Hill SE — 9001 E Holman Rd (47.6053, -117.2808)',
    acreageAndManager: '966.62 ac County + DHC (1,159+ ac total)',
    distanceSummary: '5.0 mi RT (WTA loop; 4.1 mi INLC); 7.8 mi w/ Tower Mtn flank loop',
    elevationSummary: '1,200 ft gain (5-mi loop) to 2,033 ft gain (7.8-mi loop); High pt 3,200–3,586 ft',
    allowedUses: 'Hike, MTB, Class 1/3 e-bike, XC Ski, Snowshoe (Horses not listed)',
    passAndSeasonalNotes: 'Free; Webcam. Links south to Stevens Creek TH. Top tower crest (Krell Hill / 3,658 ft) is closed private land.',
    trailId: 'iller-creek-tower-mtn-flank',
    trailheadId: 'dishman-hills-iller-creek',
  },
  {
    id: 'z2-glenrose-phillips',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: 'Dishman Hills – Glenrose Unit (West & East)',
    communityAndAddress: 'Glenrose / Ponderosa — West: 3701/3707 S Thierman Rd (47.6210, -117.3149); East: 4102 S Sunderland Dr (47.6194, -117.2736)',
    acreageAndManager: '607 ac County + 74 ac DHC (+ 102-ac County & 12-ac Keystone DHC additions)',
    distanceSummary: 'Blue Bunch: 1.0 mi; Flying L: 2.2–2.25 mi OW (4.5 mi RT); Ponderosa + Inside Passage: 3.0 mi; Cliffs / Ponderosa: 5.48–5.5 mi RT',
    elevationSummary: 'Blue Bunch: ~115 ft; Flying L: 660 ft (2,788 ft high); Cliffs: 1,575 ft (2,940 ft high)',
    allowedUses: 'Hike, MTB, Class 1/3 e-bike, XC Ski, Snowshoe (Horses not rec.)',
    passAndSeasonalNotes: 'Free; Webcams at both lots (Phillips Creek intermittent cellular feed). 2025 wildfire fuels work complete; all trails open. Not yet linked to Iller Cr.',
    trailId: 'glenrose-cliffs-ponderosa-loop',
    trailheadId: 'dishman-glenrose-phillips',
  },
  {
    id: 'z2-prairie-view',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: 'Prairie View Community Park',
    communityAndAddress: 'Moran Prairie (off Palouse Hwy) — 3724 E 61st Ave',
    acreageAndManager: '17.6 ac; Spokane County Parks',
    distanceSummary: '0.4 mi paved trail (Pacer)',
    elevationSummary: 'Flat',
    allowedUses: 'Walking, Strollers, Southside Aquatic Facility, Climbing Wall, Pickleball',
    passAndSeasonalNotes: 'Free park access (dawn–dusk); seasonal restrooms closed Sept 27 – spring.',
    trailId: 'ben-burr-interurban-corridor',
    trailheadId: 'moran-south-hill-greenways',
  },
  {
    id: 'z2-ben-burr',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: 'Ben Burr Trail (Moran Prairie & Lower Rail-Trail) + Ben Burr Park',
    communityAndAddress: 'Moran Prairie & South Hill — Moran seg: E 57th Ave; Park: 4401 S Havana St; Rail-Trail: Underhill / Liberty Park',
    acreageAndManager: 'Park: 8.5 ac (City of Spokane); Moran seg: Spokane County',
    distanceSummary: 'Moran seg: 0.5 mi; Park loop: 0.5 mi; Lower Rail-Trail: 1.1–2.4 mi (3.0 mi w/ street links)',
    elevationSummary: 'Moran & Park: 0 ft; Lower Rail-Trail: 154 ft',
    allowedUses: 'Walking, Bike, Wheelchair / Stroller, 3-hole Jr. Disc Golf (at park)',
    passAndSeasonalNotes: 'Free. Built on 1900s Spokane & Inland Empire Palouse electric interurban grade; segments disconnected by private residential lots.',
    trailId: 'ben-burr-interurban-corridor',
    trailheadId: 'moran-south-hill-greenways',
  },
  {
    id: 'z2-hazels-creek',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: "Hazel's Creek Drainage & Conservation Facility",
    communityAndAddress: 'South Hill — 42nd Ave & S Ray St',
    acreageAndManager: '~10 ac; City of Spokane Public Works (Stormwater) w/ Spokane Urban Nature',
    distanceSummary: '1.0–1.5 mi (~1.3 mi midpoint) dirt & elevated paths',
    elevationSummary: 'Flat (0 ft)',
    allowedUses: 'Pedestrian Nature Walk, Birding (partially stroller-friendly); No Bikes',
    passAndSeasonalNotes: 'Free. Respectful neighborhood street parking only; landmark red barn & Ice Age paleochannel.',
    trailId: 'hazels-creek-paleochannel-walk',
    trailheadId: 'moran-south-hill-greenways',
  },
  {
    id: 'z2-hamblen',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: 'Hamblen Park & Conservation Land',
    communityAndAddress: 'South Hill — 37th Ave & S Crestline St',
    acreageAndManager: '11.01 / 6.71 ac categories on City Park Map; City of Spokane',
    distanceSummary: '1.0 mi wooded route (Pacer)',
    elevationSummary: '~443 ft cumulative (Pacer)',
    allowedUses: 'Walking, Running, Dog Walking, Playground',
    passAndSeasonalNotes: 'Free. Preserves native South Hill Ponderosa forest pocket.',
    trailId: 'hamblen-upper-lincoln-ponderosa',
    trailheadId: 'moran-south-hill-greenways',
  },
  {
    id: 'z2-lincoln-sports',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: 'Southside Sports Complex & Upper Lincoln Park',
    communityAndAddress: 'South Hill — Sports Complex: ~46th & Regal area; Lincoln: SE Blvd / 17th',
    acreageAndManager: 'Sports Complex: 17.0 ac; City of Spokane Parks',
    distanceSummary: 'Lincoln Loop: 1.6 mi paved; Sports Complex: perimeter path',
    elevationSummary: 'Lincoln Loop: 173–400 ft',
    allowedUses: 'Walking, Strollers, Beginner Bikes; rare native flora at Upper Lincoln',
    passAndSeasonalNotes: 'Free. Upper Lincoln protects rare rock-growing bitterroot, camas meadows & glacier lilies.',
    trailId: 'hamblen-upper-lincoln-ponderosa',
    trailheadId: 'moran-south-hill-greenways',
  },
  {
    id: 'z2-high-drive',
    zone: 2,
    zoneLabel: 'Zone 2: South Hill to Old Palouse Gateway Corridor',
    name: 'High Drive Bluff Park (South Hill Bluff)',
    communityAndAddress: 'South Hill West Rim — 57th Ave & Hatch Rd north to Polly Judd / 1800 W 14th Ave (47.6286, -117.4297)',
    acreageAndManager: '500+ ac; City of Spokane Parks & Friends of the Bluff',
    distanceSummary: '22.0–23.0+ mi network (featured INLC route: 5.5 mi)',
    elevationSummary: '350–548 ft typical (up to 1,200 ft steep loops); 2,340 ft high pt',
    allowedUses: 'Hike, Trail Run, MTB (No horses or motorized vehicles)',
    passAndSeasonalNotes: 'Free. Southern terminus at 57th & Hatch overlooks Hangman Valley gateway.',
    trailId: 'high-drive-bluff-main-spine',
    trailheadId: 'rocket-gulch-market',
  },
  // Zone 3: Immediate Perimeter Preserves Outside Freeman SD #358 (4 entries)
  {
    id: 'z3-slavin',
    zone: 3,
    zoneLabel: 'Zone 3: Immediate Perimeter Preserves Outside Freeman SD #358',
    name: 'James T. Slavin Conservation Area',
    communityAndAddress: 'Liberty SD #362 — 12806 / 12900 S Keeney Rd, Spokane, WA 99224',
    acreageAndManager: '628 ac; Spokane County Parks',
    distanceSummary: '3.1 mi main loop (Quail, Goldeneye, Flicker Glade, Vireo E/W, Meadowlark, Redwing)',
    elevationSummary: '548 ft gain; Elev 2,320–2,500 ft',
    allowedUses: 'Hike, Horse (seasonal spring thaw bans), XC Ski, Birding (121 bird spp.)',
    passAndSeasonalNotes: 'Free; Webcam. Just west of US 195 across from Freeman’s Hangman Valley (*INLC map notes "Bikes OK," County page omits MTB; verify TH signage).',
    trailId: 'slavin-conservation-figure-eight',
    trailheadId: 'slavin-conservation-area',
  },
  {
    id: 'z3-morrow',
    zone: 3,
    zoneLabel: 'Zone 3: Immediate Perimeter Preserves Outside Freeman SD #358',
    name: 'Morrow Park Natural Area',
    communityAndAddress: 'Central Valley SD #356 — 5799 S Morrow Park Rd (off SR 27 & 46th Ave)',
    acreageAndManager: '40.0 ac; Spokane County Parks (donated 1961)',
    distanceSummary: 'Gated gravel road walk + 0.3 mi forested loop (Pacer)',
    elevationSummary: 'Steep wooded hillside',
    allowedUses: 'Hike, Wildlife Viewing, Winter Sledding',
    passAndSeasonalNotes: 'Free. Just north of Freeman SD line on SR 27; obey private property signs on road walk beyond vehicle gate.',
    trailId: 'morrow-park-natural-area-loop',
    trailheadId: 'saltese-uplands-morrow',
  },
  {
    id: 'z3-saltese',
    zone: 3,
    zoneLabel: 'Zone 3: Immediate Perimeter Preserves Outside Freeman SD #358',
    name: 'Saltese Uplands & Saltese Flats / DMLC',
    communityAndAddress: 'Central Valley SD #356 — 1305 S Henry Rd, Spokane Valley',
    acreageAndManager: '606.47 ac Uplands + restored Flats wetlands; Spokane County',
    distanceSummary: '7.0 mi total (5.9 mi INLC loop; 3.6 mi WTA Uplands loop)',
    elevationSummary: '616–630 ft gain; Elev 2,200–2,600 ft',
    allowedUses: 'Hike, MTB, Gravel Bike, Horse, XC Ski, Birding, Doris Morrison Learning Center',
    passAndSeasonalNotes: 'Free; Webcam. Fed directly by Saltese Creek draining Mica Peak’s north flank; Flats underlain by 7,700-yr-old Mt. Mazama volcanic ash.',
    trailId: 'saltese-uplands-flats-loop',
    trailheadId: 'saltese-uplands-morrow',
  },
  {
    id: 'z3-liberty-lake',
    zone: 3,
    zoneLabel: 'Zone 3: Immediate Perimeter Preserves Outside Freeman SD #358',
    name: 'Liberty Lake Regional Park & Cedar Grove CA',
    communityAndAddress: 'Central Valley SD #356 — 3707 S Zephyr Rd, Liberty Lake (47.6370, -117.0609)',
    acreageAndManager: '~2,722 ac Park (GIS) + 87 ac Cedar Grove CA; Spokane County',
    distanceSummary: '8.4 mi RT loop (Split Creek short hike: 3.6 mi RT)',
    elevationSummary: '1,500 ft gain (508 ft Split Cr.); 3,280 ft high pt',
    allowedUses: 'Hike, MTB, Horse, Swim, Campground',
    passAndSeasonalNotes: '$10/day ($70/yr) mid-May–Sept at main Zephyr lot; Free at Idaho Rd (webcam) & MacKenzie THs.',
    trailId: 'liberty-lake-cedar-falls-loop',
    trailheadId: 'liberty-lake-regional',
  },
];

export const MICA_PEAK_SUBTRAILS: MicaSubTrailRow[] = [
  {
    id: 'mica-saltese-ridge',
    name: 'Saltese Ridge Trail',
    distanceAndProfile: '~0.5 mi approach road + 1.0+ mi singletrack (joins Moonshine at 1.5 mi); max 10% grade',
    trailTypeAndDirection: 'Multi-use singletrack (Both directions)',
    accessRulesAndHighlights:
      'Built as an erosion-resistant reroute; open meadows, giant Ponderosa pines, spring wildflowers. Primary open entry route during 2026 DNR logging closure.',
    trailId: 'mica-peak-california-saltese-loop',
  },
  {
    id: 'mica-california-creek',
    name: 'California Creek Trail',
    distanceAndProfile: '8.6–10.0 mi RT to upper viewpoints; 1,934–2,000 ft gain (1.38-mi upper WTA singletrack)',
    trailTypeAndDirection: 'Multi-use singletrack & doubletrack (Both directions)',
    accessRulesAndHighlights:
      'Sweeping views of Spokane Valley and Palouse. Alert: Lower DNR section closed Jan 23, 2026 for logging (projected July reopening; verify signage).',
    trailId: 'mica-peak-california-saltese-loop',
  },
  {
    id: 'mica-liberty-traverse',
    name: 'Mica Peak to Liberty Lake Traverse',
    distanceAndProfile: '11.5 mi one-way (23.0 mi RT; ~14 mi w/ spurs); 2,600 ft gain, 3,200 ft loss',
    trailTypeAndDirection: 'Multi-use point-to-point traverse',
    accessRulesAndHighlights:
      'Links California Cr., Moonshine & Henry Rd doubletrack across mile-6.0 park line to Edith Hansen Trail. Camping strictly by free online permit at Liberty Lk or Hughes Cabin.',
    trailId: 'mica-peak-liberty-lake-traverse',
  },
  {
    id: 'mica-silicate-slide',
    name: 'Silicate Slide (Upper, Phase 1 & Lower)',
    distanceAndProfile: '~3.2 mi total flow line (Upper 1 mi, Phase 1 1,913 ft, Lower 1 mi); 1,500–1,800 ft drop',
    trailTypeAndDirection: 'Mountain-bike-only, downhill-only flow trail',
    accessRulesAndHighlights:
      'Built by Evergreen East MTB Alliance; no hikers or horses permitted. Silicate Direct MTB loop runs 9.0 mi / 1,697 ft gain.',
    trailId: 'mica-peak-silicate-slide-dh',
  },
  {
    id: 'mica-moonshine-rolling-stone',
    name: 'Moonshine, Rolling Stone & Connectors',
    distanceAndProfile: 'Upper Rolling Stone: 2,989 ft; Three Creeks Crossing: 2,382 ft (~0.45 mi); Tour de Mica: 10.0 mi / 2,034 ft',
    trailTypeAndDirection: 'Mix of logging roads & singletrack (Dome Route averages 13.3% grade)',
    accessRulesAndHighlights:
      'Moonshine links lower bypasses to upper ridges; additional Trailforks lines include Diamond Loop, Fur Trap, Bear Scout Ridge, Gunsmoke, and A Cart before the Horse (1.0 mi; avoid in hunt season).',
    trailId: 'mica-peak-california-saltese-loop',
  },
];

export const BOUNDARY_REALITIES: BoundaryRealityItem[] = [
  {
    id: 'br-geology-protect',
    title: 'Selkirk Granite vs. Palouse Loess & ~10% Public Land Reality',
    summary:
      '70-million-year-old Cretaceous granite intrusions—Krell Hill / Tower Mountain (3,658 ft NAVD 88) and Mica Peak, WA (5,209 ft)—mark the southern Selkirk terminus and were scoured to ~2,800 ft by Ice Age Missoula Floodwaters (~17,000 yrs ago) before dropping abruptly into private wheat/lentil/canola loess hills. Only ~10% of Spokane County land is permanently protected (vs. ~30% in typical western counties per INLC). Freeman SD #358 (formed 1955; ~887 K–12 students 2024–25) operates a Closed Campus at 14626–15001 S Jackson Rd / SR 27 (7:00 a.m.–5:00 p.m. loading zone; no public hiking trail).',
    trailId: 'stevens-creek-rocks-of-sharon',
  },
  {
    id: 'br-tower-mtn-line',
    title: '1. Tower Mountain Straddles Spokane #81 & Freeman #358',
    summary:
      'Moving SE along Palouse Hwy from E 57th Ave, properties on Jamieson Rd (4015–7409 E Jamieson Rd) remain in Spokane SD #81, whereas Willow Springs Rd (Wilson Conservation Area, 6712 E Willow Springs Rd) and Stevens Creek Rd (Stevens Creek TH, 9102 S Stevens Creek Rd) sit inside Freeman SD #358. Peak communication-tower summit crest (3,658 ft) is closed private land.',
    trailId: 'wilson-conservation-overview-loop',
  },
  {
    id: 'br-mica-summits-iep',
    title: '2. Mica Peak Dual Summits, FAA Closure & FSD #358 → CVSD #356 Crest',
    summary:
      'Belmont Rd TH (20002 E Belmont Rd) & western slopes lie in Freeman SD #358; crossing northeast over the ridge into Saltese Uplands or Liberty Lake enters Central Valley SD #356. "Mica Peak" denotes two peaks 5.49 mi apart: Mica Peak, ID (Signal Point, 5,241–5,243 ft) and Mica Peak, WA (5,209 ft; Note WTA traverse guide prints "5,717 ft"). Public access ends around Windy Point (4,800–5,100 ft) below the fenced FAA radar dome. Mica Peak is IEP permit-exempt ($4–$86 fee waived for non-motorized entry); IEP Starr Rd gate is locked to vehicles.',
    trailId: 'mica-peak-california-saltese-loop',
  },
  {
    id: 'br-slavin-turnbull-hangman',
    title: '3 & 4. Keeney Rd (Liberty #362) & No Trailheads at Philleo Lk / Latah Creek',
    summary:
      'Parcel assignments along S Keeney Rd (11611–16427 S Keeney Rd) place James T. Slavin CA (12806/12900 S Keeney Rd) immediately west of Freeman inside Liberty SD #362. Southwest at Philleo Lake, USFWS Turnbull NWR & Nature Conservancy tracts sit beside a private duck club with NO public trailhead inside FSD #358 (access Turnbull’s 5.5-mi free loops near Cheney). Along Latah (Hangman) Creek, Spokane County operates Latah Creek Golf Course (2210 E Hangman Valley Rd) with winter XC ski/snowshoe notes but no formal summer public hiking trail. Avoid Hatch Rd cycling north out of Hangman Valley (1.3 mi @ 5–8% w/ zero shoulder; expect 11–15% hairpins on 3-mi Ben Burr Rd climb).',
    trailId: 'slavin-conservation-figure-eight',
  },
];

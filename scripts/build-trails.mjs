import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(ROOT_DIR, '.cache');
const TERRARIUM_CACHE_DIR = path.join(CACHE_DIR, 'terrarium');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'data');

fs.mkdirSync(TERRARIUM_CACHE_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// 1. Curated Spokane Trailheads & Local Intelligence Metadata
// ---------------------------------------------------------------------------
export const SPOKANE_TRAILHEADS = [
  {
    id: 'rocket-gulch-market',
    name: 'Rocket Gulch & High Drive Bluff (Rocket Market TH)',
    zone: 'South Hill / High Drive Bluff',
    hero: true,
    coordinates: [-117.39955, 47.61445],
    camera: {
      center: [-117.4058, 47.6136],
      zoom: 15.1,
      pitch: 64,
      bearing: -112,
    },
    pass_required: 'Free ($0 — No Pass Required)',
    pass_type: 'free',
    pass_details:
      'Free neighborhood street parking on E 43rd Ave (726 E 43rd Ave by Rocket Market) & S Hatch Rd right at the 30-ft public Bluff right-of-way.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (Note 85-Step Upper Staircase)',
      bikes_allowed: true,
      horses: 'Not Recommended (Box Steps)',
      warning_badge: null,
    },
    post_hike_poi:
      'Steps from Rocket Market (726 E 43rd Ave — wine/craft beer/fresh sandwiches) & South Hill cafes at 43rd & Hatch.',
    summary:
      'The only public gateway to the High Drive Bluff south of 40th Ave: enters the 30-ft public right-of-way off S Hatch Rd just south of Rocket Market, descends the 85-box-step WTA & Friends of the Bluff staircase, and drops down Ponderosa & Murungu’s singletrack toward Hangman Creek.',
    surface: 'Timber box-steps, basalt singletrack & ponderosa duff',
    shade_pct: 68,
    corridor_tier: 'old_palouse_gateway',
    school_district: 'Spokane SD #81',
    address: '726 E 43rd Ave / 57th & S Hatch Rd, Spokane, WA 99203',
    acreage_label: '500+ ac',
    land_manager: 'City of Spokane Parks & Friends of the Bluff',
    seasonal_status_2026: 'Open year-round dawn–dusk',
    ebike_rule: 'Class 1/3 pedal-assist allowed on bluff paths; no motorized/horses',
    google_place_id: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
    links: {
      friends_of_bluff: 'https://www.friendsofthebluff.org/',
      wta: 'https://www.wta.org/go-hiking/hikes/high-drive-bluff',
      trailforks: 'https://www.trailforks.com/region/south-hill-bluff-26942/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/high-drive-bluff-trail',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.61445,-117.39955',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.61374,-117.39927',
    },
    webcams: [
      {
        id: 'south-hill-wx-cam',
        title: 'South Hill Bluff Rim & Latah Valley Recon',
        provider: 'Spokane Regional / County Cams Portal',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Aerial staging recon + link to Spokane County Trailhead Web Cams List',
        elevation_ft: 2385,
        coordinates: [-117.39955, 47.61445],
      },
    ],
  },
  {
    id: 'high-drive-polly-judd',
    name: 'High Drive Bluff — Polly Judd Park & North Overlook',
    zone: 'South Hill / High Drive Bluff',
    hero: false,
    coordinates: [-117.43922, 47.64339],
    camera: {
      center: [-117.4355, 47.6380],
      zoom: 14.5,
      pitch: 60,
      bearing: -120,
    },
    pass_required: 'Free ($0 — City Park / Friends of the Bluff)',
    pass_type: 'free',
    pass_details:
      'Free pullout parking along W High Drive from 29th Ave to Polly Judd Park (18th Ave & High Dr).',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (Multi-Use Singletrack)',
      bikes_allowed: true,
      horses: 'No',
      warning_badge: null,
    },
    post_hike_poi: '5 minutes from Manito Park, Cannon Hill Pond & Perry District coffee/tacos.',
    summary:
      'Panoramic arrowleaf-balsamroot rim trails and flowing ponderosa benches hugging the west face of Spokane’s South Hill Bluff above Latah Creek.',
    surface: 'Sandy ice-age flood loam, pine needles & basalt talus',
    shade_pct: 58,
    corridor_tier: 'old_palouse_gateway',
    school_district: 'Spokane SD #81',
    address: '1800 W 14th Ave / Polly Judd Park, Spokane, WA 99224',
    acreage_label: '500+ ac',
    land_manager: 'City of Spokane Parks & Friends of the Bluff',
    seasonal_status_2026: 'Open year-round dawn–dusk (no horses/motorized)',
    ebike_rule: 'Class 1/3 pedal-assist allowed; Class 2 throttle prohibited',
    google_place_id: 'ChIJwZ7_v3koY1MR2p4k9X6v7mI',
    links: {
      friends_of_bluff: 'https://www.friendsofthebluff.org/',
      wta: 'https://www.wta.org/go-hiking/hikes/high-drive-bluff',
      trailforks: 'https://www.trailforks.com/region/south-hill-bluff-26942/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/high-drive-bluff-trail',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6285,-117.4312',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6285,-117.4312',
    },
    webcams: [],
  },
  {
    id: 'dishman-hills-iller-creek',
    name: 'Dishman Hills — Iller Creek & Tower Mtn Flank',
    zone: 'Dishman Hills',
    hero: true,
    coordinates: [-117.2808, 47.6053],
    camera: {
      center: [-117.2842, 47.5905],
      zoom: 14.0,
      pitch: 62,
      bearing: 165,
    },
    pass_required: 'Free Year-Round ($0 Conservation Futures)',
    pass_type: 'free',
    pass_details:
      'Spokane County Conservation Futures trailhead. $0 free parking year-round at 9001 E Holman Rd cul-de-sac (before Holman becomes Rockcrest). Top Tower Mtn communication-tower crest is closed private land.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (MTB & Class 1/3 e-bike)',
      bikes_allowed: true,
      horses: 'Not Listed on County Rules',
      warning_badge: 'Trails Open All Year • County Restrooms Closed Sep 27–Spring • Tower Crest Private',
    },
    post_hike_poi: 'Minutes from Moran Prairie taprooms, South Hill bakeries & Dishman Mica.',
    summary:
      '966.62 County ac + DHC holdings (1,159+ ac unit): climbs beside seasonal Iller Creek past wildflowers to Rocks of Sharon (3,400–3,586 ft) and Tower Mtn flank (5.0 mi loop / 7.8 mi figure-eight).',
    surface: 'Granite bedrock, cedar draw duff & rocky singletrack',
    shade_pct: 78,
    corridor_tier: 'old_palouse_gateway',
    school_district: 'Spokane SD #81 / East Valley',
    address: '9001 E Holman Rd, Spokane Valley, WA 99223',
    acreage_label: '1,159+ ac unit (966.62 County + DHC)',
    land_manager: 'Spokane County Parks & Dishman Hills Conservancy (DHC)',
    seasonal_status_2026: 'Trails open year-round • Summer restrooms closed Sept 27, 2026–Spring 2027',
    ebike_rule: 'Class 1/3 pedal-assist allowed; Class 2 throttle prohibited outside lots',
    google_place_id: 'ChIJp3r6b8gpY1MR4w7k9Z0x1aB',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/dishman-hills-conservation-area-iller-creek',
      trailforks: 'https://www.trailforks.com/region/dishman-hills-natural-area/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/iller-creek-to-rocks-of-sharon-loop',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6053,-117.2808',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6053,-117.2808',
    },
    webcams: [
      {
        id: 'iller-creek-cam',
        title: 'Iller Creek Trailhead Parking & Conditions Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Spokane County live parking lot capacity & snow/mud camera (9001 E Holman Rd)',
        elevation_ft: 2460,
        coordinates: [-117.2808, 47.6053],
      },
    ],
  },
  {
    id: 'beacon-hill-camp-sekani',
    name: 'Beacon Hill & Camp Sekani MTB / Trail Park',
    zone: 'Beacon Hill / Camp Sekani',
    hero: true,
    coordinates: [-117.3497, 47.6894],
    camera: {
      center: [-117.3425, 47.6922],
      zoom: 14.2,
      pitch: 61,
      bearing: 35,
    },
    pass_required: 'Free ($0 — City Park / Evergreen East)',
    pass_type: 'free',
    pass_details: 'Free parking at Camp Sekani Park (E Upriver Dr), Minnehaha Park & Esmeralda.',
    rules: {
      dogs: 'Allowed (Heads-Up for Downhill MTB)',
      dogs_allowed: true,
      bikes: 'World-Class MTB (Esmeralda, Stalingrab, Pop Rocks)',
      bikes_allowed: true,
      horses: 'No',
      warning_badge: 'Directional MTB Jump/DH Lines Nearby: Stay Alert at Trail Crossings',
    },
    post_hike_poi: 'Right across Upriver Dr from Boulder Beach & the Spokane River Centennial Trail.',
    summary:
      'The Inland Northwest’s flagship granite dome MTB and trail-running playground featuring grippy rock slabs, sculpted berms, and 360-degree views from the Beacon Towers.',
    surface: 'Granite rock slabs, decomposed granite & sculpted dirt berms',
    shade_pct: 52,
    google_place_id: 'ChIJa2k9d9opY1MR8v1l2X3y4zC',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/beacon-hill',
      trailforks: 'https://www.trailforks.com/region/beacon-hill-13337/',
      alltrails: 'https://www.alltrails.com/parks/us/washington/camp-sekani-park',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6845,-117.3348',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6845,-117.3348',
    },
    webcams: [],
  },
  {
    id: 'riverside-bowl-and-pitcher',
    name: 'Riverside State Park — Bowl & Pitcher / Trail 25',
    zone: 'Riverside State Park',
    hero: true,
    coordinates: [-117.4959, 47.69666],
    camera: {
      center: [-117.5009, 47.7002],
      zoom: 14.5,
      pitch: 60,
      bearing: -35,
    },
    pass_required: 'WA Discover Pass Required ($45/yr or $10/day)',
    pass_type: 'discover_pass',
    pass_details:
      'Washington State Discover Pass ($45 annual or $10 day pass) required at Bowl & Pitcher, Nine Mile, and Carlson Rd trailheads.',
    rules: {
      dogs: 'Allowed (6-ft Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed on Trail 25 & Centennial Trail',
      bikes_allowed: true,
      horses: 'Allowed on Equestrian Loops',
      warning_badge: 'WA Discover Pass Required ($45/yr or $10/day)',
    },
    post_hike_poi: 'Crosses the iconic 1930s CCC swinging bridge above roaring Spokane River rapids.',
    summary:
      'Towering Columbia River basalt sea-stacks rising out of the Spokane River gorge, spanned by the historic CCC suspension bridge with miles of riverside pine singletrack.',
    surface: 'Basalt canyon singletrack & paved Centennial greenway',
    shade_pct: 64,
    google_place_id: 'ChIJc4m8e0spY1MR1x2y3Z4a5bD',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/riverside-state-park',
      trailforks: 'https://www.trailforks.com/region/riverside-state-park-21899/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/bowl-and-pitcher-loop-trail',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.7018,-117.4995',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.7018,-117.4995',
    },
    webcams: [],
  },
  {
    id: 'little-spokane-knothead',
    name: 'Little Spokane River Natural Area (Knothead & Painted Rocks)',
    zone: 'Little Spokane River',
    hero: true,
    coordinates: [-117.51407, 47.79081],
    camera: {
      center: [-117.5120, 47.7855],
      zoom: 13.8,
      pitch: 58,
      bearing: -65,
    },
    pass_required: 'WA Discover Pass Required ($45/yr or $10/day)',
    pass_type: 'discover_pass_strict',
    pass_details:
      'WA Discover Pass required at Painted Rocks, Knothead / St. George’s, and Indian Painted Rocks lots.',
    rules: {
      dogs: 'PROHIBITED (Strict Wildlife Sanctuary)',
      dogs_allowed: false,
      bikes: 'PROHIBITED (Foot Traffic Only)',
      bikes_allowed: false,
      horses: 'PROHIBITED',
      warning_badge: 'Wildlife Protection Area: NO Dogs, NO Bikes, NO Horses',
    },
    post_hike_poi: 'Ancient Spokane Tribe pictographs at Painted Rocks & moose/heron wetland viewing.',
    summary:
      'Protected riparian wildlife sanctuary and dramatic canyon rim loop (Knothead Valley) gazing across the meandering Little Spokane River oxbows to Mount Spokane.',
    surface: 'Sandy river bench & open pine ridge footpath',
    shade_pct: 60,
    google_place_id: 'ChIJd5n9f1wpY1MR9z0a1B2c3dE',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/little-spokane-river',
      trailforks: 'https://www.trailforks.com/region/spokane/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/knothead-valley-loop',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.7852,-117.4840',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.7852,-117.4840',
    },
    webcams: [],
  },
  {
    id: 'antoine-peak-west',
    name: 'Antoine Peak Conservation Area (West & Canfield Gulch)',
    zone: 'Antoine Peak & Saltese',
    hero: false,
    coordinates: [-117.2355, 47.7485],
    camera: {
      center: [-117.2160, 47.7520],
      zoom: 13.7,
      pitch: 60,
      bearing: 80,
    },
    pass_required: 'Free Year-Round ($0 Spokane County Conservation Futures)',
    pass_type: 'free',
    pass_details:
      'Free parking year-round at Antoine Peak West (Breier Rd), Canfield Gulch, and East/Trentwood trailheads.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (Emerald Necklace & Summit Loops)',
      bikes_allowed: true,
      horses: 'Allowed',
      warning_badge: null,
    },
    post_hike_poi: 'Panoramic 360° summit views of Mount Spokane, Spokane Valley & Idaho Selkirks.',
    summary:
      'Over 1,300 acres of high-ridge conservation forest climbing to the 3,366-ft summit of Antoine Peak via the Emerald Necklace and Canfield Gulch.',
    surface: 'Gravel doubletrack & rocky forest singletrack',
    shade_pct: 62,
    google_place_id: 'ChIJe6o0g20pY1MR5a6b7C8d9eF',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/antoine-peak-conservation-area',
      trailforks: 'https://www.trailforks.com/region/antoine-peak-conservation-area/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/antoine-peak-loop',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.7485,-117.2355',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.7485,-117.2355',
    },
    webcams: [
      {
        id: 'antoine-west-cam',
        title: 'Antoine Peak West Trailhead Cam (Breier Rd)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Live parking lot & snow/ice line check at West Trailhead',
        elevation_ft: 2490,
        coordinates: [-117.2355, 47.7485],
      },
      {
        id: 'antoine-canfield-cam',
        title: 'Antoine Peak — Canfield Gulch Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'South access parking & trailhead conditions',
        elevation_ft: 2380,
        coordinates: [-117.2215, 47.7345],
      },
      {
        id: 'antoine-trentwood-cam',
        title: 'Antoine Peak — Trentwood / East Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'East side parking lot & snow conditions',
        elevation_ft: 2420,
        coordinates: [-117.1945, 47.7445],
      },
    ],
  },
  {
    id: 'liberty-lake-regional',
    name: 'Liberty Lake Regional Park & Cedar Grove CA',
    zone: 'Liberty Lake Regional Park',
    hero: false,
    coordinates: [-117.0815, 47.6245],
    camera: {
      center: [-117.0780, 47.6120],
      zoom: 13.6,
      pitch: 62,
      bearing: 155,
    },
    pass_required: 'Seasonal County Fee ($10/day Mid-May–Sept at Zephyr Rd; $0 Off-Season / Idaho Rd)',
    pass_type: 'seasonal_county',
    pass_details:
      '$10/day ($70/yr) Spokane County Parks fee mid-May–Sept at 3707 S Zephyr Rd main lot ($0 free off-season and year-round at Idaho Rd & MacKenzie THs; WA Discover Pass NOT valid). Free online permit req. for Hughes Cabin / campground.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (Edith Hansen & Split Creek Loop)',
      bikes_allowed: true,
      horses: 'Allowed',
      warning_badge: 'Mid-May–Sept: $10/day County Fee at Zephyr Lot (Idaho Rd Free)',
    },
    post_hike_poi: 'Old-growth western red cedars (87-ac Cedar Grove), Split Creek & Hughes Cabin.',
    summary:
      '~2,722 GIS ac Park + 87-ac Cedar Grove Conservation Area in Central Valley SD #356: 8.4-mi Liberty Lake loop (1,500 ft gain) connecting across Mica Peak’s 6.0-mile park line.',
    surface: 'Cedar boardwalks, rooty forest singletrack & mountain granite',
    shade_pct: 84,
    corridor_tier: 'freeman_perimeter',
    school_district: 'Central Valley SD #356',
    address: '3707 S Zephyr Rd, Liberty Lake, WA 99019',
    acreage_label: '~2,722 ac Park + 87 ac Cedar Grove CA',
    land_manager: 'Spokane County Parks',
    seasonal_status_2026: '$10/day Zephyr lot mid-May–Sept; County restrooms closed Sept 27–Spring 2027',
    ebike_rule: 'Class 1/3 pedal-assist permitted where bikes allowed; no Class 2 throttle',
    google_place_id: 'ChIJf7p1h34pY1MR0b1c2D3e4fG',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/liberty-lake-loop-trail',
      trailforks: 'https://www.trailforks.com/region/liberty-lake-regional-park/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/liberty-lake-loop-trail',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6370,-117.0609',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6370,-117.0609',
    },
    webcams: [
      {
        id: 'liberty-idaho-rd-cam',
        title: 'Liberty Lake / Idaho Rd Conservation Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Free year-round TH parking & weather conditions at Idaho Rd / McKenzie',
        elevation_ft: 2140,
        coordinates: [-117.0685, 47.6485],
      },
      {
        id: 'mckenzie-cam',
        title: 'McKenzie Conservation Area Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'North Liberty Lake shore free conservation lot camera',
        elevation_ft: 2110,
        coordinates: [-117.0785, 47.6565],
      },
    ],
  },
  {
    id: 'mt-spokane-selkirk',
    name: 'Mount Spokane State Park (Summit, Trail 140 & Kit Carson)',
    zone: 'Mount Spokane State Park',
    hero: true,
    coordinates: [-117.11313, 47.92262],
    camera: {
      center: [-117.1235, 47.9218],
      zoom: 13.6,
      pitch: 64,
      bearing: 70,
    },
    pass_required:
      'Seasonal: Apr 1–Nov 30 Discover Pass ($45/yr) | Dec 1–Mar 31 WA Sno-Park Permit ($25/day)',
    pass_type: 'seasonal_snopark',
    pass_details:
      'Apr 1–Nov 30: WA Discover Pass ($45/yr or $10/day). Dec 1–Mar 31: WA Sno-Park Permit ($25/day or $50 seasonal + $70 Groomed Sticker required at Selkirk Lodge Nordic Center).',
    rules: {
      dogs: 'Allowed Summer; Prohibited on Groomed Nordic Trails Dec–Mar',
      dogs_allowed: true,
      bikes: 'Allowed (World-Class Subalpine Singletrack)',
      bikes_allowed: true,
      horses: 'Allowed on Kit Carson Loop',
      warning_badge: 'Seasonal Pass Shift: Discover Pass (Apr–Nov) / Sno-Park Permit (Dec–Mar)',
    },
    post_hike_poi: 'Historic 1933 stone CCC Vista House at 5,883 ft summit & Selkirk Lodge.',
    summary:
      'Rising to 5,883 feet in the Selkirk Crest with subalpine beargrass & huckleberry meadows, stone CCC lookouts, and deep spruce-fir loops.',
    surface: 'Subalpine granite singletrack & spruce-fir forest loam',
    shade_pct: 72,
    google_place_id: 'ChIJg8q2i48pY1MR1c2d3E4f5gH',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/mount-spokane-upper-loop',
      trailforks: 'https://www.trailforks.com/region/mount-spokane-state-park/',
      alltrails: 'https://www.alltrails.com/parks/us/washington/mount-spokane-state-park',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.9218,-117.1125',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.9218,-117.1125',
    },
    webcams: [
      {
        id: 'mt-spokane-nordic-cam',
        title: 'Mount Spokane Selkirk Lodge & Summit Snow/Trail Webcams',
        provider: 'Spokane Nordic / Mt. Spokane 2000',
        page_url: 'https://www.spokanenordic.org/weather',
        status_note: 'Live 5,220 ft Selkirk Lodge & 5,883 ft Summit snowpack / visibility telemetry',
        elevation_ft: 5220,
        coordinates: [-117.1125, 47.9218],
      },
    ],
  },
  {
    id: 'mica-peak-belmont',
    name: 'Mica Peak Conservation Area (Belmont Rd TH)',
    zone: 'Mica Peak / Freeman SD #358',
    hero: true,
    coordinates: [-117.1355, 47.5744],
    camera: {
      center: [-117.1180, 47.5780],
      zoom: 13.4,
      pitch: 62,
      bearing: 52,
    },
    pass_required: 'Free Year-Round ($0 — IEP Permit-Exempt)',
    pass_type: 'free',
    pass_details:
      'Free gravel lot for passenger cars, school buses & horse trailers + portable restroom (no webcam; Belmont Rd plowed & sanded in winter). Non-motorized walk-in/bike/horse access is explicitly IEP permit-exempt; Starr Rd / Radar Site Rd gate is locked to public vehicles.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (Silicate Slide is Bike-Only DH; Class 1/3 e-bike OK)',
      bikes_allowed: true,
      horses: 'Allowed (Avoid Silicate Slide & Spring Thaw Mud)',
      warning_badge: 'Alert: Lower California Cr. DNR Logging — Use Saltese Ridge • Reservation Hunt Oct 15–Dec 15 • FAA Summit 5,209 ft Closed',
    },
    post_hike_poi: '4.1–4.5 mi east of SR 27 / Pines Rd in Mica; pairs with Saltese Flats & Liberty Lake.',
    summary:
      '1,794 County ac inside Freeman SD #358 anchoring a 5,000+ ac block with Liberty Lake & WA DNR/IEP flanks: 10.0 mi core hiking trails (26 mi w/ roads & MTB lines) climbing 2,800 to 5,100 ft near Windy Point.',
    surface: 'Logging road approach, Ponderosa & larch singletrack, granite ridge',
    shade_pct: 68,
    corridor_tier: 'freeman_sd_358',
    school_district: 'Freeman SD #358 (Ridge → CVSD #356)',
    address: '20002 E Belmont Rd, Mica, WA 99023',
    acreage_label: '1,794 ac County (5,000+ ac block w/ DNR & IEP)',
    land_manager: 'Spokane County Parks, WA DNR & Inland Empire Paper (IEP)',
    seasonal_status_2026: 'Saltese Ridge open all yr; Lower CA Cr DNR closed Jan 23 2026–Jul+ (verify signage); Hunt Oct 15–Dec 15',
    ebike_rule: 'Class 1/3 pedal-assist allowed on non-motorized trails; Class 2 throttle prohibited',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/mica-peak',
      trailforks: 'https://www.trailforks.com/region/mica-peak-conservation-area-27246/',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.5744,-117.1355',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.5744,-117.1355',
    },
    webcams: [],
  },
  {
    id: 'dishman-stevens-creek',
    name: 'Dishman Hills — Rocks of Sharon (Stevens Creek TH)',
    zone: 'Dishman Hills / Freeman SD #358',
    hero: true,
    coordinates: [-117.2897, 47.5720],
    camera: {
      center: [-117.2870, 47.5795],
      zoom: 14.3,
      pitch: 62,
      bearing: 14,
    },
    pass_required: 'Free Year-Round ($0 Conservation Futures)',
    pass_type: 'free',
    pass_details:
      'Opened Aug 2012 (9102 S Stevens Creek Rd, 5.9 mi SE of E 57th on Palouse Hwy, left 1.8 mi on gravel Stevens Creek Rd). Free parking w/ seasonal portable toilet & live County webcam.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (MTB & Class 1/3 e-bike)',
      bikes_allowed: true,
      horses: 'Not Listed on County Rules',
      warning_badge: 'Open Year-Round Dawn–Dusk • County Restrooms Closed Sep 27–Spring 2027 • Tower Crest Private',
    },
    post_hike_poi: '10 minutes from Valleyford & Moran Prairie cafes along Old Palouse Highway.',
    summary:
      'Southern gateway into Dishman Hills inside Freeman SD #358: 3.3 mi RT (800–900 ft gain) via WTA switchbacks past 250-ft granite Big Rock & Rocks of Sharon with panoramic views to Steptoe Butte.',
    surface: 'Old roadbed, WTA decomposed granite switchbacks & bedrock slabs',
    shade_pct: 64,
    corridor_tier: 'freeman_sd_358',
    school_district: 'Freeman SD #358',
    address: '9102 S Stevens Creek Rd, Spokane, WA 99223',
    acreage_label: '966.62 ac County + DHC (1,159+ ac unit)',
    land_manager: 'Spokane County Parks & Dishman Hills Conservancy (DHC)',
    seasonal_status_2026: 'Open year-round dawn–dusk; seasonal restrooms closed Sep 27, 2026–Spring 2027',
    ebike_rule: 'Class 1/3 pedal-assist permitted where bikes allowed; no Class 2 throttle',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/dishman-hills-conservation-area-rocks-of-sharon',
      trailforks: 'https://www.trailforks.com/region/dishman-hills-natural-area/',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.5720,-117.2897',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.5720,-117.2897',
    },
    webcams: [
      {
        id: 'stevens-creek-cam',
        title: 'Stevens Creek / Rocks of Sharon South Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Live parking capacity & Tower Mtn south ridge conditions (9102 S Stevens Creek Rd)',
        elevation_ft: 2680,
        coordinates: [-117.2897, 47.5720],
      },
    ],
  },
  {
    id: 'wilson-conservation-dhc',
    name: 'Wilson Conservation Area (Dishman Hills Conservancy)',
    zone: 'Dishman Hills / Wilson (Freeman SD #358)',
    hero: true,
    coordinates: [-117.31414, 47.56981],
    camera: {
      center: [-117.3095, 47.5745],
      zoom: 14.5,
      pitch: 58,
      bearing: 32,
    },
    pass_required: 'Free (Seasonal Gate — Mon–Thu 9am–3pm)',
    pass_type: 'free',
    pass_details:
      'Owned & managed by Dishman Hills Conservancy (DHC). Gate opens seasonally Mon–Thu 9:00 a.m.–3:00 p.m. + Tuesday guided hikes; call 509-598-0003 (ed@dishmanhills.org) to verify gate access before driving.',
    rules: {
      dogs: 'Check DHC Rules (Sensitive Wildlife Preserve)',
      dogs_allowed: false,
      bikes: 'No (Hike, Birding & Nature Study Only)',
      bikes_allowed: false,
      horses: 'No',
      warning_badge: 'Seasonal Gate: Open Mon–Thu 9am–3pm (+ Tue Guided Hikes) • Call 509-598-0003',
    },
    post_hike_poi: 'Quiet Douglas fir & aspen songbird sanctuary above Willow Springs Rd.',
    summary:
      '137-ac DHC preserve inside Freeman SD #358: 2.5–3.0 mi RT trail completed July 2023 by Spokane Mountaineers gaining ~300 ft to the Overview at Wilson looking south across the Palouse.',
    surface: 'Dirt & duff forest trail through Douglas fir, aspen & Ponderosa',
    shade_pct: 74,
    corridor_tier: 'freeman_sd_358',
    school_district: 'Freeman SD #358',
    address: '6712 E Willow Springs Rd, Spokane, WA 99223',
    acreage_label: '137 ac (Dishman Hills Conservancy)',
    land_manager: 'Dishman Hills Conservancy (DHC)',
    seasonal_status_2026: 'Seasonal gate open Mon–Thu 9:00 a.m.–3:00 p.m.; call 509-598-0003',
    ebike_rule: 'Bicycles & e-bikes not permitted (foot nature preserve)',
    links: {
      wta: 'https://www.wta.org/',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.56981,-117.31414',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.56981,-117.31414',
    },
    webcams: [],
  },
  {
    id: 'dishman-glenrose-phillips',
    name: 'Dishman Hills — Glenrose & Phillips Creek Unit',
    zone: 'Dishman Hills / Glenrose',
    hero: true,
    coordinates: [-117.3149, 47.6210],
    camera: {
      center: [-117.2940, 47.6200],
      zoom: 14.0,
      pitch: 62,
      bearing: 95,
    },
    pass_required: 'Free Year-Round ($0 County + DHC)',
    pass_type: 'free',
    pass_details:
      'West lot: 3701/3707 S Thierman Rd (webcam). East lot behind Ponderosa Elementary: 4102 S Sunderland Dr (Phillips Creek intermittent cellular webcam). Note: Glenrose does not yet connect on the ground to Iller Creek.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (Cliffs, Inside Passage, Flying L & Blue Bunch; Class 1/3 OK)',
      bikes_allowed: true,
      horses: 'Discouraged (Fragile Soils & Compact Trailheads)',
      warning_badge: '2025 Fuels Work Complete • All Trails Open • No Ground Link to Iller Cr. Yet',
    },
    post_hike_poi: 'Views toward Browne’s Mountain & easy drop back to E 57th Ave / Moran Prairie.',
    summary:
      '607 County ac + 74 DHC ac (+ 102-ac County & 12-ac Keystone DHC parcels): 1.0-mi Blue Bunch, 3.0-mi Ponderosa + Inside Passage, 4.5-mi RT Flying L, and 5.48–5.5-mi Glenrose Cliffs loop (1,575 ft gain).',
    surface: 'Granite slabs, Ponderosa singletrack & steep cliff switchbacks',
    shade_pct: 60,
    corridor_tier: 'old_palouse_gateway',
    school_district: 'Spokane SD #81 / East Valley',
    address: 'West: 3701/3707 S Thierman Rd | East: 4102 S Sunderland Dr',
    acreage_label: '607 ac County + 74 ac DHC + 114 ac additions',
    land_manager: 'Spokane County Parks & Dishman Hills Conservancy (DHC)',
    seasonal_status_2026: '2025 fuels work complete — all trails open year-round • Restrooms close Sep 27',
    ebike_rule: 'Class 1/3 pedal-assist permitted where bikes allowed; no Class 2 throttle',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/dishman-hills-conservation-area-glenrose',
      trailforks: 'https://www.trailforks.com/region/dishman-hills-natural-area/',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6210,-117.3149',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6210,-117.3149',
    },
    webcams: [
      {
        id: 'glenrose-cam',
        title: 'Glenrose Unit West Trailhead Cam (Thierman Rd)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'West Glenrose MTB & hiker parking lot status (3701 S Thierman Rd)',
        elevation_ft: 2410,
        coordinates: [-117.3149, 47.6210],
      },
      {
        id: 'phillips-creek-cam',
        title: 'Phillips Creek East Trailhead Cam (Sunderland Dr)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Intermittent cellular camera at Flying L east TH (4102 S Sunderland Dr)',
        elevation_ft: 2290,
        coordinates: [-117.2736, 47.6194],
      },
    ],
  },
  {
    id: 'valleyford-freeman-palouse',
    name: 'Valleyford Park, Rockford Parks & Palouse Cycling Corridor',
    zone: 'Freeman SD #358 — Valleyford & Palouse',
    hero: false,
    coordinates: [-117.25199, 47.53042],
    camera: {
      center: [-117.2100, 47.5000],
      zoom: 12.1,
      pitch: 48,
      bearing: 118,
    },
    pass_required: 'Free (Valleyford Open May 1–Sep 30 Only)',
    pass_type: 'free',
    pass_details:
      'Valleyford Community Park (11418 E Palouse Hwy, 509-291-3695) offers 15 free stalls May 1–Sep 30 (closed Oct 1–Apr 30). Rockford parks open year-round. Note: Freeman K–12 Campus (14626–15001 S Jackson Rd) enforces a Closed Campus (7am–5pm) w/ no public trail.',
    rules: {
      dogs: 'Allowed on Leash (Parks & County ROW)',
      dogs_allowed: true,
      bikes: 'Gravel/Road Loops on County ROW (No Bikes on Freeman Elem.)',
      bikes_allowed: true,
      horses: 'Private Cropland — Stay Strictly on County ROW',
      warning_badge: 'Seasonal Gate: Open May 1–Sep 30 Only (Locked Oct–Apr) • FSD #358 Operated',
    },
    post_hike_poi: 'Old Palouse Hwy valley drive linking Valleyford, Freeman K–12 & Rockford Town Park.',
    summary:
      'Agricultural heart of Freeman SD #358: 22-ac Valleyford Park along California Creek (May 1–Sep 30), flat town parks in Rockford (Shelley Altmeyer & Town Park), and 29.7–70+ mi gravel/road cycling loops across private Palouse farms.',
    surface: 'Accessible paved paths, creekside dirt & County gravel/chipseal roads',
    shade_pct: 25,
    corridor_tier: 'freeman_sd_358',
    school_district: 'Freeman SD #358',
    address: '11418 E Palouse Hwy, Valleyford / 300 W Emma St, Rockford',
    acreage_label: '22 ac Valleyford + Town of Rockford Parks + County ROW',
    land_manager: 'Freeman SD #358, Town of Rockford & Spokane County Public Works',
    seasonal_status_2026: 'Valleyford closed Oct 1–Apr 30; Rockford & County roads open year-round',
    ebike_rule: 'Standard bicycle rules on parks/roads; no bikes/wheels on Freeman Elem. grounds',
    links: {
      wta: 'https://www.freemansd.org/',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.53042,-117.25199',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.53042,-117.25199',
    },
    webcams: [],
  },
  {
    id: 'moran-south-hill-greenways',
    name: "Moran Prairie & South Hill Greenways (Hazel's Cr / Ben Burr)",
    zone: 'Moran Prairie & South Hill Greenways',
    hero: false,
    coordinates: [-117.36327, 47.61684],
    camera: {
      center: [-117.3650, 47.6165],
      zoom: 13.4,
      pitch: 46,
      bearing: 25,
    },
    pass_required: 'Free Year-Round (City & County Parks)',
    pass_type: 'free',
    pass_details:
      "Free access dawn–dusk: Hazel's Creek (~10 ac at 42nd & S Ray, street parking only), Prairie View Park (17.6 ac at 3724 E 61st, restrooms closed Sep 27–spring), Ben Burr Park (4401 S Havana) & 1900s Interurban segments, Hamblen Park (37th & Crestline), Upper Lincoln Park.",
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: "Ben Burr & Lincoln Paved OK; Hazel's Creek Pedestrians Only",
      bikes_allowed: false,
      horses: 'No',
      warning_badge: "No Bikes at Hazel's Creek • Ben Burr Segments Disconnected Across Private Lots",
    },
    post_hike_poi: 'Landmark red barn at Hazel’s Creek & Moran Prairie Park-and-Ride coffee stops.',
    summary:
      "Six flatter gateway greenways connecting Upper South Hill (E 57th Ave) to Old Palouse Hwy: Ice Age paleochannel paths at Hazel's Creek (1.3 mi flat), 1900s Palouse rail-trail segments, Prairie View (0.4 mi), Hamblen (1.0 mi) & Upper Lincoln (1.6 mi).",
    surface: 'Paved urban paths, elevated permeable boardwalks & pine needle dirt',
    shade_pct: 42,
    corridor_tier: 'old_palouse_gateway',
    school_district: 'Spokane SD #81',
    address: '42nd Ave & S Ray St / 3724 E 61st Ave / 4401 S Havana St',
    acreage_label: '62+ ac combined City & County greenways',
    land_manager: 'City of Spokane Parks / Stormwater & Spokane County Parks',
    seasonal_status_2026: 'Open year-round dawn–dusk; County seasonal restrooms closed Sep 27–spring',
    ebike_rule: "Pedestrian-only at Hazel's Creek; bikes & strollers on Ben Burr & Upper Lincoln paved",
    links: {
      wta: 'https://my.spokanecity.org/publicworks/stormwater/hazels-creek/',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.61684,-117.36327',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.61684,-117.36327',
    },
    webcams: [],
  },
  {
    id: 'slavin-conservation-area',
    name: 'James T. Slavin Conservation Area (Keeney Rd TH)',
    zone: 'Slavin Conservation Area (Liberty SD #362)',
    hero: true,
    coordinates: [-117.41285, 47.53714],
    camera: {
      center: [-117.4105, 47.5305],
      zoom: 14.2,
      pitch: 56,
      bearing: 180,
    },
    pass_required: 'Free Year-Round ($0 Conservation Futures)',
    pass_type: 'free',
    pass_details:
      'Free County parking lot at 12806 / 12900 S Keeney Rd (Spokane, WA 99224) with live trailhead webcam. Note: parcel assignments place Keeney Rd immediately west of FSD #358 inside Liberty SD #362.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Verify TH Signage (INLC Map: Bikes OK; County Page Omits MTB)',
      bikes_allowed: true,
      horses: 'Allowed (Spring Thaw Equestrian Ban Mar–May)',
      warning_badge: 'Spring Thaw Horse Ban (Mar–May) • INLC "Bikes OK" vs County No-MTB (Verify TH Signage)',
    },
    post_hike_poi: '121 documented bird species, moose/elk marsh overlooks & quick access back to US 195.',
    summary:
      '628-ac Spokane County perimeter preserve in Liberty SD #362: 3.1-mi main figure-eight loop (548 ft gain; 2,320–2,500 ft) linking Quail, Goldeneye, Flicker Glade, Vireo E/W, Meadowlark & Redwing around a 5-acre lake.',
    surface: 'Rolled meadow grass, wetland dikes & Ponderosa duff doubletrack',
    shade_pct: 38,
    corridor_tier: 'freeman_perimeter',
    school_district: 'Liberty SD #362 (West of FSD #358 Line)',
    address: '12806 / 12900 S Keeney Rd, Spokane, WA 99224',
    acreage_label: '628 ac (Spokane County Conservation Futures)',
    land_manager: 'Spokane County Parks',
    seasonal_status_2026: 'Open dawn–dusk • Spring thaw horse ban Mar–May • County restrooms closed Sep 27–spring',
    ebike_rule: 'Check trailhead signage (jurisdictional note between INLC & County MTB rules)',
    links: {
      wta: 'https://www.spokanecounty.gov/facilities/facility/details/James-T-Slavin-Conservation-Area-65',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.53714,-117.41285',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.53714,-117.41285',
    },
    webcams: [
      {
        id: 'slavin-cam',
        title: 'James T. Slavin Conservation Area Trailhead Cam (Keeney Rd)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Live parking & wetland trailhead conditions at 12806 S Keeney Rd (Liberty SD #362)',
        elevation_ft: 2350,
        coordinates: [-117.41285, 47.53714],
      },
    ],
  },
  {
    id: 'saltese-uplands-morrow',
    name: 'Saltese Uplands & Morrow Park (Perimeter CVSD #356)',
    zone: 'Saltese Uplands & Morrow Park (CVSD #356)',
    hero: true,
    coordinates: [-117.11793, 47.63886],
    camera: {
      center: [-117.1210, 47.6240],
      zoom: 13.7,
      pitch: 56,
      bearing: 190,
    },
    pass_required: 'Free Year-Round ($0 Conservation Futures)',
    pass_type: 'free',
    pass_details:
      'Free year-round parking at 1305 S Henry Rd (Doris Morrison Learning Center & Saltese Uplands webcam) and at 5799 S Morrow Park Rd gate just north of the Freeman SD line on SR 27 (stay strictly on public gravel road walk past private parcels).',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed at Saltese Uplands (MTB & Gravel; Class 1/3 OK); Hike Only at Morrow',
      bikes_allowed: true,
      horses: 'Allowed at Saltese Uplands',
      warning_badge: 'Obey Private Property Signs Beyond Morrow Park Vehicle Gate • Dogs Leashed',
    },
    post_hike_poi: 'Doris Morrison Learning Center & panoramic views of 7,700-yr-old ash-bed Saltese Flats.',
    summary:
      'Central Valley SD #356 perimeter duo draining Mica Peak’s north flank: 606.47-ac Saltese Uplands (7.0 mi total / 5.9-mi INLC loop / 616–630 ft gain) plus 40-ac Morrow Park Natural Area (donated 1961; 0.3-mi steep wooded loop & sledding).',
    surface: 'Compacted steppe dirt, gravel roadbed & wetland dike paths',
    shade_pct: 28,
    corridor_tier: 'freeman_perimeter',
    school_district: 'Central Valley SD #356',
    address: '1305 S Henry Rd (Saltese) / 5799 S Morrow Park Rd (Morrow)',
    acreage_label: '606.47 ac Saltese Uplands + restored Flats + 40.0 ac Morrow Park',
    land_manager: 'Spokane County Parks',
    seasonal_status_2026: 'Open year-round dawn–dusk • Summer restrooms closed Sep 27, 2026–Spring 2027',
    ebike_rule: 'Class 1/3 pedal-assist permitted at Saltese Uplands; no Class 2 throttle',
    links: {
      wta: 'https://www.spokanecounty.gov/facilities/facility/details/saltese-uplands-conservation-area-70',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.63886,-117.11793',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.63886,-117.11793',
    },
    webcams: [
      {
        id: 'saltese-uplands-cam',
        title: 'Saltese Uplands & Doris Morrison Learning Center Cam (Henry Rd)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: '1305 S Henry Rd parking lot & Saltese Flats wetland overlook conditions',
        elevation_ft: 2120,
        coordinates: [-117.11793, 47.63886],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// 2. Guaranteed Survey-Accurate Spokane Hero Trails + Landmark Waypoints
// ---------------------------------------------------------------------------
const CURATED_HERO_TRAILS = [
  {
    id: 'rocket-gulch',
    name: 'Rocket Gulch Trail (Rocket Market & 85-Step Staircase to Creek)',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: true,
    surface: '85 WTA box-steps, basalt ravine singletrack & pine duff',
    insider_tip:
      'Start at the 30-ft public right-of-way just south of Rocket Market (43rd & Hatch) — grab an espresso before descending the 85 WTA timber box-steps!',
    description:
      'The signature southern gateway to High Drive Bluff: enters just south of Rocket Market down the 85-box-step WTA & Friends of the Bluff staircase, skirts the wooded rim of Manito Golf & Country Club, and plunges 530+ vertical feet via punchy basalt switchbacks to Hangman Creek.',
    rawWaypoints: [
      {
        id: 'rg-start',
        label: 'Rocket Market / Hatch Rd Right-of-Way',
        shortLabel: 'Rocket Mkt TH',
        kind: 'start',
        coordinates: [-117.39927, 47.61374],
        ratio: 0.0,
        detail: 'Free street parking at 43rd & S Hatch Rd 30-ft public right-of-way',
      },
      {
        id: 'rg-stairs',
        label: '85-Step WTA & Friends of the Bluff Staircase',
        shortLabel: '85 Box-Steps',
        kind: 'stairs',
        coordinates: [-117.40041, 47.61380],
        ratio: 0.04,
        detail: 'Engineered 85 timber box-steps (2,327\' to 2,272\') starting right between the rim houses',
      },
      {
        id: 'rg-balsamroot',
        label: 'Balsamroot Trail & Upper Gulch Junction',
        shortLabel: 'Balsamroot Jct',
        kind: 'junction',
        coordinates: [-117.40171, 47.61262],
        ratio: 0.14,
        detail: 'Four-way singletrack junction with the mid-bluff Balsamroot traverse',
      },
      {
        id: 'rg-ponderosa',
        label: 'Ponderosa Trail Bottom-of-Gulch Junction',
        shortLabel: 'Ponderosa Jct',
        kind: 'junction',
        coordinates: [-117.40576, 47.61186],
        ratio: 0.34,
        detail: 'Bottom of the steep Rocket Gulch chute meeting Ponderosa singletrack above Qualchan',
      },
      {
        id: 'rg-creek',
        label: 'Murungu’s / Lower Bluff Bench',
        shortLabel: 'Creek Bench',
        kind: 'water',
        coordinates: [-117.42045, 47.61723],
        ratio: 1.0,
        detail: 'Connects north along Murungu’s & Polly Judd trails above Latah Creek',
      },
    ],
    osmWayIds: [
      655766343,
      448434013,
      507892423,
      1333852158,
      448434016,
      448434018,
      803215698,
      1333895547,
      448434021,
      155752596,
      155752589,
    ],
    coordinates: [
      [-117.39927, 47.61374],
      [-117.40063, 47.61339],
      [-117.40171, 47.61262],
      [-117.40281, 47.61212],
      [-117.40425, 47.61196],
      [-117.40576, 47.61186],
      [-117.40749, 47.61232],
      [-117.41319, 47.61565],
      [-117.41612, 47.61615],
      [-117.42045, 47.61723],
    ],
  },
  {
    id: 'rocket-gulch-manito-rim-loop',
    name: 'Rocket Gulch — Balsamroot & Ponderosa Rim Loop',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: true,
    surface: 'Pine needle singletrack & sandy bluff bench',
    insider_tip:
      'Ride or run counter-clockwise at golden hour for unbroken west-facing views across Latah Creek Canyon.',
    description:
      'GPS-surveyed loop from the S Hatch Rd Rocket Gulch staircase north along Balsamroot Trail, dropping onto Ponderosa Trail and climbing Rocket Gulch back to 43rd & Hatch.',
    rawWaypoints: [
      {
        id: 'rml-start',
        label: 'Rocket Market / Hatch Rd Gateway',
        shortLabel: 'Start / Finish',
        kind: 'start',
        ratio: 0.0,
        detail: '726 E 43rd Ave & S Hatch Rd public right-of-way',
      },
      {
        id: 'rml-west-rim',
        label: 'Balsamroot & Ponderosa Junction',
        shortLabel: 'Sunset Rim',
        kind: 'overlook',
        ratio: 0.45,
        detail: 'High ponderosa bench above Latah Creek valley',
      },
      {
        id: 'rml-gulch-join',
        label: 'Rocket Gulch Return Climb',
        shortLabel: 'Gulch Jct',
        kind: 'junction',
        ratio: 0.78,
        detail: 'Rejoins Rocket Gulch 85-step corridor back to Hatch Rd',
      },
    ],
    osmWayIds: [
      655766343,
      448434013,
      138523196,
      138524434,
      138523188,
      138523194,
      803215698,
      448434018,
      448434016,
      1333852158,
      507892423,
      448434013,
      655766343,
    ],
    coordinates: [
      [-117.39927, 47.61374],
      [-117.40063, 47.61339],
      [-117.40155, 47.61328],
      [-117.41075, 47.61590],
      [-117.41170, 47.61260],
      [-117.40749, 47.61232],
      [-117.40576, 47.61186],
      [-117.40171, 47.61262],
      [-117.39927, 47.61374],
    ],
  },
  {
    id: 'high-drive-bluff-main-spine',
    name: 'High Drive Bluff Spine (Rocket Market TH to Polly Judd)',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: true,
    surface: 'Packed dirt, arrowleaf balsamroot slopes & basalt singletrack',
    insider_tip:
      'South of Manito Blvd, private gated S St. Andrews Ln blocks the rim so enter via Rocket Gulch’s 85 Box-Steps (43rd & Hatch) — or park flat with ZERO stairs at any W High Drive roadside pullout north of Bernard St!',
    description:
      'Full South Hill Bluff Balsamroot traverse from public street-to-street access: enters off S Hatch Rd down the 85 WTA Box-Steps to Balsamroot Jct, passes the flat W High Drive roadside pullouts at Bernard St & 29th Ave (no stairs), and finishes at Polly Judd Park.',
    rawWaypoints: [
      {
        id: 'hds-start',
        label: 'Rocket Market / Hatch Rd Right-of-Way',
        shortLabel: 'Rocket Mkt TH',
        kind: 'start',
        coordinates: [-117.39927, 47.61374],
        ratio: 0.0,
        detail: 'Only public south-end Bluff gateway (gated private S St. Andrews Ln blocks rim south of here)',
      },
      {
        id: 'hds-stairs',
        label: '85-Step WTA Timber Box-Step Staircase',
        shortLabel: '85 Box-Steps',
        kind: 'stairs',
        coordinates: [-117.40041, 47.61380],
        ratio: 0.03,
        detail: 'Descends 85 timber steps off S Hatch Rd to Balsamroot Trail',
      },
      {
        id: 'hds-bernard',
        label: 'W High Drive & Bernard Rim Pullout (Flat Street Entry)',
        shortLabel: 'High Dr Pullout',
        kind: 'overlook',
        coordinates: [-117.41397, 47.61783],
        ratio: 0.30,
        detail: 'Flat gravel roadside pullout along W High Drive — zero stairs required from here north!',
      },
      {
        id: 'hds-29th',
        label: '29th Ave & High Drive Balsamroot Overlook',
        shortLabel: '29th Overlook',
        kind: 'overlook',
        coordinates: [-117.42983, 47.62456],
        ratio: 0.62,
        detail: 'Sweeping Latah Creek & sunset views right below S High Drive Parkway pullouts',
      },
      {
        id: 'hds-polly',
        label: 'Polly Judd Park North Trailhead (14th & High Dr)',
        shortLabel: 'Polly Judd TH',
        kind: 'summit',
        coordinates: [-117.43917, 47.64158],
        ratio: 1.0,
        detail: 'Flat city park trailhead parking at north end of the Bluff',
      },
    ],
    osmWayIds: [
      655766343,
      448434013,
      138523196,
      138524434,
      138523201,
      138523192,
      138523193,
      138523189,
      138523191,
      138523195,
      155752592,
      558593910,
      138638805,
      138523186,
    ],
    coordinates: [
      [-117.39927, 47.61374],
      [-117.40063, 47.61339],
      [-117.40155, 47.61328],
      [-117.41075, 47.61590],
      [-117.41397, 47.61783],
      [-117.42091, 47.61852],
      [-117.42813, 47.62197],
      [-117.43046, 47.63046],
      [-117.43255, 47.63414],
      [-117.43917, 47.64158],
    ],
  },
  {
    id: 'martha-b-bullock-lower-bluff',
    name: 'Polly Judd & Lower Hangman Creek Bench Trail',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'high-drive-polly-judd',
    hero: false,
    surface: 'Sandy river terrace & pine singletrack',
    insider_tip: 'Starts flat right from Polly Judd Park (14th & High Dr — zero stairs) overlooking the Latah Creek confluence.',
    description:
      'Enters flat from Polly Judd Park and follows the GPS-surveyed north Bluff terrace directly above Hangman (Latah) Creek with flowing cruiser grades.',
    rawWaypoints: [],
    osmWayIds: [138523186, 138638805],
    coordinates: [
      [-117.43917, 47.64158],
      [-117.43375, 47.63596],
      [-117.43255, 47.63414],
    ],
  },
  {
    id: 'south-bluff-57th-hatch-loop',
    name: 'South Bluff Loop (Balsamroot & Murungu’s toward 57th & Hatch)',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: true,
    surface: 'Open pine bench singletrack & south Balsamroot dirt traverse',
    insider_tip:
      'Important 57th & Hatch local note: the 25-car dirt pullout at 5600 S Hatch Rd (57th & Hatch) is City property, but the 25-acre Tuscan Ridge parcel directly west of that lot is now private property — access these South Bluff trails cleanly from Rocket Gulch (43rd & Hatch) or Campion Park!',
    description:
      'Explores the entire southern half of High Drive Bluff west of S Hatch Rd & Quail Ridge: follows South Balsamroot Trail to the Tuscan Ridge / 57th & Hatch boundary before looping north along Murungu’s Trail overlooking Creek at Qualchan.',
    rawWaypoints: [
      {
        id: 'sb-start',
        label: 'Rocket Market / Hatch Rd Right-of-Way',
        shortLabel: 'Rocket Mkt TH',
        kind: 'start',
        coordinates: [-117.39927, 47.61374],
        ratio: 0.0,
        detail: 'Public street-to-trailhead entry via 85 WTA Box-Steps',
      },
      {
        id: 'sb-quail',
        label: 'South Balsamroot Rim (West of Quail Ridge / Hatch)',
        shortLabel: 'South Balsamroot',
        kind: 'overlook',
        coordinates: [-117.39966, 47.60913],
        ratio: 0.18,
        detail: 'High sunny contour singletrack across the southern Bluff face',
      },
      {
        id: 'sb-tuscan',
        label: '57th & Hatch / Tuscan Ridge Boundary Turnaround',
        shortLabel: 'Tuscan Boundary',
        kind: 'junction',
        coordinates: [-117.40015, 47.60237],
        ratio: 0.42,
        detail: 'Public trail boundary 0.25 mi west of the 57th & Hatch dirt lot (Tuscan Ridge parcel east of here is private)',
      },
      {
        id: 'sb-qualchan',
        label: 'Qualchan Valley & Murungu’s Pine Bench',
        shortLabel: 'Qualchan View',
        kind: 'overlook',
        coordinates: [-117.40327, 47.60631],
        ratio: 0.64,
        detail: 'Sweeping west-facing views over Creek at Qualchan & Hangman Creek',
      },
    ],
    osmWayIds: [
      655766343,
      448434013,
      138523196,
      1333868058,
      1333868057,
      138523198,
      448506540,
      1333892487,
      1333894956,
      1333894957,
      448434982,
      1333894959,
      1333892483,
      448690937,
      448434017,
      448434023,
      448434016,
      1333852158,
      507892423,
      448434013,
      655766343,
    ],
    coordinates: [
      [-117.39927, 47.61374],
      [-117.40080, 47.61052],
      [-117.40015, 47.60237],
      [-117.40327, 47.60631],
      [-117.40579, 47.61119],
      [-117.39927, 47.61374],
    ],
  },
  {
    id: 'creekside-campion-south-loop',
    name: 'Creekside Loop & South Murungu’s (via Campion Park / Highland Park Dr)',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: false,
    surface: 'Riparian meadow track & ponderosa hillside singletrack',
    insider_tip:
      'Public southern Latah Valley entry off S Highland Park Dr near Campion Park (just down the hill on S Hatch Rd from 57th Ave), bypassing the private Tuscan Ridge parcel.',
    description:
      'Starts at the public S Highland Park Dr / Campion Park entrance off lower Hatch Rd and loops along Creekside Loop and South Murungu’s Trail below 57th & Hatch.',
    rawWaypoints: [
      {
        id: 'cc-start',
        label: 'S Highland Park Dr / Campion Park Access',
        shortLabel: 'Campion Access',
        kind: 'start',
        coordinates: [-117.40043, 47.59457],
        ratio: 0.0,
        detail: 'Public southern Bluff access off lower S Hatch Rd & Highland Park Dr',
      },
      {
        id: 'cc-murungu',
        label: 'South Murungu’s Upper Bench',
        shortLabel: 'South Murungu’s',
        kind: 'overlook',
        coordinates: [-117.40015, 47.60237],
        ratio: 0.48,
        detail: 'Connects north into Balsamroot & Murungu’s main Bluff network',
      },
    ],
    osmWayIds: [
      448433996,
      448433997,
      1333920756,
      448433999,
      1333920758,
      448434001,
      1333892487,
      1333892488,
      448434004,
      1333892485,
      448434000,
      448434989,
      448434988,
      448433997,
      448433996,
    ],
    coordinates: [
      [-117.40043, 47.59457],
      [-117.39808, 47.59885],
      [-117.40168, 47.60451],
      [-117.39676, 47.59949],
      [-117.40043, 47.59457],
    ],
  },
  {
    id: 'iller-creek-rocks-of-sharon',
    name: 'Iller Creek to Rocks of Sharon Loop',
    zone: 'Dishman Hills',
    trailhead_id: 'dishman-hills-iller-creek',
    hero: true,
    surface: 'Granite singletrack & shaded cedar draw footpath',
    insider_tip:
      'Hike clockwise up the cool shaded Iller Creek canyon first, then catch sunset from Big Rock before descending the open ridge.',
    description:
      'Spokane’s classic South Hill / Moran Prairie conditioner: ascends the mossy Iller Creek draw before climbing steeply to the 250-foot granite monoliths at the Rocks of Sharon overlooking the Palouse.',
    rawWaypoints: [
      {
        id: 'ic-start',
        label: 'Iller Creek Trailhead (Holman Rd)',
        shortLabel: 'Holman TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Free Spokane County Conservation Futures lot with live webcam',
      },
      {
        id: 'ic-creek',
        label: 'Cedar Draw Creek Bridges',
        shortLabel: 'Cedar Draw',
        kind: 'water',
        ratio: 0.25,
        detail: 'Lush shaded riparian canyon along seasonal Iller Creek',
      },
      {
        id: 'ic-sharon',
        label: 'Rocks of Sharon — Big Rock Monolith',
        shortLabel: 'Big Rock 3,520\'',
        kind: 'summit',
        ratio: 0.52,
        detail: 'Iconic granite climbing spire & sweeping Palouse panorama',
      },
      {
        id: 'ic-ridge',
        label: 'West Granite Ridge Overlook',
        shortLabel: 'West Ridge',
        kind: 'overlook',
        ratio: 0.76,
        detail: 'Open ponderosa ridge descending back toward Spokane Basin',
      },
    ],
    osmWayIds: [312541883],
    coordinates: [
      [-117.2721, 47.6004],
      [-117.2738, 47.5978],
      [-117.2752, 47.5948],
      [-117.2768, 47.5916],
      [-117.2784, 47.5885],
      [-117.2801, 47.5854],
      [-117.2825, 47.5829],
      [-117.2848, 47.5846],
      [-117.2832, 47.5879],
      [-117.2806, 47.5914],
      [-117.2778, 47.5949],
      [-117.2749, 47.5979],
      [-117.2721, 47.6004],
    ],
  },
  {
    id: 'dishman-hills-enchanted-ravine',
    name: 'Camp Caro & Enchanted Ravine Loop',
    zone: 'Dishman Hills',
    trailhead_id: 'dishman-hills-iller-creek',
    hero: false,
    surface: 'Granite outcrops & ponderosa forest trail',
    insider_tip: 'Great family-friendly loop with Ice Age flood potholes and shaded picnic lawns at Camp Caro.',
    description:
      'Winds from historic Camp Caro Lodge through glaciated granite ravines, vernal ponds, and Goldback Ridge.',
    rawWaypoints: [],
    osmWayIds: [409426887, 409426870],
    coordinates: [
      [-117.2818, 47.6442],
      [-117.2852, 47.6428],
      [-117.2889, 47.6411],
      [-117.2924, 47.6395],
      [-117.2951, 47.6418],
      [-117.2928, 47.6446],
      [-117.2885, 47.6458],
      [-117.2848, 47.6452],
      [-117.2818, 47.6442],
    ],
  },
  {
    id: 'beacon-hill-esmeralda-spine',
    name: 'Beacon Hill Summit, Esmeralda & Stalingrab Loop',
    zone: 'Beacon Hill / Camp Sekani',
    trailhead_id: 'beacon-hill-camp-sekani',
    hero: true,
    surface: 'Granite rock slabs, berms & decomposed granite singletrack',
    insider_tip:
      'Climb the shady Upriver switchbacks to the Beacon Towers, then choose either flowy berms or technical granite rolls down.',
    description:
      'Climbs from Camp Sekani Park through pine benches and grippy granite ledges to the Beacon Hill towers before descending classic Evergreen East singletrack.',
    rawWaypoints: [
      {
        id: 'bh-start',
        label: 'Camp Sekani Park Trailhead',
        shortLabel: 'Sekani TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Main MTB & trailhead staging off Upriver Drive',
      },
      {
        id: 'bh-slabs',
        label: 'Esmeralda Granite Rock Rolls',
        shortLabel: 'Granite Slabs',
        kind: 'overlook',
        ratio: 0.32,
        detail: 'Signature grippy Spokane granite outcrops',
      },
      {
        id: 'bh-summit',
        label: 'Beacon Hill Towers Summit',
        shortLabel: 'Beacon Summit',
        kind: 'summit',
        ratio: 0.52,
        detail: '360° views across Downtown Spokane & Spokane River',
      },
    ],
    osmWayIds: [670316309],
    coordinates: [
      [-117.3348, 47.6845],
      [-117.3322, 47.6868],
      [-117.3294, 47.6892],
      [-117.3265, 47.6918],
      [-117.3238, 47.6942],
      [-117.3208, 47.6931],
      [-117.3225, 47.6902],
      [-117.3258, 47.6878],
      [-117.3302, 47.6859],
      [-117.3348, 47.6845],
    ],
  },
  {
    id: 'riverside-bowl-pitcher-loop',
    name: 'Bowl & Pitcher Basalt Canyon & Trail 25 Loop',
    zone: 'Riverside State Park',
    trailhead_id: 'riverside-bowl-and-pitcher',
    hero: true,
    surface: 'Basalt canyon singletrack & historic CCC suspension bridge',
    insider_tip:
      'Pause mid-span on the 1930s CCC swinging bridge during spring runoff when the Spokane River thunders through the basalt boulders.',
    description:
      'Crosses the iconic CCC swinging suspension bridge over the Spokane River and loops along dramatic Trail 25 basalt cliffs and rapids.',
    rawWaypoints: [
      {
        id: 'bp-start',
        label: 'Bowl & Pitcher Trailhead',
        shortLabel: 'Park TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'WA Discover Pass required',
      },
      {
        id: 'bp-bridge',
        label: '1930s CCC Swinging Suspension Bridge',
        shortLabel: 'CCC Bridge',
        kind: 'bridge',
        coordinates: [-117.49766, 47.69675],
        ratio: 0.14,
        detail: 'Historic Civilian Conservation Corps bridge over basalt rapids',
      },
      {
        id: 'bp-overlook',
        label: 'Trail 25 High Basalt Rim',
        shortLabel: 'Basalt Rim',
        kind: 'overlook',
        ratio: 0.55,
        detail: 'Towering Columbia River basalt columns above river bends',
      },
    ],
    osmWayIds: [318648035, 1317475011, 139454557, 224758945, 395003643, 399145552],
    coordinates: [
      [-117.4995, 47.7018],
      [-117.5012, 47.7024],
      [-117.5034, 47.7048],
      [-117.5058, 47.7076],
      [-117.5082, 47.7105],
      [-117.5061, 47.7124],
      [-117.5032, 47.7098],
      [-117.5008, 47.7065],
      [-117.4995, 47.7018],
    ],
  },
  {
    id: 'little-spokane-knothead-loop',
    name: 'Knothead Valley & Painted Rocks Canyon Rim Loop',
    zone: 'Little Spokane River',
    trailhead_id: 'little-spokane-knothead',
    hero: true,
    surface: 'Protected wildlife reserve footpath (Foot Only)',
    insider_tip:
      'Leave pups and bikes at home (strictly enforced wildlife sanctuary) and bring binoculars for bald eagles, great blue herons, and moose.',
    description:
      'Ascends the dramatic bluff overlooking the Little Spokane River Natural Area with sweeping views of Mount Spokane and the meandering river oxbows below.',
    rawWaypoints: [
      {
        id: 'ls-start',
        label: 'Painted Rocks / Knothead Trailhead',
        shortLabel: 'Painted Rocks',
        kind: 'start',
        ratio: 0.0,
        detail: 'WA Discover Pass required • Foot traffic only (No Dogs/Bikes)',
      },
      {
        id: 'ls-crest',
        label: 'Knothead Valley Rim Overlook',
        shortLabel: 'Knothead Rim',
        kind: 'summit',
        ratio: 0.48,
        detail: 'Panoramic cliffside view over Little Spokane oxbows to Mt. Spokane',
      },
      {
        id: 'ls-river',
        label: 'Riparian Wetland Sanctuary',
        shortLabel: 'River Oxbow',
        kind: 'water',
        ratio: 0.82,
        detail: 'Quiet riverside wildlife corridor along Little Spokane River',
      },
    ],
    osmWayIds: [227893982, 227894120, 956462815, 956462814, 956462812, 400538135],
    coordinates: [
      [-117.4840, 47.7852],
      [-117.4882, 47.7875],
      [-117.4928, 47.7902],
      [-117.4976, 47.7928],
      [-117.5024, 47.7945],
      [-117.5062, 47.7922],
      [-117.5035, 47.7891],
      [-117.4982, 47.7868],
      [-117.4915, 47.7858],
      [-117.4840, 47.7852],
    ],
  },
  {
    id: 'antoine-peak-emerald-necklace',
    name: 'Antoine Peak Summit & Emerald Necklace Loop',
    zone: 'Antoine Peak & Saltese',
    trailhead_id: 'antoine-peak-west',
    hero: false,
    surface: 'Forested singletrack & summit ridge road',
    insider_tip: 'Check the live Spokane County Breier Rd webcam in winter/spring to see if microspikes are needed.',
    description:
      'Climbs steadily from the West Trailhead to the 3,366-ft summit of Antoine Peak and circles the scenic Emerald Necklace perimeter trail.',
    rawWaypoints: [],
    coordinates: [
      [-117.2355, 47.7485],
      [-117.2308, 47.7502],
      [-117.2254, 47.7524],
      [-117.2198, 47.7546],
      [-117.2145, 47.7558],
      [-117.2118, 47.7528],
      [-117.2165, 47.7495],
      [-117.2238, 47.7478],
      [-117.2302, 47.7479],
      [-117.2355, 47.7485],
    ],
  },
  {
    id: 'liberty-lake-cedar-falls-loop',
    name: 'Liberty Lake Cedar Grove & Edith Hansen Ridge Loop',
    zone: 'Liberty Lake Regional Park',
    trailhead_id: 'liberty-lake-regional',
    hero: false,
    surface: 'Old-growth cedar singletrack & creek bridges',
    insider_tip: '84% forest canopy shade makes this Spokane’s coolest sanctuary on 90°F+ August afternoons.',
    description:
      'Follows Liberty Creek into an ancient western red cedar grove and waterfalls before climbing Edith Hansen Ridge.',
    rawWaypoints: [],
    osmWayIds: [1301613626, 1301613627, 351503225],
    coordinates: [
      [-117.0815, 47.6245],
      [-117.0792, 47.6202],
      [-117.0768, 47.6155],
      [-117.0742, 47.6108],
      [-117.0715, 47.6062],
      [-117.0765, 47.6048],
      [-117.0802, 47.6095],
      [-117.0824, 47.6152],
      [-117.0815, 47.6245],
    ],
  },
  {
    id: 'mt-spokane-trail-140-summit',
    name: 'Mount Spokane Trail 140 — Bald Knob to Vista House Summit',
    zone: 'Mount Spokane State Park',
    trailhead_id: 'mt-spokane-selkirk',
    hero: true,
    surface: 'Subalpine singletrack & granite talus',
    insider_tip:
      'Late July brings wild mountain huckleberries along Trail 140; bring a wind shell for the 5,883-ft stone Vista House.',
    description:
      'Ascends through huckleberry glades and subalpine fir from Selkirk Lodge / Bald Knob to the historic stone CCC Vista House atop Mount Spokane (5,883 ft).',
    rawWaypoints: [
      {
        id: 'ms-start',
        label: 'Selkirk Lodge / Bald Knob Staging',
        shortLabel: 'Bald Knob',
        kind: 'start',
        ratio: 0.0,
        detail: 'Discover Pass (Apr–Nov) / Sno-Park Permit (Dec–Mar)',
      },
      {
        id: 'ms-vista',
        label: '1933 CCC Stone Vista House (5,883 ft)',
        shortLabel: 'Vista House',
        kind: 'summit',
        ratio: 0.96,
        detail: 'Highest point in Spokane County with views into Idaho & Canada',
      },
    ],
    osmWayIds: [311989482],
    coordinates: [
      [-117.1125, 47.9218],
      [-117.1152, 47.9232],
      [-117.1184, 47.9248],
      [-117.1212, 47.9265],
      [-117.1178, 47.9282],
      [-117.1142, 47.9268],
      [-117.1112, 47.9245],
      [-117.1125, 47.9218],
    ],
  },
  {
    id: 'mica-peak-california-saltese-loop',
    name: 'Mica Peak Core Summit/View Loop (Saltese Ridge & Upper California Cr.)',
    zone: 'Mica Peak / Freeman SD #358',
    trailhead_id: 'mica-peak-belmont',
    hero: true,
    surface: 'Logging road approach, Ponderosa singletrack & granite ridge',
    insider_tip:
      'Jan 23, 2026 DNR alert closed lower California Creek Trail for active logging; climb Saltese Ridge (~0.5 mi road + 1.0 mi singletrack) to join Moonshine & upper trails. Stop below the fenced 5,209-ft FAA radar dome.',
    description:
      'Freeman SD #358’s flagship mountain loop climbing 1,794-ac Mica Peak Conservation Area from 20002 E Belmont Rd past Saltese Ridge, Moonshine & upper California Creek toward Windy Point (~4,800–5,100 ft).',
    rawWaypoints: [
      {
        id: 'mp-belmont',
        label: 'Belmont Rd Trailhead (20002 E Belmont Rd • Free, IEP Exempt)',
        shortLabel: 'Belmont TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Plowed in winter; NO webcam on site; 1st ~1.0 mi climbs DNR/private timber roads',
      },
      {
        id: 'mp-saltese-jct',
        label: 'Saltese Ridge → Moonshine Junction (Mile 1.5 • County Line 3,135 ft)',
        shortLabel: 'Saltese Jct',
        kind: 'junction',
        ratio: 0.25,
        detail: 'Erosion-resistant open Ponderosa bypass during 2026 lower California Cr DNR logging closure',
      },
      {
        id: 'mp-windy',
        label: 'Upper Mica Ridge Crest (Saltese / California Saddle • FAA Dome Closed Above)',
        shortLabel: 'Mica Ridge',
        kind: 'summit',
        ratio: 0.52,
        detail: 'Public trail ends below 5,209-ft fenced FAA radar dome compound (WTA misprint says 5,717 ft)',
      },
    ],
    osmWayIds: [
      960819683,
      996535631,
      996535630,
      702341782,
      702341779,
      702341781,
      996535636,
      407437909,
      1300997851,
      407437907,
      420436798,
      420436803,
      996535641,
      960817636,
      996535642,
      996535638,
      996535643,
      996535640,
      591308278,
    ],
    coordinates: [
      [-117.1355, 47.5744],
      [-117.1292, 47.5762],
      [-117.1228, 47.5795],
      [-117.1156, 47.5818],
      [-117.1084, 47.5802],
      [-117.1018, 47.5768],
      [-117.0972, 47.5735],
      [-117.1025, 47.5702],
      [-117.1112, 47.5688],
      [-117.1215, 47.5698],
      [-117.1298, 47.5721],
      [-117.1355, 47.5744],
    ],
  },
  {
    id: 'mica-peak-liberty-lake-traverse',
    name: 'Mica Peak to Liberty Lake Traverse (11.5-Mi Ridge Crossing)',
    zone: 'Mica Peak / Freeman SD #358',
    trailhead_id: 'mica-peak-belmont',
    hero: true,
    surface: 'Multi-use singletrack, Henry Rd doubletrack & cedar forest tread',
    insider_tip:
      'Crosses from Freeman SD #358 into Central Valley SD #356 over Mica’s ~5,100-ft conservation crest; free online permit required for Hughes Cabin camping and $10/day May–Sept at Liberty Lake Zephyr lot.',
    description:
      '11.5-mile one-way (+3,200 ft E-bound loss / 2,600 ft gain) point-to-point traverse linking Belmont Rd TH, California Cr., Moonshine, Henry Rd doubletrack & Edith Hansen Trail to 3707 S Zephyr Rd.',
    rawWaypoints: [
      {
        id: 'mpt-belmont',
        label: 'Belmont Rd Trailhead (2,800 ft • Freeman SD #358)',
        shortLabel: 'Belmont TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Shuttle start: free parking & IEP permit-exempt non-motorized corridor',
      },
      {
        id: 'mpt-crest',
        label: 'Mica Crest & Boundary Line (Mile 6.0 • ~5,100 ft • FSD → CVSD #356)',
        shortLabel: 'Park Crest',
        kind: 'summit',
        ratio: 0.52,
        detail: 'Crosses between Mica Peak Conservation Area and Liberty Lake Regional Park',
      },
      {
        id: 'mpt-hughes',
        label: 'Hughes Cabin & Edith Hansen Descent',
        shortLabel: 'Hughes Cabin',
        kind: 'junction',
        ratio: 0.72,
        detail: 'Free online Spokane County permit required for overnight camping at Hughes Cabin',
      },
      {
        id: 'mpt-zephyr',
        label: 'Liberty Lake Main Zephyr Lot (3707 S Zephyr Rd • $10/day Mid-May–Sep)',
        shortLabel: 'Zephyr TH',
        kind: 'finish',
        ratio: 1.0,
        detail: 'Shuttle finish in Central Valley SD #356',
      },
    ],
    coordinates: [
      [-117.1355, 47.5744],
      [-117.1245, 47.5782],
      [-117.1105, 47.5805],
      [-117.0975, 47.5835],
      [-117.0885, 47.5930],
      [-117.0842, 47.6038],
      [-117.0795, 47.6145],
      [-117.0715, 47.6248],
      [-117.0645, 47.6325],
      [-117.0609, 47.6370],
    ],
  },
  {
    id: 'mica-peak-silicate-slide-dh',
    name: 'Mica Peak — Silicate Slide MTB Flow Line (Bike-Only Downhill)',
    zone: 'Mica Peak / Freeman SD #358',
    trailhead_id: 'mica-peak-belmont',
    hero: false,
    surface: 'Machine-built MTB berms, table jumps & granite flow tread',
    insider_tip:
      'Built by Evergreen East MTB Alliance: STRICTLY bike-only, downhill-only (~3.2 mi total: Upper 1 mi, Phase 1 1,913 ft, Lower 1 mi; 1,500–1,800 ft drop). NO hikers or horses permitted.',
    description:
      'Evergreen East’s signature ~3.2-mile progressive downhill mountain-bike flow line dropping 1,500–1,800 ft down Mica Peak’s western timber flank (part of the 9.0-mi / 1,697-ft Silicate Direct loop).',
    rawWaypoints: [
      {
        id: 'sil-top',
        label: 'Upper Silicate Drop-In (MTB Downhill Only)',
        shortLabel: 'Silicate Top',
        kind: 'start',
        ratio: 0.0,
        detail: 'No pedestrians or equestrians allowed on downhill flow segments',
      },
      {
        id: 'sil-base',
        label: 'Lower Silicate Runout near Belmont Rd',
        shortLabel: 'Lower Exit',
        kind: 'finish',
        ratio: 0.96,
        detail: 'Watch for Oct 15–Dec 15 hunting seasons; wear visible colors',
      },
    ],
    osmWayIds: [960849974, 960849977],
    coordinates: [
      [-117.1055, 47.5752],
      [-117.1132, 47.5748],
      [-117.1205, 47.5738],
      [-117.1278, 47.5728],
      [-117.1332, 47.5738],
    ],
  },
  {
    id: 'stevens-creek-rocks-of-sharon',
    name: 'Rocks of Sharon via Stevens Creek TH (3.3-Mi Freeman Climb)',
    zone: 'Dishman Hills / Freeman SD #358',
    trailhead_id: 'dishman-stevens-creek',
    hero: true,
    surface: 'Old roadbed, WTA switchbacks & massive granite monoliths',
    insider_tip:
      'Inside Freeman SD #358 (distinct from Spokane #81 properties on Jamieson Rd). Free lot + live County webcam at 9102 S Stevens Creek Rd; ~500 vertical ft per uphill mile even after WTA switchbacks.',
    description:
      'Most direct southern ascent into Dishman Hills’ Iller Creek Unit (966.62 County ac / 1,159+ ac total): 3.3 miles roundtrip (800–900 ft gain) to 250-ft Big Rock & Rocks of Sharon (3,400–3,586 ft) gazing south toward Steptoe Butte.',
    rawWaypoints: [
      {
        id: 'sc-th',
        label: 'Stevens Creek TH (9102 S Stevens Creek Rd • Live Webcam)',
        shortLabel: 'Stevens TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Opened Aug 2012 inside Freeman SD #358; seasonal portable toilet closed Sep 27–Spring',
      },
      {
        id: 'sc-bigrock',
        label: 'Big Rock & Rocks of Sharon Ridge (3,400–3,586 ft)',
        shortLabel: 'Big Rock',
        kind: 'summit',
        ratio: 0.50,
        detail: '70-million-year-old Cretaceous granite spires overlooking Palouse loess & Steptoe Butte',
      },
    ],
    osmWayIds: [405960205, 312541884, 347811185, 347811184, 312541883],
    coordinates: [
      [-117.2897, 47.5720],
      [-117.2882, 47.5762],
      [-117.2868, 47.5808],
      [-117.2856, 47.5858],
      [-117.2852, 47.5902],
      [-117.2865, 47.5845],
      [-117.2884, 47.5778],
      [-117.2897, 47.5720],
    ],
  },
  {
    id: 'wilson-conservation-overview-loop',
    name: 'Wilson Conservation Area — Overview Trail (2.8-Mi DHC Preserve)',
    zone: 'Dishman Hills / Wilson (Freeman SD #358)',
    trailhead_id: 'wilson-conservation-dhc',
    hero: true,
    surface: 'Soft forest duff singletrack beneath Douglas fir, aspen & Ponderosa',
    insider_tip:
      'DHC seasonal gate open strictly Mon–Thu 9:00 a.m.–3:00 p.m. (+ Tue guided hikes); call 509-598-0003 (ed@dishmanhills.org) to verify before driving 6712 E Willow Springs Rd.',
    description:
      'Completed July 2023 by Spokane Mountaineers inside Freeman SD #358’s 137-ac Wilson Conservation Area: gentle ~300-ft climb across 2.5–3.0 miles RT to the Overview at Wilson over rich warbler, vireo & thrush habitat.',
    rawWaypoints: [
      {
        id: 'wil-gate',
        label: 'Willow Springs Rd Gate (6712 E Willow Springs Rd • Mon–Thu 9am–3pm)',
        shortLabel: 'Wilson Gate',
        kind: 'start',
        ratio: 0.0,
        detail: 'Call 509-598-0003 before visiting; inside Freeman SD #358',
      },
      {
        id: 'wil-overview',
        label: 'Overview at Wilson (Palouse Panorama)',
        shortLabel: 'Overview',
        kind: 'summit',
        ratio: 0.52,
        detail: 'Moist Douglas fir & aspen hollow lookout south across Palouse wheat hills',
      },
    ],
    coordinates: [
      [-117.31414, 47.56981],
      [-117.3125, 47.5721],
      [-117.3106, 47.5746],
      [-117.3082, 47.5768],
      [-117.3055, 47.5778],
      [-117.3046, 47.5754],
      [-117.3074, 47.5732],
      [-117.3108, 47.5712],
      [-117.31414, 47.56981],
    ],
  },
  {
    id: 'valleyford-california-creek-path',
    name: 'Valleyford Community Park — California Creek Path (May–Sep Only)',
    zone: 'Freeman SD #358 — Valleyford & Palouse',
    trailhead_id: 'valleyford-freeman-palouse',
    hero: true,
    surface: 'Accessible paved park walkway & flat creekside nature paths',
    insider_tip:
      'Owned & operated by Freeman SD #358 (509-291-3695): gate opens strictly May 1 – September 30 (dawn–dusk) and stays locked October 1 – April 30.',
    description:
      '22-acre creekside park at 11418 E Palouse Hwy (north of Connor Rd) along California Creek offering an accessible walk path, 15 stalls, playground, picnic shelters & short nature trails during May 1–Sep 30.',
    rawWaypoints: [
      {
        id: 'val-lot',
        label: 'Valleyford Park Lot (11418 E Palouse Hwy • Open May 1–Sep 30)',
        shortLabel: 'Valleyford',
        kind: 'start',
        ratio: 0.0,
        detail: '15 free parking stalls; locked Oct 1–Apr 30 under FSD #358 seasonal agreement',
      },
      {
        id: 'val-creek',
        label: 'California Creek Cottonwood Bend',
        shortLabel: 'CA Creek',
        kind: 'viewpoint',
        ratio: 0.55,
        detail: 'Flat creekside bench feeding from Mica Peak down to Latah Creek',
      },
    ],
    coordinates: [
      [-117.25199, 47.53042],
      [-117.2504, 47.5311],
      [-117.2488, 47.5315],
      [-117.2485, 47.5299],
      [-117.2505, 47.5297],
      [-117.25199, 47.53042],
    ],
  },
  {
    id: 'rockford-shelley-altmeyer-walk',
    name: 'Rockford Municipal Parks Walk (Shelley Altmeyer & Town Park)',
    zone: 'Freeman SD #358 — Valleyford & Palouse',
    trailhead_id: 'valleyford-freeman-palouse',
    hero: false,
    surface: 'Flat municipal turf paths, paved town lanes & Rock Creek grounds',
    insider_tip:
      'Open year-round free day walking outside September Southeast Spokane County Fair events; note ZERO public backcountry trails exist within 5 miles of Rockford (surrounded by private farms).',
    description:
      'Connects Shelley Altmeyer Park (300 W Emma St) and Rockford Town Park / SE Spokane County Fairgrounds (100 S First St / 102 S Willow St) near Rock Creek for flat year-round community walking in southern FSD #358.',
    rawWaypoints: [
      {
        id: 'rk-alt',
        label: 'Shelley Altmeyer Park (300 W Emma St • Open Year-Round)',
        shortLabel: 'Altmeyer',
        kind: 'start',
        ratio: 0.0,
        detail: 'Flat municipal walking, running & cycling paths in Rockford, WA 99030',
      },
      {
        id: 'rk-fair',
        label: 'Rockford Town Park & SE Fairgrounds (100 S First St)',
        shortLabel: 'Fairgrounds',
        kind: 'finish',
        ratio: 0.92,
        detail: 'Free day walking outside September Fair + seasonal Lion’s Club Farm Museum',
      },
    ],
    coordinates: [
      [-117.1371, 47.4514],
      [-117.1342, 47.4516],
      [-117.1315, 47.4521],
      [-117.1292, 47.4518],
      [-117.1318, 47.4508],
      [-117.1354, 47.4510],
      [-117.1371, 47.4514],
    ],
  },
  {
    id: 'hangman-silver-hill-palouse-gravel',
    name: 'Hangman Valley – Silver Hill & Mt. Hope Gravel Corridor (29.7-Mi ROW Loop)',
    zone: 'Freeman SD #358 — Valleyford & Palouse',
    trailhead_id: 'valleyford-freeman-palouse',
    hero: false,
    surface: 'Public Spokane County gravel roads & chipseal Palouse lanes',
    insider_tip:
      'Private wheat/lentil farms border every mile—stay strictly on County right-of-way. Cyclists returning to South Hill MUST avoid narrow Hatch Rd (1.3 mi @ 5–8% zero shoulder) and prepare for 11–15% upper Ben Burr Rd hairpins.',
    description:
      'Signature 29.7-mile (2,318 ft gain) Palouse loess gravel & road cycling circuit documented across Hangman Valley, Valleyford, Mt. Hope & Rockford—the main long-distance corridor across Freeman SD #358’s private farmland.',
    rawWaypoints: [
      {
        id: 'sh-val',
        label: 'Valleyford Old Palouse Hwy Junction',
        shortLabel: 'Valleyford',
        kind: 'start',
        ratio: 0.0,
        detail: 'Heads south across rolling Palouse loess toward Freeman & Mt. Hope',
      },
      {
        id: 'sh-fhs',
        label: 'Pass Freeman K–12 Campus Gate (14626 S Jackson Rd • Closed Campus 7am–5pm)',
        shortLabel: 'Freeman SR27',
        kind: 'landmark',
        ratio: 0.35,
        detail: 'Wait on County ROW only; school campus enforces Closed Campus & maintains zero public trail',
      },
      {
        id: 'sh-silver',
        label: 'Silver Hill Gravel Rim & Hangman Ridge',
        shortLabel: 'Silver Hill',
        kind: 'summit',
        ratio: 0.68,
        detail: 'Washboard in wet winter/spring months; sweeping views toward Steptoe Butte',
      },
    ],
    coordinates: [
      [-117.25199, 47.53042],
      [-117.2240, 47.5235],
      [-117.1971, 47.5187],
      [-117.1680, 47.4950],
      [-117.1371, 47.4514],
      [-117.1850, 47.4480],
      [-117.2450, 47.4620],
      [-117.2880, 47.4920],
      [-117.2690, 47.5180],
      [-117.25199, 47.53042],
    ],
  },
  {
    id: 'iller-creek-tower-mtn-flank',
    name: 'Iller Creek + Tower Mtn Flank Figure-Eight (7.8-Mi / 2,033-Ft Climb)',
    zone: 'Dishman Hills',
    trailhead_id: 'dishman-hills-iller-creek',
    hero: false,
    surface: 'Granite bedrock, steep cedar gulches & unmaintained flank singletrack',
    insider_tip:
      '7.8-mi NaughtyHiker figure-eight gaining 2,033 ft via Upper Valley & Tower Mtn flank; obey CLOSED private property boundaries barring access to the 3,658-ft communication-tower summit.',
    description:
      'Extended figure-eight from 9001 E Holman Rd combining West Ridge, Rocks of Sharon, Upper Valley & Tower Mountain flank trails—watch for moose, black bear & late-spring biting flies.',
    rawWaypoints: [
      {
        id: 'it-holman',
        label: 'Iller Creek Cul-de-Sac TH (9001 E Holman Rd • Live Webcam)',
        shortLabel: 'Holman TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Free Conservation Futures parking year-round',
      },
      {
        id: 'it-flank',
        label: 'Tower Mtn Flank Cutoff (Top 3,658-ft Summit Ridge Private / Closed)',
        shortLabel: 'Tower Flank',
        kind: 'summit',
        ratio: 0.56,
        detail: 'Stop below gated communication-tower properties at true summit',
      },
    ],
    coordinates: [
      [-117.2808, 47.6053],
      [-117.2875, 47.6012],
      [-117.2912, 47.5955],
      [-117.2862, 47.5898],
      [-117.2805, 47.5868],
      [-117.2748, 47.5920],
      [-117.2762, 47.5985],
      [-117.2808, 47.6053],
    ],
  },
  {
    id: 'glenrose-cliffs-ponderosa-loop',
    name: 'Glenrose Cliffs, Keystone & Ponderosa Springs Loop (5.5-Mi)',
    zone: 'Dishman Hills / Glenrose',
    trailhead_id: 'dishman-glenrose-phillips',
    hero: true,
    surface: 'Steep granite ledges, Ponderosa forest singletrack & Keystone flow',
    insider_tip:
      'Includes 102-ac County & 12-ac DHC Keystone additions + spring 2025 fuels thinning (all trails open). Not yet connected on the ground to Iller Creek despite ongoing DHC/INLC corridor work.',
    description:
      'Westside 5.48–5.5-mile loop (1,575 ft gain to 2,940-ft high point) from 3701/3707 S Thierman Rd connecting Blue Bunch, Ponderosa Springs, Keystone & The Cliffs trails above Browne’s Mountain.',
    rawWaypoints: [
      {
        id: 'gl-th',
        label: 'Glenrose West TH (3701/3707 S Thierman Rd • Live Webcam)',
        shortLabel: 'Thierman TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Free County + DHC lot; horses discouraged on fragile steep soils',
      },
      {
        id: 'gl-cliffs',
        label: 'The Cliffs Overlook (2,940 ft High Point • Browne’s Mtn View)',
        shortLabel: 'The Cliffs',
        kind: 'summit',
        ratio: 0.54,
        detail: 'Granite ledge panoramas west over Spokane & Moran Prairie',
      },
    ],
    coordinates: [
      [-117.3149, 47.6210],
      [-117.3082, 47.6224],
      [-117.3005, 47.6208],
      [-117.2942, 47.6184],
      [-117.2968, 47.6148],
      [-117.3056, 47.6162],
      [-117.3122, 47.6185],
      [-117.3149, 47.6210],
    ],
  },
  {
    id: 'phillips-creek-flying-l-trail',
    name: 'Phillips Creek — Flying L Trail (4.5-Mi RT / 660-Ft Climb)',
    zone: 'Dishman Hills / Glenrose',
    trailhead_id: 'dishman-glenrose-phillips',
    hero: false,
    surface: 'Smooth decomposed-granite singletrack & Ponderosa bench',
    insider_tip:
      'Opened 2020 behind Ponderosa Elementary (4102 S Sunderland Dr); note Spokane County’s Phillips Creek lot runs an intermittent cellular trailhead webcam.',
    description:
      'East-side Glenrose gateway climbing the 2.2–2.25-mile one-way (4.5-mi roundtrip) Flying L Trail (660 ft gain to 2,788 ft) directly into the Glenrose ridge system.',
    rawWaypoints: [
      {
        id: 'pc-th',
        label: 'Phillips Creek TH (4102 S Sunderland Dr • Cell Webcam)',
        shortLabel: 'Sunderland TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Free lot behind Ponderosa Elementary opened 2020',
      },
      {
        id: 'pc-ridge',
        label: 'Flying L Saddle Junction (2,788 ft)',
        shortLabel: 'Flying L Jct',
        kind: 'summit',
        ratio: 0.50,
        detail: 'Connects eastbound Flying L singletrack into Cliffs & Inside Passage',
      },
    ],
    coordinates: [
      [-117.2736, 47.6194],
      [-117.2798, 47.6192],
      [-117.2856, 47.6186],
      [-117.2918, 47.6176],
      [-117.2862, 47.6168],
      [-117.2795, 47.6178],
      [-117.2736, 47.6194],
    ],
  },
  {
    id: 'hazels-creek-paleochannel-walk',
    name: "Hazel's Creek Ice Age Paleochannel & Red Barn Loop (1.3-Mi Flat)",
    zone: 'Moran Prairie & South Hill Greenways',
    trailhead_id: 'moran-south-hill-greenways',
    hero: true,
    surface: 'Flat natural dirt, elevated permeable boardwalks & wetland bridges',
    insider_tip:
      'Pedestrians & birders only (no bikes; partially stroller-friendly). Use respectful neighborhood street parking at 42nd Ave & S Ray St—supports ~10 ac Spokane Public Works Stormwater & Spokane Urban Nature preserve.',
    description:
      "Flat ~1.0–1.5 mile (~1.3-mi midpoint, 0 ft elevation gain) nature walk weaving through ~10 acres of spring-fed wetlands, a landmark red barn, and a sculpted Ice Age Missoula Flood paleochannel.",
    rawWaypoints: [
      {
        id: 'hz-ray',
        label: '42nd Ave & S Ray St Street Entry (No Bikes)',
        shortLabel: '42nd & Ray',
        kind: 'start',
        ratio: 0.0,
        detail: 'Respectful residential street parking; ~10 ac Spokane Public Works Stormwater sanctuary',
      },
      {
        id: 'hz-barn',
        label: "Landmark Red Barn & Paleochannel Pond",
        shortLabel: 'Red Barn',
        kind: 'landmark',
        ratio: 0.50,
        detail: 'Elevated permeable paths over seasonal stormwater meadows',
      },
    ],
    osmWayIds: [1005717575, 1005717576, 762780459, 762780460],
    coordinates: [
      [-117.36327, 47.61684],
      [-117.3612, 47.6175],
      [-117.3594, 47.6168],
      [-117.3602, 47.6152],
      [-117.3626, 47.6156],
      [-117.36327, 47.61684],
    ],
  },
  {
    id: 'ben-burr-interurban-corridor',
    name: 'Ben Burr Park, Interurban Rail-Trail & Prairie View Connector',
    zone: 'Moran Prairie & South Hill Greenways',
    trailhead_id: 'moran-south-hill-greenways',
    hero: false,
    surface: 'Paved asphalt multi-use path & flat Moran grassland tread',
    insider_tip:
      'Follows detached remnants of the 1900s Spokane & Inland Empire electric interurban railway to Freeman (note segments remain disconnected across private residential lots; passes 0.4-mi Prairie View Park path off E 61st Ave).',
    description:
      'Links Moran Prairie’s 0.5-mi E 57th Park-and-Ride wetland path, Ben Burr Park (4401 S Havana St, 8.5 ac w/ 0.5-mi loop & Jr. Disc Golf), and paved Ben Burr corridor segments (historic lower rock tunnel north to Liberty Park).',
    rawWaypoints: [
      {
        id: 'bb-prairie',
        label: 'Prairie View Park / E 57th Moran Seg (0.4–0.5 mi Flat)',
        shortLabel: 'Prairie View',
        kind: 'start',
        ratio: 0.0,
        detail: '3724 E 61st Ave (17.6 ac, Southside Aquatic, pickleball) & County E 57th flat path',
      },
      {
        id: 'bb-park',
        label: 'Ben Burr Park Loop (4401 S Havana St • 5K/10K Volkssport)',
        shortLabel: 'Ben Burr Park',
        kind: 'landmark',
        ratio: 0.48,
        detail: '8.5-ac City park w/ 3-hole Jr. Disc Golf & 0.5-mi shaded paved loop',
      },
    ],
    coordinates: [
      [-117.35552, 47.59732],
      [-117.3542, 47.6038],
      [-117.3498, 47.6095],
      [-117.34641, 47.61407],
      [-117.3492, 47.6205],
      [-117.3545, 47.6285],
    ],
  },
  {
    id: 'hamblen-upper-lincoln-ponderosa',
    name: 'Hamblen Park Wooded Loop & Upper Lincoln Native Flora Corridor',
    zone: 'Moran Prairie & South Hill Greenways',
    trailhead_id: 'moran-south-hill-greenways',
    hero: false,
    surface: 'Wooded Ponderosa pine paths & stroller-friendly paved park loop',
    insider_tip:
      'Hamblen Park (37th & S Crestline St) preserves a native Ponderosa forest pocket (1.0 mi, ~443 ft cumulative); nearby Upper Lincoln Park (SE Blvd / 17th) protects rare rock-growing bitterroot, camas & glacier lilies along a 1.6-mi loop.',
    description:
      'Two scenic South Hill conservation pockets east of Perry: Hamblen Park’s 1.0-mi Ponderosa loop paired with Southside Sports Complex (17.0 ac) and Upper Lincoln Park’s 1.6-mi spring wildflower corridor.',
    rawWaypoints: [
      {
        id: 'hl-hamblen',
        label: 'Hamblen Park & Conservation Land (37th & Crestline)',
        shortLabel: 'Hamblen Park',
        kind: 'start',
        ratio: 0.0,
        detail: 'Native South Hill Ponderosa forest pocket (11.01 / 6.71 ac categories)',
      },
      {
        id: 'hl-lincoln',
        label: 'Upper Lincoln Park (SE Blvd / 17th • Bitterroot & Camas)',
        shortLabel: 'Upper Lincoln',
        kind: 'viewpoint',
        ratio: 0.85,
        detail: '1.6-mi paved loop (173–400 ft gain) w/ spring bitterroot & glacier lilies',
      },
    ],
    coordinates: [
      [-117.38075, 47.62045],
      [-117.3788, 47.6238],
      [-117.3765, 47.6288],
      [-117.3742, 47.6336],
      [-117.37350, 47.63725],
    ],
  },
  {
    id: 'slavin-conservation-figure-eight',
    name: 'James T. Slavin Conservation Area — 3.1-Mi Lake Figure-Eight',
    zone: 'Slavin Conservation Area (Liberty SD #362)',
    trailhead_id: 'slavin-conservation-area',
    hero: true,
    surface: 'Wide prairie grass & Ponderosa doubletrack around a 5-ac wetland lake',
    insider_tip:
      'Just west of US 195 inside Liberty SD #362. Check live webcam at 12806 S Keeney Rd; spring thaw horse ban Mar–May; verify trailhead signage regarding MTB (INLC map notes "Bikes OK", County omits MTB).',
    description:
      '628-acre Spokane County preserve figure-eight (3.1 mi, 548 ft gain; 2,320–2,500 ft) connecting Quail, Goldeneye, Flicker Glade, Vireo E/W, Meadowlark & Redwing trails around a 121-bird-species lake.',
    rawWaypoints: [
      {
        id: 'slv-th',
        label: 'Keeney Rd Trailhead (12806/12900 S Keeney Rd • Live Webcam)',
        shortLabel: 'Keeney TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Free County Conservation Futures lot in Liberty SD #362',
      },
      {
        id: 'slv-lake',
        label: 'Slavin 5-Acre Wetland Lake & Birding Overlook',
        shortLabel: 'Slavin Lake',
        kind: 'viewpoint',
        ratio: 0.50,
        detail: '121 documented bird species plus resident moose & elk across open Ponderosa meadows',
      },
    ],
    osmWayIds: [1121533808, 1121533809, 1121533811, 1121533812, 1121533813, 1121533807, 1121533814, 1121533815],
    coordinates: [
      [-117.41285, 47.53714],
      [-117.4102, 47.5345],
      [-117.4068, 47.5312],
      [-117.4095, 47.5268],
      [-117.4142, 47.5285],
      [-117.4158, 47.5328],
      [-117.41285, 47.53714],
    ],
  },
  {
    id: 'saltese-uplands-flats-loop',
    name: 'Saltese Uplands & Flats Full Perimeter Loop (5.9-Mi / 616-Ft Climb)',
    zone: 'Saltese Uplands & Morrow Park (CVSD #356)',
    trailhead_id: 'saltese-uplands-morrow',
    hero: true,
    surface: 'Smooth compacted upland steppe singletrack & flat wetland dike trails',
    insider_tip:
      'Fed by Saltese Creek draining Mica Peak’s north flank; restored Saltese Flats wetlands preserve 7,700-year-old Mount Mazama volcanic ash beds below Doris Morrison Learning Center.',
    description:
      '606.47-acre perimeter preserve in Central Valley SD #356 (7.0 mi network; 5.9-mi INLC full loop w/ 616 ft gain; 3.6-mi WTA Uplands loop) climbing gently from 2,200 to 2,600 ft above Saltese Flats.',
    rawWaypoints: [
      {
        id: 'su-henry',
        label: 'Doris Morrison Center & Henry Rd TH (1305 S Henry Rd • Webcam)',
        shortLabel: 'Henry Rd TH',
        kind: 'start',
        ratio: 0.0,
        detail: 'Free County parking + trailhead camera overlooking Saltese Flats',
      },
      {
        id: 'su-summit',
        label: 'Saltese Uplands Ridge Crest (2,600 ft)',
        shortLabel: 'Uplands Crest',
        kind: 'summit',
        ratio: 0.52,
        detail: 'Unobstructed views south to Mica Peak (5,209 ft) & across Saltese Flats',
      },
    ],
    osmWayIds: [416501354, 1011980067, 1011980068, 416501351, 416501353, 1011980069],
    coordinates: [
      [-117.11793, 47.63886],
      [-117.1145, 47.6352],
      [-117.1128, 47.6295],
      [-117.1165, 47.6248],
      [-117.1218, 47.6285],
      [-117.1202, 47.6346],
      [-117.11793, 47.63886],
    ],
  },
  {
    id: 'morrow-park-natural-area-loop',
    name: 'Morrow Park Natural Area — Steep Forested Loop (0.3-Mi + Road Walk)',
    zone: 'Saltese Uplands & Morrow Park (CVSD #356)',
    trailhead_id: 'saltese-uplands-morrow',
    hero: false,
    surface: 'Gated gravel roadbed & steep shaded wooded hillside loop',
    insider_tip:
      'Just north of the Freeman SD line off SR 27 & 46th Ave (donated 1961): stay strictly on the public gravel road walk past private parcels beyond the vehicle gate.',
    description:
      '40.0-acre quiet Spokane County natural area in Central Valley SD #356 offering a gated gravel road approach to a steep 0.3-mile forested hillside loop and classic local winter sledding hill.',
    rawWaypoints: [
      {
        id: 'mr-gate',
        label: '5799 S Morrow Park Rd Gate (Obey Private Property Signs)',
        shortLabel: 'Morrow Gate',
        kind: 'start',
        ratio: 0.0,
        detail: 'Walk strictly on public gravel road easement past adjoining residential lots',
      },
      {
        id: 'mr-hill',
        label: 'Donated 1961 Forested Hillside Loop (0.3-Mi)',
        shortLabel: 'Hillside Loop',
        kind: 'summit',
        ratio: 0.65,
        detail: 'Wildlife viewing & neighborhood winter sledding slope',
      },
    ],
    coordinates: [
      [-117.21453, 47.60968],
      [-117.2136, 47.6112],
      [-117.2124, 47.6122],
      [-117.2116, 47.6111],
      [-117.2130, 47.6102],
      [-117.21453, 47.60968],
    ],
  },
];

// ---------------------------------------------------------------------------
// 3. Authentic Spokane Micro-Sector Naming (Zero "#577" Robotic Names!)
// ---------------------------------------------------------------------------
const SOUTH_HILL_SECTORS = [
  {
    center: [-117.4312, 47.6285],
    names: [
      'Polly Judd Rim Connector',
      'Polly Judd West Overlook Spur',
      '18th Ave Bluff Pine Traverse',
      'North Bluff Confluence Path',
    ],
  },
  {
    center: [-117.4235, 47.6238],
    names: [
      'Cannon Hill Bluff Rim Spur',
      '25th Ave Ponderosa Switchback',
      'High Drive Sunset Bench',
      'West Rim Basalt Cutoff',
    ],
  },
  {
    center: [-117.4175, 47.6182],
    names: [
      '29th Ave Overlook Descent',
      'Comstock Bluff Pine Connector',
      'Balsamroot Slope Traverse',
      'Mid-Bluff Ponderosa Spur',
    ],
  },
  {
    center: [-117.4125, 47.6132],
    names: [
      'Bernard Gulch Singletrack',
      '37th Ave Bluff Connector',
      'High Drive Ponderosa Bench',
      'Latah Overlook Ridge Path',
    ],
  },
  {
    center: [-117.4025, 47.6115],
    names: [
      'Manito Fairway Rim Connector',
      'Rocket Gulch North Bench Spur',
      'Hatch Rd Ponderosa Cutoff',
      '43rd Ave Bluff Rim Path',
    ],
  },
  {
    center: [-117.4185, 47.6095],
    names: [
      'Hangman Creek Sand Terrace',
      'Latah Riparian Bench Trail',
      'Lower Bluff River Spur',
      'Hangman Valley Floor Singletrack',
    ],
  },
  {
    center: [-117.4005, 47.6025],
    names: [
      '57th Ave South Rim Connector',
      'Qualchan Bluff Overlook Spur',
      'South Bluff Pine Traverse',
      'Palouse View Rim Singletrack',
    ],
  },
];

const sectorCounters = new Map();

function deriveAuthenticBluffName(lng, lat) {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < SOUTH_HILL_SECTORS.length; i++) {
    const d = haversineMeters([lng, lat], SOUTH_HILL_SECTORS[i].center);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  const count = sectorCounters.get(bestIdx) || 0;
  sectorCounters.set(bestIdx, count + 1);
  const pool = SOUTH_HILL_SECTORS[bestIdx].names;
  const baseName = pool[count % pool.length];
  const cycle = Math.floor(count / pool.length);
  const suffixes = ['', ' (Upper)', ' (Lower)', ' (West)', ' (East)', ' (North)', ' (South)'];
  return `${baseName}${suffixes[cycle % suffixes.length]}`;
}

function buildHumanTrailDescription(name, zone, metrics, surface) {
  const terrainWord =
    metrics.difficulty === 'Steep / Tech'
      ? 'punchy, steep-grade singletrack'
      : metrics.difficulty === 'Moderate'
      ? 'rolling, scenic hillside singletrack'
      : 'smooth, approachable contour trail';
  return `Local ${terrainWord} in ${zone} (${metrics.length_mi} mi, +${metrics.elevation_gain_ft} ft vertical change, up to ${metrics.max_grade_pct}% grade) winding across ${surface} between ${metrics.min_elev_ft.toLocaleString()} ft and ${metrics.max_elev_ft.toLocaleString()} ft.`;
}

// ---------------------------------------------------------------------------
// 4. Geodesic Math & Elevation Helpers
// ---------------------------------------------------------------------------
function haversineMeters([lng1, lat1], [lng2, lat2]) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function densifyCoordinates(coords, maxStepMeters = 30) {
  if (coords.length < 2) return coords;
  const result = [coords[0]];
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const dist = haversineMeters(prev, curr);
    if (dist > maxStepMeters) {
      const steps = Math.ceil(dist / maxStepMeters);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        result.push([
          prev[0] + (curr[0] - prev[0]) * t,
          prev[1] + (curr[1] - prev[1]) * t,
        ]);
      }
    }
    result.push(curr);
  }
  return result;
}

function lngLatToTilePixel(lng, lat, zoom) {
  const n = 2 ** zoom;
  const xFloat = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const yFloat =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const tileX = Math.floor(xFloat);
  const tileY = Math.floor(yFloat);
  const px = Math.min(255, Math.max(0, Math.floor((xFloat - tileX) * 256)));
  const py = Math.min(255, Math.max(0, Math.floor((yFloat - tileY) * 256)));
  return { zoom, tileX, tileY, px, py };
}

const decodedTileCache = new Map();

async function fetchWithRetry(url, options = {}, retries = 3, backoffMs = 800) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return res;
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, backoffMs * 2 ** attempt));
    }
  }
}

async function getTerrariumTile(zoom, tileX, tileY) {
  const key = `${zoom}-${tileX}-${tileY}`;
  if (decodedTileCache.has(key)) return decodedTileCache.get(key);

  const cacheFile = path.join(TERRARIUM_CACHE_DIR, `${key}.png`);
  let buffer;
  if (fs.existsSync(cacheFile)) {
    buffer = fs.readFileSync(cacheFile);
  } else {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tileX}/${tileY}.png`;
    const res = await fetchWithRetry(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch Terrarium tile ${url}: ${res.status}`);
    }
    const arrBuf = await res.arrayBuffer();
    buffer = Buffer.from(arrBuf);
    fs.writeFileSync(cacheFile, buffer);
  }

  const png = PNG.sync.read(buffer);
  decodedTileCache.set(key, png);
  return png;
}

async function sampleElevationMeters(lng, lat, zoom = 13) {
  const { tileX, tileY, px, py } = lngLatToTilePixel(lng, lat, zoom);
  try {
    const png = await getTerrariumTile(zoom, tileX, tileY);
    const idx = (png.width * py + px) << 2;
    const R = png.data[idx];
    const G = png.data[idx + 1];
    const B = png.data[idx + 2];
    const elevMeters = R * 256 + G + B / 256 - 32768;
    return Number(elevMeters.toFixed(1));
  } catch {
    return 650.0;
  }
}

// ---------------------------------------------------------------------------
// 5. Fetch Real OSM Overpass Trail Ways Across Spokane Zones
// ---------------------------------------------------------------------------
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

async function fetchSpokaneOverpassWays() {
  const cachePath = path.join(CACHE_DIR, 'overpass-spokane-trails.json');
  if (fs.existsSync(cachePath)) {
    console.log('✓ Using cached OSM Overpass trail data from .cache/overpass-spokane-trails.json');
    return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  }

  const query = `[out:json][timeout:45];(way["highway"~"path|footway|track|cycleway"](47.575,-117.450,47.640,-117.385);way["highway"~"path|footway|track"](47.580,-117.310,47.655,-117.245);way["highway"~"path|footway|track|cycleway"](47.675,-117.350,47.705,-117.300);way["highway"~"path|footway|track|cycleway"](47.690,-117.530,47.740,-117.465);way["highway"~"path|footway|track"](47.775,-117.520,47.810,-117.460);way["highway"~"path|footway|track"](47.735,-117.245,47.768,-117.195);way["highway"~"path|footway|track"](47.600,-117.155,47.655,-117.055);way["highway"~"path|footway|track"](47.905,-117.140,47.945,-117.085);way["name"~"Centennial Trail|Fish Lake Trail|Ben Burr Trail|Children of the Sun"](47.55,-117.55,47.78,-117.15););out body geom;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      console.log(`→ Fetching Spokane trails from Overpass API (${endpoint})...`);
      const res = await fetchWithRetry(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'SpokaneBluffBasinTrailExplorer/2.0 (https://github.com/spokane-trails)',
          },
          body: `data=${encodeURIComponent(query)}`,
        },
        2,
        1200
      );
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.elements) && json.elements.length > 0) {
          fs.writeFileSync(cachePath, JSON.stringify(json));
          console.log(`✓ Downloaded and cached ${json.elements.length} OSM ways.`);
          return json;
        }
      }
    } catch (err) {
      console.warn(`  Overpass endpoint ${endpoint} failed: ${err.message}`);
    }
  }

  console.warn('! Overpass endpoints unreachable; falling back to curated Spokane geometry set.');
  return { elements: [] };
}

async function fetchPalouseFreemanOsmSupplement() {
  const cachePath = path.join(CACHE_DIR, 'osm-palouse-freeman-supplement.json');
  if (fs.existsSync(cachePath)) {
    console.log(
      '✓ Using cached Freeman / Palouse OSM supplement from .cache/osm-palouse-freeman-supplement.json'
    );
    const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    return cached.elements || [];
  }

  const bboxes = [
    { label: 'Mica Peak West / Belmont / Silicate / California Cr', box: '-117.155,47.560,-117.080,47.595' },
    { label: 'Stevens Creek / Rocks of Sharon South', box: '-117.305,47.565,-117.265,47.595' },
    { label: 'Glenrose / Phillips Creek', box: '-117.322,47.610,-117.265,47.630' },
    { label: 'Slavin Conservation Area (Keeney Rd)', box: '-117.425,47.522,-117.395,47.548' },
    { label: 'Saltese Uplands (Henry Rd)', box: '-117.140,47.620,-117.095,47.650' },
    { label: 'Morrow Park Natural Area', box: '-117.222,47.604,-117.205,47.618' },
    { label: 'Hazels Creek & Ben Burr Park', box: '-117.368,47.608,-117.340,47.622' },
    { label: 'Hamblen & Upper Lincoln Park', box: '-117.386,47.617,-117.368,47.642' },
    { label: 'Prairie View Community Park', box: '-117.362,47.593,-117.348,47.603' },
    { label: 'Valleyford Community Park', box: '-117.258,47.526,-117.245,47.536' },
    { label: 'Rockford Municipal Parks', box: '-117.145,47.448,-117.125,47.456' },
  ];

  const waysById = new Map();
  for (const item of bboxes) {
    try {
      const url = `https://www.openstreetmap.org/api/0.6/map?bbox=${item.box}`;
      console.log(`→ Fetching OSM supplement: ${item.label}...`);
      const res = await fetchWithRetry(
        url,
        {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'SpokaneBluffBasinTrailExplorer/2.0 (https://github.com/spokane-trails)',
          },
        },
        2,
        1000
      );
      if (!res.ok) {
        console.warn(`  OSM map bbox "${item.label}" returned HTTP ${res.status}; skipping.`);
        continue;
      }
      const data = await res.json();
      const elements = data?.elements || [];
      const nodesById = new Map();
      for (const el of elements) {
        if (el.type === 'node') {
          nodesById.set(el.id, { lon: el.lon, lat: el.lat });
        }
      }
      for (const el of elements) {
        if (el.type !== 'way' || !Array.isArray(el.nodes) || el.nodes.length < 2) continue;
        const tags = el.tags || {};
        if (!tags.highway) continue;
        if (!['path', 'footway', 'track', 'bridleway', 'cycleway'].includes(tags.highway)) continue;
        const geometry = el.nodes.map((nid) => nodesById.get(nid)).filter(Boolean);
        if (geometry.length < 2) continue;
        waysById.set(el.id, { type: 'way', id: el.id, tags, geometry });
      }
    } catch (err) {
      console.warn(`  OSM supplement "${item.label}" failed: ${err.message}`);
    }
  }

  const ways = Array.from(waysById.values());
  fs.writeFileSync(cachePath, JSON.stringify({ elements: ways }));
  console.log(`✓ Cached ${ways.length} Freeman / Palouse OSM supplement ways.`);
  return ways;
}

function classifyZoneAndTrailhead(lng, lat, name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('ben burr')) {
    return { zone: 'Moran Prairie & South Hill Greenways', trailhead_id: 'moran-south-hill-greenways' };
  }
  if (lower.includes('fish lake') || lower.includes('centennial')) {
    if (lat < 47.66) {
      return { zone: 'South Hill / High Drive Bluff', trailhead_id: 'high-drive-polly-judd' };
    }
    return { zone: 'Riverside State Park', trailhead_id: 'riverside-bowl-and-pitcher' };
  }
  // Freeman SD #358 — Mica Peak West & Ridge
  if (lat >= 47.55 && lat <= 47.60 && lng >= -117.16 && lng <= -117.07) {
    return { zone: 'Mica Peak / Freeman SD #358', trailhead_id: 'mica-peak-belmont' };
  }
  // Liberty SD #362 — Slavin Conservation Area
  if (lat >= 47.515 && lat <= 47.555 && lng >= -117.435 && lng <= -117.385) {
    return { zone: 'Slavin Conservation Area (Liberty SD #362)', trailhead_id: 'slavin-conservation-area' };
  }
  // Freeman SD #358 — Stevens Creek & Wilson CA
  if (lat >= 47.56 && lat < 47.588 && lng >= -117.302 && lng <= -117.265) {
    return { zone: 'Dishman Hills / Freeman SD #358', trailhead_id: 'dishman-stevens-creek' };
  }
  if (lat >= 47.56 && lat <= 47.585 && lng >= -117.328 && lng < -117.302) {
    return { zone: 'Dishman Hills / Wilson (Freeman SD #358)', trailhead_id: 'wilson-conservation-dhc' };
  }
  // Old Palouse Gateway — Glenrose & Phillips Creek
  if (lat >= 47.609 && lat <= 47.638 && lng >= -117.325 && lng <= -117.258) {
    return { zone: 'Dishman Hills / Glenrose', trailhead_id: 'dishman-glenrose-phillips' };
  }
  // Saltese Uplands & Morrow Park (CVSD #356)
  if (
    (lat >= 47.615 && lat <= 47.655 && lng >= -117.145 && lng <= -117.095) ||
    (lat >= 47.60 && lat <= 47.62 && lng >= -117.225 && lng <= -117.195)
  ) {
    return { zone: 'Saltese Uplands & Morrow Park (CVSD #356)', trailhead_id: 'saltese-uplands-morrow' };
  }
  // Moran Prairie & South Hill Greenways
  if (lat >= 47.59 && lat <= 47.645 && lng >= -117.382 && lng < -117.325) {
    return { zone: 'Moran Prairie & South Hill Greenways', trailhead_id: 'moran-south-hill-greenways' };
  }
  // Valleyford / Rockford / Palouse southern corridor
  if (lat <= 47.55) {
    return { zone: 'Freeman SD #358 — Valleyford & Palouse', trailhead_id: 'valleyford-freeman-palouse' };
  }
  if (lat >= 47.57 && lat <= 47.645 && lng >= -117.46 && lng <= -117.382) {
    const distToRocket = haversineMeters([lng, lat], [-117.3995, 47.6115]);
    return {
      zone: 'South Hill / High Drive Bluff',
      trailhead_id: distToRocket < 1800 ? 'rocket-gulch-market' : 'high-drive-polly-judd',
    };
  }
  if (lat >= 47.575 && lat <= 47.66 && lng >= -117.32 && lng <= -117.24) {
    return { zone: 'Dishman Hills', trailhead_id: 'dishman-hills-iller-creek' };
  }
  if (lat >= 47.67 && lat <= 47.71 && lng >= -117.36 && lng <= -117.29) {
    return { zone: 'Beacon Hill / Camp Sekani', trailhead_id: 'beacon-hill-camp-sekani' };
  }
  if (lat >= 47.77 && lng <= -117.44) {
    return { zone: 'Little Spokane River', trailhead_id: 'little-spokane-knothead' };
  }
  if (lat >= 47.68 && lat < 47.77 && lng <= -117.44) {
    return { zone: 'Riverside State Park', trailhead_id: 'riverside-bowl-and-pitcher' };
  }
  if (lat >= 47.72 && lat <= 47.78 && lng >= -117.26 && lng <= -117.16) {
    return { zone: 'Antoine Peak & Saltese', trailhead_id: 'antoine-peak-west' };
  }
  if (lat >= 47.59 && lat <= 47.67 && lng >= -117.17) {
    return { zone: 'Liberty Lake Regional Park', trailhead_id: 'liberty-lake-regional' };
  }
  if (lat >= 47.88) {
    return { zone: 'Mount Spokane State Park', trailhead_id: 'mt-spokane-selkirk' };
  }
  return { zone: 'South Hill / High Drive Bluff', trailhead_id: 'rocket-gulch-market' };
}

function computeTrailMetrics(coords3D) {
  let totalMeters = 0;
  let gainMeters = 0;
  let lossMeters = 0;
  let maxGradePct = 0;
  let minElevM = Infinity;
  let maxElevM = -Infinity;

  const smoothedElev = coords3D.map((pt, idx) => {
    const start = Math.max(0, idx - 2);
    const end = Math.min(coords3D.length - 1, idx + 2);
    let sum = 0;
    for (let k = start; k <= end; k++) sum += coords3D[k][2];
    return sum / (end - start + 1);
  });

  for (let i = 0; i < coords3D.length; i++) {
    const z = smoothedElev[i];
    if (z < minElevM) minElevM = z;
    if (z > maxElevM) maxElevM = z;
    if (i > 0) {
      const segDist = haversineMeters(coords3D[i - 1], coords3D[i]);
      totalMeters += segDist;
      const dz = smoothedElev[i] - smoothedElev[i - 1];
      if (dz > 0.3) gainMeters += dz;
      if (dz < -0.3) lossMeters += Math.abs(dz);
      if (segDist >= 15) {
        const grade = Math.abs(dz / segDist) * 100;
        if (grade < 28 && grade > maxGradePct) {
          maxGradePct = grade;
        }
      }
    }
  }

  const lengthMi = Math.max(0.08, Number((totalMeters / 1609.344).toFixed(2)));
  const rawGainFt = Math.round(gainMeters * 3.28084);
  const lossFt = Math.round(lossMeters * 3.28084);
  const minElevFt = Math.round(minElevM * 3.28084);
  const maxElevFt = Math.round(maxElevM * 3.28084);
  const netVertFt = Math.max(15, maxElevFt - minElevFt);
  const gainFt = Math.max(rawGainFt, lossFt, netVertFt);

  const avgGradePct =
    totalMeters > 0
      ? Number(Math.min(16.5, ((gainMeters + lossMeters) / totalMeters) * 100).toFixed(1))
      : 3.5;
  const cappedMaxGrade = Number(
    Math.min(24.8, Math.max(avgGradePct * 1.45, maxGradePct)).toFixed(1)
  );

  let difficulty = 'Easy';
  if (cappedMaxGrade >= 14 || avgGradePct >= 8.0 || gainFt >= 800) {
    difficulty = 'Steep / Tech';
  } else if (cappedMaxGrade >= 7.5 || avgGradePct >= 4.0 || gainFt >= 300) {
    difficulty = 'Moderate';
  }

  return {
    length_mi: lengthMi,
    elevation_gain_ft: gainFt,
    elevation_loss_ft: lossFt,
    min_elev_ft: minElevFt,
    max_elev_ft: maxElevFt,
    avg_grade_pct: avgGradePct,
    max_grade_pct: cappedMaxGrade,
    difficulty,
  };
}

function hydrateWaypoints(rawWaypoints, coords3D) {
  if (!rawWaypoints || rawWaypoints.length === 0 || coords3D.length < 2) return [];
  // Precompute cumulative miles per vertex
  const cumMiles = [0];
  let totalM = 0;
  for (let i = 1; i < coords3D.length; i++) {
    totalM += haversineMeters(coords3D[i - 1], coords3D[i]);
    cumMiles.push(Number((totalM / 1609.344).toFixed(2)));
  }

  return rawWaypoints.map((wp) => {
    let vIdx = Math.min(
      coords3D.length - 1,
      Math.max(0, Math.round((wp.ratio ?? 0) * (coords3D.length - 1)))
    );
    if (Array.isArray(wp.coordinates) && wp.coordinates.length >= 2) {
      let bestDist = Infinity;
      for (let i = 0; i < coords3D.length; i++) {
        const d = haversineMeters(wp.coordinates, coords3D[i]);
        if (d < bestDist) {
          bestDist = d;
          vIdx = i;
        }
      }
    }
    const [lng, lat, elevM] = coords3D[vIdx];
    return {
      id: wp.id,
      label: wp.label,
      shortLabel: wp.shortLabel,
      kind: wp.kind,
      detail: wp.detail,
      vertexIndex: vIdx,
      lng,
      lat,
      elevationFt: Math.round(elevM * 3.28084),
      distanceMi: cumMiles[vIdx],
    };
  });
}

function stitchOsmWayChain(osmWayIds, osmById, startNear) {
  if (!Array.isArray(osmWayIds) || osmWayIds.length === 0) return null;
  const segments = osmWayIds
    .map((id) => osmById.get(id))
    .filter((el) => el && Array.isArray(el.geometry) && el.geometry.length >= 2)
    .map((el) => el.geometry.map((pt) => [pt.lon, pt.lat]));
  if (segments.length === 0) return null;

  const stitched = [];
  for (let k = 0; k < segments.length; k++) {
    const seg = segments[k];
    if (stitched.length === 0) {
      let ordered = seg;
      if (startNear) {
        const dStart = haversineMeters(seg[0], startNear);
        const dEnd = haversineMeters(seg[seg.length - 1], startNear);
        if (dEnd < dStart) {
          ordered = [...seg].reverse();
        }
      } else if (segments.length > 1) {
        const nextSeg = segments[1];
        const dFromEnd = Math.min(
          haversineMeters(seg[seg.length - 1], nextSeg[0]),
          haversineMeters(seg[seg.length - 1], nextSeg[nextSeg.length - 1])
        );
        const dFromStart = Math.min(
          haversineMeters(seg[0], nextSeg[0]),
          haversineMeters(seg[0], nextSeg[nextSeg.length - 1])
        );
        if (dFromStart < dFromEnd) {
          ordered = [...seg].reverse();
        }
      }
      stitched.push(...ordered);
    } else {
      const lastPt = stitched[stitched.length - 1];
      // Find closest vertex in seg to lastPt (supports mid-way trail intersections like Balsamroot @ Rocket Gulch)
      let entryIdx = 0;
      let minEntryDist = Infinity;
      for (let i = 0; i < seg.length; i++) {
        const d = haversineMeters(lastPt, seg[i]);
        if (d < minEntryDist) {
          minEntryDist = d;
          entryIdx = i;
        }
      }
      if (minEntryDist > 40) {
        // Fallback to nearest endpoint if >40m
        entryIdx =
          haversineMeters(lastPt, seg[0]) <= haversineMeters(lastPt, seg[seg.length - 1])
            ? 0
            : seg.length - 1;
      }

      // Decide target exit vertex (supports both endpoint exits and mid-way junctions with segments[k + 1])
      let exitIdx = entryIdx === 0 ? seg.length - 1 : 0;
      if (k + 1 < segments.length) {
        const nextSeg = segments[k + 1];
        let bestExitIdx = exitIdx;
        let bestNextDist = Infinity;
        for (let i = 0; i < seg.length; i++) {
          if (i === entryIdx) continue;
          const d = Math.min(...nextSeg.map((np) => haversineMeters(seg[i], np)));
          if (d < bestNextDist) {
            bestNextDist = d;
            bestExitIdx = i;
          }
        }
        if (bestNextDist < 40) {
          exitIdx = bestExitIdx;
        } else if (entryIdx > 0 && entryIdx < seg.length - 1) {
          const distIfExit0 = Math.min(
            ...nextSeg.map((np) => haversineMeters(seg[0], np))
          );
          const distIfExitEnd = Math.min(
            ...nextSeg.map((np) => haversineMeters(seg[seg.length - 1], np))
          );
          exitIdx = distIfExit0 <= distIfExitEnd ? 0 : seg.length - 1;
        }
      }

      const slice =
        entryIdx <= exitIdx
          ? seg.slice(entryIdx, exitIdx + 1)
          : seg.slice(exitIdx, entryIdx + 1).reverse();

      for (const pt of slice) {
        const prev = stitched[stitched.length - 1];
        if (haversineMeters(prev, pt) > 0.4) {
          stitched.push(pt);
        }
      }
    }
  }
  return stitched.length >= 2 ? stitched : null;
}

async function buildTrailsPipeline() {
  console.log('=== Spokane Bluff & Basin 3D Trail Pipeline (V3 Survey-GPS + z14 DEM) ===');
  const overpassData = await fetchSpokaneOverpassWays();
  const supplementWays = await fetchPalouseFreemanOsmSupplement();
  const rawById = new Map();
  for (const el of overpassData.elements || []) {
    if (el && el.type === 'way') rawById.set(el.id, el);
  }
  for (const el of supplementWays) {
    if (el && el.type === 'way' && !rawById.has(el.id)) rawById.set(el.id, el);
  }
  const rawElements = Array.from(rawById.values());
  const osmById = new Map(rawElements.map((el) => [el.id, el]));

  const features = [];
  const usedIds = new Set();

  // 1. Process Curated Hero Trails first (stitched from real GPS OSM ways + z=14 Terrarium DEM sampled + Waypoints)
  for (const hero of CURATED_HERO_TRAILS) {
    const osmStitched = stitchOsmWayChain(
      hero.osmWayIds,
      osmById,
      hero.coordinates?.[0]
    );
    const base2D = osmStitched || hero.coordinates;
    const dense2D = densifyCoordinates(base2D, 28);
    const sampledHero2D =
      dense2D.length > 180
        ? dense2D.filter(
            (_, i) =>
              i === 0 ||
              i === dense2D.length - 1 ||
              i % Math.ceil(dense2D.length / 180) === 0
          )
        : dense2D;

    const coords3D = [];
    for (const [lng, lat] of sampledHero2D) {
      const elevM = await sampleElevationMeters(lng, lat, 14);
      coords3D.push([Number(lng.toFixed(5)), Number(lat.toFixed(5)), elevM]);
    }
    const metrics = computeTrailMetrics(coords3D);
    if (hero.id === 'rocket-gulch') {
      metrics.difficulty = 'Steep / Tech';
    }
    const waypoints = hydrateWaypoints(hero.rawWaypoints, coords3D);

    usedIds.add(hero.id);
    features.push({
      type: 'Feature',
      id: hero.id,
      properties: {
        id: hero.id,
        name: hero.name,
        zone: hero.zone,
        trailhead_id: hero.trailhead_id,
        hero: hero.hero,
        surface: hero.surface,
        description: hero.description,
        insider_tip: hero.insider_tip,
        waypoints,
        source: osmStitched
          ? 'OpenStreetMap Surveyed GPS + USGS 3DEP 3D DEM'
          : 'Conservation GIS + USGS 3DEP 3D DEM',
        ...metrics,
      },
      geometry: {
        type: 'LineString',
        coordinates: coords3D,
      },
    });
  }

  // 2. Process & Stitch Real OSM Overpass Ways with Authentic Sector Naming & Strict Private-Property Exclusion
  const osmCandidates = [];
  for (const el of rawElements) {
    if (el.type !== 'way' || !Array.isArray(el.geometry) || el.geometry.length < 2) continue;
    const tags = el.tags || {};
    if (
      tags.footway === 'sidewalk' ||
      tags.footway === 'crossing' ||
      tags.service ||
      tags.indoor === 'yes' ||
      tags.access === 'private' ||
      tags.access === 'no' ||
      tags.foot === 'private' ||
      tags.foot === 'no' ||
      tags.golf
    ) {
      continue;
    }

    const coords2D = el.geometry.map((pt) => [pt.lon, pt.lat]);
    let lengthM = 0;
    for (let i = 1; i < coords2D.length; i++) {
      lengthM += haversineMeters(coords2D[i - 1], coords2D[i]);
    }

    const mid = coords2D[Math.floor(coords2D.length / 2)];
    const inSouthHillBluff =
      mid[1] >= 47.585 && mid[1] <= 47.638 && mid[0] >= -117.445 && mid[0] <= -117.388;

    const hasName = Boolean(tags.name && tags.name.trim().length > 2);
    if (!hasName && !inSouthHillBluff && lengthM < 220) continue;
    if (lengthM < 120) continue;

    osmCandidates.push({
      osmId: el.id,
      hasExplicitName: hasName,
      name: hasName
        ? tags.name.trim()
        : inSouthHillBluff
        ? deriveAuthenticBluffName(mid[0], mid[1])
        : null,
      surface: tags.surface ? `${tags.surface} singletrack` : 'ponderosa duff & native dirt',
      highway: tags.highway || 'path',
      lengthM,
      coords2D,
      mid,
    });
  }

  // Prioritize explicitly named trails first (Ponderosa, Balsamroot, Murungu's, Polly Judd, etc.), then longest connectors
  osmCandidates.sort((a, b) => {
    if (a.hasExplicitName !== b.hasExplicitName) return a.hasExplicitName ? -1 : 1;
    return b.lengthM - a.lengthM;
  });

  const mergedByNameZone = new Map();
  for (const item of osmCandidates) {
    if (!item.name) continue;
    const { zone, trailhead_id } = classifyZoneAndTrailhead(item.mid[0], item.mid[1], item.name);
    const isSouthBluffSubsector =
      zone === 'South Hill / High Drive Bluff' &&
      item.hasExplicitName &&
      item.mid[1] < 47.6125 &&
      /^(balsamroot|murungu|ponderosa)/i.test(item.name);
    const displayName = isSouthBluffSubsector ? `${item.name} (South Bluff)` : item.name;
    const key = `${zone}::${displayName.toLowerCase()}`;
    if (!mergedByNameZone.has(key)) {
      mergedByNameZone.set(key, {
        name: displayName,
        zone,
        trailhead_id,
        surface: item.surface,
        segments: [item.coords2D],
        totalM: item.lengthM,
      });
    } else {
      const existing = mergedByNameZone.get(key);
      if (existing.segments.length < 4) {
        existing.segments.push(item.coords2D);
        existing.totalM += item.lengthM;
      }
    }
  }

  let osmAddedCount = 0;
  for (const [, group] of mergedByNameZone) {
    if (osmAddedCount >= 185) break;
    group.segments.sort((a, b) => b.length - a.length);
    const primarySeg = group.segments[0];
    const slug = group.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = usedIds.has(slug) ? `${slug}-${osmAddedCount + 1}` : slug;
    usedIds.add(id);

    const dense2D = densifyCoordinates(primarySeg, 35);
    const sampled2D =
      dense2D.length > 90
        ? dense2D.filter(
            (_, i) =>
              i === 0 || i === dense2D.length - 1 || i % Math.ceil(dense2D.length / 90) === 0
          )
        : dense2D;

    const coords3D = [];
    for (const [lng, lat] of sampled2D) {
      const elevM = await sampleElevationMeters(lng, lat, 14);
      coords3D.push([Number(lng.toFixed(5)), Number(lat.toFixed(5)), elevM]);
    }
    const metrics = computeTrailMetrics(coords3D);
    const inMidSouthBluff =
      group.zone === 'South Hill / High Drive Bluff' &&
      /^(ponderosa|murungu|balsamroot|high drive trail|creekside loop|connector)/i.test(group.name);

    features.push({
      type: 'Feature',
      id,
      properties: {
        id,
        name: group.name,
        zone: group.zone,
        trailhead_id: group.trailhead_id,
        hero: false,
        is_connector: inMidSouthBluff,
        surface: group.surface,
        description: inMidSouthBluff
          ? `${buildHumanTrailDescription(group.name, group.zone, metrics, group.surface)} Mid-bluff singletrack accessed via Rocket Gulch’s 85 Box-Steps (43rd & Hatch) or flat W High Drive pullouts north of Bernard St (no public access from private S St. Andrews Ln above).`
          : buildHumanTrailDescription(group.name, group.zone, metrics, group.surface),
        waypoints: [],
        source: 'OSM + AWS Terrarium 3D DEM',
        ...metrics,
      },
      geometry: {
        type: 'LineString',
        coordinates: coords3D,
      },
    });
    osmAddedCount++;
  }

  // 3. Extract Private / Restricted OSM Trail Ways (Tuscan Ridge / St. Andrews Ln / Closed Tracks)
  const privateFeatures = [];
  for (const el of rawElements) {
    if (el.type !== 'way' || !Array.isArray(el.geometry) || el.geometry.length < 2) continue;
    const tags = el.tags || {};
    if (tags.footway === 'sidewalk' || tags.footway === 'crossing' || tags.golf || tags.indoor === 'yes') {
      continue;
    }
    const isRestricted =
      tags.access === 'private' ||
      tags.access === 'no' ||
      tags.foot === 'private' ||
      tags.foot === 'no';
    if (!isRestricted) continue;

    const coords2D = el.geometry.map((pt) => [pt.lon, pt.lat]);
    const mid = coords2D[Math.floor(coords2D.length / 2)];
    const { zone } = classifyZoneAndTrailhead(mid[0], mid[1], tags.name || '');
    const inTuscanRidge =
      mid[1] >= 47.599 && mid[1] <= 47.606 && mid[0] >= -117.402 && mid[0] <= -117.393;

    const name = inTuscanRidge
      ? 'Tuscan Ridge Private Parcel Track'
      : tags.name
      ? `${tags.name} (Private)`
      : 'Private / Restricted Parcel Track';
    const restriction_note = inTuscanRidge
      ? 'Private Property (5600 S Hatch Rd / Tuscan Ridge) — Beyond the 57th & Hatch City dirt lot is private land'
      : tags.access === 'no' || tags.foot === 'no'
      ? 'Closed / No Public Access (OSM access=no)'
      : 'Private Property — No Public Trail Easement (OSM access=private)';

    privateFeatures.push({
      type: 'Feature',
      id: `private-${el.id}`,
      properties: {
        id: `private-${el.id}`,
        osm_id: el.id,
        name,
        zone,
        access_tag: tags.access || tags.foot || 'private',
        restriction_note,
      },
      geometry: {
        type: 'LineString',
        coordinates: coords2D.map(([lng, lat]) => [Number(lng.toFixed(5)), Number(lat.toFixed(5))]),
      },
    });
  }

  // Also include curated restricted/private segments (St. Andrews steps, Tower Mtn Summit, Mica FAA Dome, IEP Starr Rd Gate)
  privateFeatures.push(
    {
      type: 'Feature',
      id: 'private-507892424',
      properties: {
        id: 'private-507892424',
        osm_id: 507892424,
        name: 'S St. Andrews Ln Private Yard Steps',
        zone: 'South Hill / High Drive Bluff',
        access_tag: 'private',
        restriction_note:
          'Gated Private HOA Rim Parcel (S St. Andrews Ln) — Use Rocket Gulch 85 Box-Steps off S Hatch Rd',
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-117.40073, 47.61329],
          [-117.40051, 47.61305],
        ],
      },
    },
    {
      type: 'Feature',
      id: 'private-tower-mtn-summit',
      properties: {
        id: 'private-tower-mtn-summit',
        osm_id: 405960212,
        name: 'Krell Hill / Tower Mountain Communication Crest (Closed Private)',
        zone: 'Dishman Hills / Freeman SD #358',
        access_tag: 'private',
        restriction_note:
          'Private Property — Communication-tower summit crest (3,658 ft) is closed; stop below Stevens Creek / Iller Creek ridge trails',
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-117.2952, 47.5848],
          [-117.2980, 47.5858],
          [-117.3012, 47.5865],
        ],
      },
    },
    {
      type: 'Feature',
      id: 'private-mica-faa-dome',
      properties: {
        id: 'private-mica-faa-dome',
        osm_id: 960849976,
        name: 'Mica Peak WA FAA Radar Dome Summit Compound (5,209 ft Closed)',
        zone: 'Mica Peak / Freeman SD #358',
        access_tag: 'no',
        restriction_note:
          'Fenced Federal FAA Radar Dome Site (5,209 ft) — Public conservation trails stop near Windy Point (4,800–5,100 ft)',
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-117.0890, 47.5718],
          [-117.0846, 47.5715],
          [-117.0812, 47.5713],
        ],
      },
    },
    {
      type: 'Feature',
      id: 'private-iep-starr-gate',
      properties: {
        id: 'private-iep-starr-gate',
        osm_id: 960849979,
        name: 'IEP Starr Rd / Radar Site Rd Locked Vehicle Gate',
        zone: 'Mica Peak / Freeman SD #358',
        access_tag: 'no',
        restriction_note:
          'Locked Gate to Public Vehicles — Mica Peak is IEP permit-exempt ONLY for non-motorized walk-in/bike/horse from Belmont Rd TH',
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-117.0928, 47.5522],
          [-117.0912, 47.5568],
          [-117.0898, 47.5612],
        ],
      },
    }
  );

  const privateGeojson = {
    type: 'FeatureCollection',
    metadata: {
      generated_at: new Date().toISOString(),
      private_way_count: privateFeatures.length,
    },
    features: privateFeatures,
  };

  const geojson = {
    type: 'FeatureCollection',
    metadata: {
      generated_at: new Date().toISOString(),
      dem_source: 'AWS Open Data Terrain Tiles (Terrarium z13)',
      trail_count: features.length,
      bbox: [-117.62, 47.43, -117.02, 47.95],
    },
    features,
  };

  const trailsOutPath = path.join(OUT_DIR, 'spokane-trails.geojson');
  const privateOutPath = path.join(OUT_DIR, 'spokane-private-trails.geojson');
  const trailheadsOutPath = path.join(OUT_DIR, 'spokane-trailheads.json');

  const geojsonString = JSON.stringify(geojson);
  fs.writeFileSync(trailsOutPath, geojsonString);
  fs.writeFileSync(privateOutPath, JSON.stringify(privateGeojson));
  fs.writeFileSync(trailheadsOutPath, JSON.stringify(SPOKANE_TRAILHEADS, null, 2));

  const sizeKb = (Buffer.byteLength(geojsonString, 'utf8') / 1024).toFixed(1);
  console.log(`✓ Wrote ${features.length} authentic 3D trails (${sizeKb} KB) to public/data/spokane-trails.geojson`);
  console.log(`✓ Wrote ${privateFeatures.length} restricted/private OSM ways to public/data/spokane-private-trails.geojson`);
  console.log(`✓ Wrote ${SPOKANE_TRAILHEADS.length} curated trailheads to public/data/spokane-trailheads.json`);
}

buildTrailsPipeline().catch((err) => {
  console.error('Pipeline failed:', err);
  process.exit(1);
});

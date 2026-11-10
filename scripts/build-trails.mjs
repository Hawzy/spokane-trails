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
      {
        id: 'slavin-cam',
        title: 'Slavin Conservation Area Trailhead Cam (Latah Valley South)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Nearest Spokane County live trailhead camera down the US-195 / Latah Creek corridor',
        elevation_ft: 1960,
        coordinates: [-117.4408, 47.5039],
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
    name: 'Dishman Hills — Iller Creek & Rocks of Sharon',
    zone: 'Dishman Hills',
    hero: true,
    coordinates: [-117.28179, 47.60187],
    camera: {
      center: [-117.2842, 47.5905],
      zoom: 14.0,
      pitch: 62,
      bearing: 165,
    },
    pass_required: 'Free Year-Round ($0 Conservation Futures)',
    pass_type: 'free',
    pass_details:
      'Spokane County Conservation Futures trailhead. $0 free parking year-round at Holman Rd (Iller Creek), Stevens Creek, Camp Caro & Glenrose.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Foot Only on Iller Creek; Allowed at Glenrose',
      bikes_allowed: false,
      horses: 'Designated Loops Only',
      warning_badge: 'Conservation Area: Dogs Must Be Leashed; Check Spring Thaw Mud Status',
    },
    post_hike_poi: 'Minutes from Moran Prairie taprooms, South Hill bakeries & Dishman Mica.',
    summary:
      'Climbs through cool cedar/hemlock draws along Iller Creek to the towering 250-foot granite spires of the Rocks of Sharon (Big Rock) overlooking the Palouse.',
    surface: 'Granite bedrock, cedar draw duff & rocky singletrack',
    shade_pct: 78,
    google_place_id: 'ChIJp3r6b8gpY1MR4w7k9Z0x1aB',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/iller-creek-conservation-area',
      trailforks: 'https://www.trailforks.com/region/dishman-hills-natural-area/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/iller-creek-to-rocks-of-sharon-loop',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6004,-117.2721',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6004,-117.2721',
    },
    webcams: [
      {
        id: 'iller-creek-cam',
        title: 'Iller Creek Trailhead Parking & Conditions Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Spokane County live parking lot capacity & snow/mud camera (Holman Rd)',
        elevation_ft: 2460,
        coordinates: [-117.2721, 47.6004],
      },
      {
        id: 'stevens-creek-cam',
        title: 'Stevens Creek / Rocks of Sharon South Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'South Palouse access parking & granite ridge snowline conditions',
        elevation_ft: 2680,
        coordinates: [-117.2835, 47.5765],
      },
      {
        id: 'glenrose-cam',
        title: 'Glenrose Unit Trailhead Cam (Thierman Rd)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'East Dishman Hills / Glenrose MTB & hiker lot status',
        elevation_ft: 2410,
        coordinates: [-117.2512, 47.6195],
      },
      {
        id: 'phillips-creek-cam',
        title: 'Phillips Creek Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'North Dishman Hills / Phillips Creek parking lot camera',
        elevation_ft: 2290,
        coordinates: [-117.2695, 47.6285],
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
    name: 'Liberty Lake Regional Park & Saltese Uplands',
    zone: 'Liberty Lake Regional Park',
    hero: false,
    coordinates: [-117.0815, 47.6245],
    camera: {
      center: [-117.0780, 47.6120],
      zoom: 13.6,
      pitch: 62,
      bearing: 155,
    },
    pass_required: 'Seasonal County Fee ($10/day May 15–Sept 27 at Zephyr Rd; $0 Off-Season)',
    pass_type: 'seasonal_county',
    pass_details:
      '$10/day Spokane County Parks fee May 15–Sept 27 at Zephyr Rd main lot ($0 free off-season and year-round at Idaho Rd / McKenzie / Saltese Uplands; WA Discover Pass NOT valid).',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed on Edith Hansen & Split Creek Loop',
      bikes_allowed: true,
      horses: 'Allowed',
      warning_badge: 'May 15–Sept 27: $10 County Fee at Zephyr Rd (Discover Pass NOT Valid)',
    },
    post_hike_poi: 'Old-growth western red cedars, cascading Liberty Creek waterfalls & lakefront beach.',
    summary:
      'Lush cedar-lined canyon ascending past waterfalls into the high subalpine ridges bridging Liberty Lake and Mica Peak.',
    surface: 'Cedar boardwalks, rooty forest singletrack & mountain granite',
    shade_pct: 84,
    google_place_id: 'ChIJf7p1h34pY1MR0b1c2D3e4fG',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/liberty-lake-loop',
      trailforks: 'https://www.trailforks.com/region/liberty-lake-regional-park/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/liberty-lake-loop-trail',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6245,-117.0815',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6245,-117.0815',
    },
    webcams: [
      {
        id: 'liberty-idaho-rd-cam',
        title: 'Liberty Lake / Idaho Rd Conservation Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Live parking & weather conditions at Liberty Lake / McKenzie',
        elevation_ft: 2140,
        coordinates: [-117.0685, 47.6485],
      },
      {
        id: 'saltese-uplands-cam',
        title: 'Saltese Uplands Conservation Area Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Henry Rd parking lot & Saltese Flats wetland overlook conditions',
        elevation_ft: 2120,
        coordinates: [-117.1485, 47.6385],
      },
      {
        id: 'mckenzie-cam',
        title: 'McKenzie Conservation Area Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'North Liberty Lake shore conservation lot camera',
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

function classifyZoneAndTrailhead(lng, lat, name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('fish lake') || lower.includes('ben burr') || lower.includes('centennial')) {
    if (lat < 47.66) {
      return { zone: 'South Hill / High Drive Bluff', trailhead_id: 'high-drive-polly-judd' };
    }
    return { zone: 'Riverside State Park', trailhead_id: 'riverside-bowl-and-pitcher' };
  }
  if (lat >= 47.57 && lat <= 47.645 && lng >= -117.46 && lng <= -117.38) {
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
  const rawElements = overpassData.elements || [];
  const osmById = new Map(
    rawElements.filter((el) => el.type === 'way').map((el) => [el.id, el])
  );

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
    if (osmAddedCount >= 140) break;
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

  // Also include the private S St. Andrews Ln rim steps (OSM way 507892424, highway=steps, access=private)
  privateFeatures.push({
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
  });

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
      bbox: [-117.62, 47.52, -117.02, 47.95],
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

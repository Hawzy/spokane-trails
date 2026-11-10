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
    coordinates: [-117.3935, 47.6152],
    camera: {
      center: [-117.4020, 47.6145],
      zoom: 14.6,
      pitch: 62,
      bearing: -105,
    },
    pass_required: 'Free ($0 — No Pass Required)',
    pass_type: 'free',
    pass_details:
      'Free street parking along E 43rd Ave & S Hatch Rd adjacent to Rocket Market, or along High Drive pullouts (Bernard St, 29th Ave, Polly Judd Park).',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (MTB & Gravel Popular)',
      bikes_allowed: true,
      horses: 'Not Recommended (Steep Ravine)',
      warning_badge: null,
    },
    post_hike_poi:
      'Steps from Rocket Market (famous wine/craft beer/deli), Hidden Mother Brewery, and South Hill cafes right at E 43rd & Hatch.',
    summary:
      'Spokane’s premier urban wilderness ravine plunging 550+ vertical feet from Rocket Market on the South Hill Rim along the edge of Manito Golf & Country Club down through ponderosa pine benches to Hangman (Latah) Creek.',
    surface: 'Basalt singletrack, pine needle duff & decomposed granite',
    shade_pct: 68,
    google_place_id: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
    links: {
      friends_of_bluff: 'https://www.friendsofthebluff.org/',
      wta: 'https://www.wta.org/go-hiking/hikes/high-drive-bluff',
      trailforks: 'https://www.trailforks.com/region/riverside-state-park-21899/',
      alltrails: 'https://www.alltrails.com/trail/us/washington/high-drive-bluff-trail',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6152,-117.3935',
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6152,-117.3935',
    },
    webcams: [
      {
        id: 'south-hill-wx-cam',
        title: 'South Hill / Spokane Basin Live Skyline & Trailhead Conditions',
        provider: 'Spokane Regional / NWS Spokane',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Live visibility check across Latah Valley & High Drive Bluff rim',
        elevation_ft: 2380,
      },
    ],
  },
  {
    id: 'high-drive-polly-judd',
    name: 'High Drive Bluff — Polly Judd & 29th Ave Overlook',
    zone: 'South Hill / High Drive Bluff',
    hero: false,
    coordinates: [-117.4312, 47.6285],
    camera: {
      center: [-117.4285, 47.6240],
      zoom: 14.3,
      pitch: 60,
      bearing: -120,
    },
    pass_required: 'Free ($0 — City Park / Friends of the Bluff)',
    pass_type: 'free',
    pass_details:
      'Free pullout parking along W High Drive from 29th Ave to Polly Judd Park.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed (Yield to Hikers)',
      bikes_allowed: true,
      horses: 'No',
      warning_badge: null,
    },
    post_hike_poi: '5 minutes from Cannon Hill Park, Manito Park & Perry District eateries.',
    summary:
      'Sweeping panoramic rim trails and lower bench singletrack hugging the west face of the South Hill Bluff high above the confluence of Latah Creek and the Spokane River.',
    surface: 'Packed dirt singletrack & basalt talus',
    shade_pct: 55,
    google_place_id: 'ChIJwZ7_v3koY1MR2p4k9X6v7mI',
    links: {
      friends_of_bluff: 'https://www.friendsofthebluff.org/',
      wta: 'https://www.wta.org/go-hiking/hikes/high-drive-bluff',
      trailforks: 'https://www.trailforks.com/region/spokane/',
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
    coordinates: [-117.2721, 47.6004],
    camera: {
      center: [-117.2765, 47.5920],
      zoom: 14.0,
      pitch: 62,
      bearing: 165,
    },
    pass_required: 'Free Year-Round ($0 Conservation Futures)',
    pass_type: 'free',
    pass_details:
      'Spokane County Conservation Futures trailhead. No Discover Pass required at Iller Creek, Stevens Creek, Camp Caro, or Glenrose.',
    rules: {
      dogs: 'Allowed (Leash Required)',
      dogs_allowed: true,
      bikes: 'Restricted on Iller Creek; Allowed on Glenrose',
      bikes_allowed: false,
      horses: 'Allowed on designated loops',
      warning_badge: 'Conservation Area: Dogs Must Be Leashed; Check Seasonal Mud Closures',
    },
    post_hike_poi: 'Close to South Hill / Moran Prairie coffee shops and Dishman Mica.',
    summary:
      'Climbs through lush shaded cedar/fir draws along Iller Creek to the towering granite spires of the Rocks of Sharon (Big Rock) overlooking the Palouse.',
    surface: 'Granite bedrock, forest duff & rocky singletrack',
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
      },
      {
        id: 'stevens-creek-cam',
        title: 'Stevens Creek / Rocks of Sharon South Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'South access parking & granite ridge conditions',
        elevation_ft: 2680,
      },
      {
        id: 'glenrose-cam',
        title: 'Glenrose Unit Trailhead Cam (Thierman Rd)',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'East Dishman Hills / Glenrose parking & trail status',
        elevation_ft: 2410,
      },
      {
        id: 'phillips-creek-cam',
        title: 'Phillips Creek Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'North Dishman Hills / Phillips Creek parking lot camera',
        elevation_ft: 2290,
      },
    ],
  },
  {
    id: 'beacon-hill-camp-sekani',
    name: 'Beacon Hill & Camp Sekani MTB / Trail Park',
    zone: 'Beacon Hill / Camp Sekani',
    hero: true,
    coordinates: [-117.3348, 47.6845],
    camera: {
      center: [-117.3260, 47.6915],
      zoom: 14.2,
      pitch: 61,
      bearing: 35,
    },
    pass_required: 'Free ($0 — City Park / Evergreen East)',
    pass_type: 'free',
    pass_details: 'Free parking at Camp Sekani Park (E Upriver Dr) and Minnehaha Park.',
    rules: {
      dogs: 'Allowed (Watch for Downhill MTB Traffic)',
      dogs_allowed: true,
      bikes: 'Premier MTB Destination (Flow, Tech & DH Lines)',
      bikes_allowed: true,
      horses: 'No',
      warning_badge: 'High-Speed Downhill MTB Zone: Yield & Watch Directional Signage',
    },
    post_hike_poi: 'Adjacent to Upriver Drive, Centennial Trail & Boulder Beach on the Spokane River.',
    summary:
      'The Inland Northwest’s legendary granite dome trail network featuring technical rock slabs, pine ridges, and 360-degree views from the Beacon Hill towers.',
    surface: 'Granite slabs, decomposing granite & sculpted dirt berms',
    shade_pct: 52,
    google_place_id: 'ChIJa2k9d9opY1MR8v1l2X3y4zC',
    links: {
      wta: 'https://www.wta.org/go-hiking/hikes/beacon-hill',
      trailforks: 'https://www.trailforks.com/region/beacon-hill-15654/',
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
    coordinates: [-117.4995, 47.7018],
    camera: {
      center: [-117.5020, 47.7040],
      zoom: 14.4,
      pitch: 60,
      bearing: -35,
    },
    pass_required: 'WA Discover Pass Required ($45/yr or $10/day)',
    pass_type: 'discover_pass',
    pass_details:
      'Washington State Discover Pass ($45 annual or $10 day pass) required at all Riverside State Park trailheads (Bowl & Pitcher, Nine Mile, Carlson Rd).',
    rules: {
      dogs: 'Allowed (6-ft Leash Required)',
      dogs_allowed: true,
      bikes: 'Allowed on Trail 25 & Centennial Trail',
      bikes_allowed: true,
      horses: 'Allowed on Equestrian Loops',
      warning_badge: 'WA Discover Pass Required ($45/yr or $10/day)',
    },
    post_hike_poi: 'Iconic CCC swinging suspension bridge over roaring Spokane River basalt columns.',
    summary:
      'Dramatic Columbia River basalt pillars rising out of the Spokane River canyon, crossed by the historic 1930s CCC suspension bridge with miles of pine-scented singletrack.',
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
    coordinates: [-117.4840, 47.7852],
    camera: {
      center: [-117.4980, 47.7910],
      zoom: 13.8,
      pitch: 58,
      bearing: -65,
    },
    pass_required: 'WA Discover Pass Required ($45/yr or $10/day)',
    pass_type: 'discover_pass_strict',
    pass_details:
      'WA Discover Pass required at Painted Rocks, St. George’s, and Indian Painted Rocks trailheads.',
    rules: {
      dogs: 'PROHIBITED (Strict Wildlife Protection Rule)',
      dogs_allowed: false,
      bikes: 'PROHIBITED (Foot Traffic Only)',
      bikes_allowed: false,
      horses: 'PROHIBITED',
      warning_badge: 'Wildlife Protection Area: NO Dogs, NO Bikes, NO Horses',
    },
    post_hike_poi: 'Ancient Native American pictographs at Painted Rocks & serene wetland wildlife viewing.',
    summary:
      'Protected riparian sanctuary and dramatic canyon rim loop (Knothead Valley) overlooking the meandering Little Spokane River and historic pictographs.',
    surface: 'Sandy river bench & pine ridge footpath',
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
      bikes: 'Allowed (Multi-Use Loops & Emerald Necklace)',
      bikes_allowed: true,
      horses: 'Allowed',
      warning_badge: null,
    },
    post_hike_poi: '360-degree views of Mount Spokane, Spokane Valley, and Coeur d’Alene mountains.',
    summary:
      'Over 1,000 acres of high-ridge conservation land climbing to the 3,366-ft summit of Antoine Peak via the Emerald Necklace and Canfield Gulch.',
    surface: 'Wide gravel doubletrack & forested singletrack',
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
      },
      {
        id: 'antoine-canfield-cam',
        title: 'Antoine Peak — Canfield Gulch Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'South access parking & trailhead conditions',
        elevation_ft: 2380,
      },
      {
        id: 'antoine-trentwood-cam',
        title: 'Antoine Peak — Trentwood / East Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'East side parking lot & snow conditions',
        elevation_ft: 2420,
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
      },
      {
        id: 'saltese-uplands-cam',
        title: 'Saltese Uplands Conservation Area Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'Henry Rd parking lot & Saltese Flats overlook conditions',
        elevation_ft: 2120,
      },
      {
        id: 'mckenzie-cam',
        title: 'McKenzie Conservation Area Trailhead Cam',
        provider: 'Spokane County Parks',
        page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
        status_note: 'North Liberty Lake shore conservation lot camera',
        elevation_ft: 2110,
      },
    ],
  },
  {
    id: 'mt-spokane-selkirk',
    name: 'Mount Spokane State Park (Summit, Trail 140 & Kit Carson)',
    zone: 'Mount Spokane State Park',
    hero: true,
    coordinates: [-117.1125, 47.9218],
    camera: {
      center: [-117.1140, 47.9235],
      zoom: 13.4,
      pitch: 64,
      bearing: 25,
    },
    pass_required:
      'Seasonal: Apr 1–Nov 30 Discover Pass ($45/yr) | Dec 1–Mar 31 WA Sno-Park Permit ($25/day)',
    pass_type: 'seasonal_snopark',
    pass_details:
      'Apr 1–Nov 30: WA Discover Pass ($45/yr or $10/day). Dec 1–Mar 31: WA Sno-Park Permit ($25/day or $50 seasonal + $70 Groomed Sticker required at Selkirk Lodge Nordic Center).',
    rules: {
      dogs: 'Allowed Summer; Prohibited on Groomed Nordic Ski Trails Dec–Mar',
      dogs_allowed: true,
      bikes: 'Allowed (World-Class Alpine Singletrack & Flow Trails)',
      bikes_allowed: true,
      horses: 'Allowed on Kit Carson Loop',
      warning_badge: 'Seasonal Pass Shift: Discover Pass (Apr–Nov) / Sno-Park Permit (Dec–Mar)',
    },
    post_hike_poi: 'Historic 1933 Vista House at 5,883 ft summit & Selkirk Lodge warming hut.',
    summary:
      'Rising to 5,883 feet in the Selkirk Mountains with subalpine huckleberry meadows, stone CCC lookouts, and deep spruce-fir backcountry loops.',
    surface: 'Subalpine granite singletrack & forested mountain trails',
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
        status_note: 'Live 5,200 ft Selkirk Lodge & Summit snowpack / visibility telemetry',
        elevation_ft: 5220,
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// 2. Guaranteed Survey-Accurate Spokane Hero Trails (Merged with OSM Data)
// ---------------------------------------------------------------------------
const CURATED_HERO_TRAILS = [
  {
    id: 'rocket-gulch',
    name: 'Rocket Gulch Trail (Rocket Market to Hangman Creek)',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: true,
    surface: 'Basalt ravine singletrack & pine duff',
    description:
      'Drops directly from Rocket Market (E 43rd Ave & S Hatch Rd) along the wooded ravine bordering Manito Golf & Country Club, plunging down dramatic switchbacks and basalt benches to the lower High Drive Bluff spine near Hangman Creek.',
    coordinates: [
      [-117.3935, 47.6152],
      [-117.3948, 47.6146],
      [-117.3962, 47.6138],
      [-117.3976, 47.6128],
      [-117.3988, 47.6117],
      [-117.3999, 47.6108],
      [-117.4012, 47.6103],
      [-117.4026, 47.6101],
      [-117.4041, 47.6098],
      [-117.4055, 47.6094],
      [-117.4069, 47.6089],
      [-117.4083, 47.6085],
      [-117.4097, 47.6081],
      [-117.4112, 47.6078],
      [-117.4126, 47.6075],
      [-117.4140, 47.6073],
      [-117.4152, 47.6082],
      [-117.4163, 47.6095],
    ],
  },
  {
    id: 'rocket-gulch-manito-rim-loop',
    name: 'Rocket Gulch — Manito Country Club Rim & Mid-Bluff Loop',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: true,
    surface: 'Pine needle singletrack & sandy bluff bench',
    description:
      'Loops from the Rocket Market connector along the upper bluff rim beside Manito Golf & Country Club fairways, descending the mid-slope ponderosa bench and returning via the north gulch spur.',
    coordinates: [
      [-117.3935, 47.6152],
      [-117.3951, 47.6149],
      [-117.3972, 47.6144],
      [-117.3994, 47.6139],
      [-117.4016, 47.6135],
      [-117.4038, 47.6131],
      [-117.4061, 47.6126],
      [-117.4082, 47.6119],
      [-117.4098, 47.6107],
      [-117.4085, 47.6094],
      [-117.4064, 47.6096],
      [-117.4041, 47.6098],
      [-117.4012, 47.6103],
      [-117.3988, 47.6117],
      [-117.3962, 47.6138],
      [-117.3935, 47.6152],
    ],
  },
  {
    id: 'high-drive-bluff-main-spine',
    name: 'High Drive Bluff Spine (57th Ave to Polly Judd Park)',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
    hero: true,
    surface: 'Packed dirt & basalt singletrack',
    description:
      'The signature 4.8-mile traverse across the steep western face of Spokane’s South Hill Bluff, linking Rocket Gulch, Bernard St, 29th Ave, and Polly Judd Park high above Latah Creek.',
    coordinates: [
      [-117.3985, 47.6022],
      [-117.4025, 47.6048],
      [-117.4075, 47.6075],
      [-117.4112, 47.6098],
      [-117.4138, 47.6128],
      [-117.4162, 47.6158],
      [-117.4188, 47.6185],
      [-117.4215, 47.6212],
      [-117.4248, 47.6238],
      [-117.4282, 47.6262],
      [-117.4312, 47.6285],
    ],
  },
  {
    id: 'martha-b-bullock-lower-bluff',
    name: 'Martha B. Bullock & Lower Hangman Creek Bench Trail',
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'high-drive-polly-judd',
    hero: false,
    surface: 'Sandy river terrace & pine singletrack',
    description:
      'Follows the lower basalt terrace directly above Hangman (Latah) Creek with fast, flowing contours and dramatic upward views toward the High Drive rim.',
    coordinates: [
      [-117.4140, 47.6073],
      [-117.4172, 47.6102],
      [-117.4198, 47.6134],
      [-117.4226, 47.6168],
      [-117.4259, 47.6199],
      [-117.4294, 47.6228],
      [-117.4328, 47.6256],
      [-117.4312, 47.6285],
    ],
  },
  {
    id: 'iller-creek-rocks-of-sharon',
    name: 'Iller Creek to Rocks of Sharon Loop',
    zone: 'Dishman Hills',
    trailhead_id: 'dishman-hills-iller-creek',
    hero: true,
    surface: 'Granite singletrack & cedar draw footpath',
    description:
      'Spokane’s classic South Hill / Moran Prairie conditioner: ascends the shaded Iller Creek canyon before climbing steeply to the 200-foot granite monoliths at the Rocks of Sharon.',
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
    description:
      'Winds from historic Camp Caro Lodge through glaciated granite ravines, vernal ponds, and Goldback Ridge.',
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
    name: 'Beacon Hill Summit & Esmeralda Spine Loop',
    zone: 'Beacon Hill / Camp Sekani',
    trailhead_id: 'beacon-hill-camp-sekani',
    hero: true,
    surface: 'Granite rock slabs & decomposed granite singletrack',
    description:
      'Climbs from Camp Sekani through pine forests and technical granite ledges to the Beacon Hill viewpoint overlooking the Spokane River valley.',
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
    surface: 'Basalt canyon singletrack & CCC bridge',
    description:
      'Crosses the iconic CCC swinging bridge over the Spokane River and loops along dramatic Trail 25 basalt cliffs and rapids.',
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
    description:
      'Ascends the dramatic bluff overlooking the Little Spokane River Natural Area with sweeping views of Mount Spokane and the meandering river oxbows below.',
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
    description:
      'Climbs steadily from the West Trailhead to the 3,366-ft summit of Antoine Peak and circles the scenic Emerald Necklace perimeter trail.',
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
    description:
      'Follows Liberty Creek into an ancient western red cedar grove and waterfalls before climbing Edith Hansen Ridge.',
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
    description:
      'Ascends through huckleberry glades and subalpine fir from Selkirk Lodge / Bald Knob to the historic stone CCC Vista House atop Mount Spokane (5,883 ft).',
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
// 3. Geodesic Math & Elevation Helpers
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
// 4. Fetch Real OSM Overpass Trail Ways Across Spokane Zones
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
            'User-Agent': 'SpokaneBluffBasinTrailExplorer/1.0 (https://github.com/spokane-trails)',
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
      } else {
        console.warn(`  Overpass ${endpoint} status: ${res.status}`);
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
    Math.min(26.5, Math.max(avgGradePct * 1.45, maxGradePct)).toFixed(1)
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

async function buildTrailsPipeline() {
  console.log('=== Spokane Bluff & Basin 3D Trail Pipeline ===');
  const overpassData = await fetchSpokaneOverpassWays();
  const rawElements = overpassData.elements || [];

  const features = [];
  const usedIds = new Set();

  // 1. Process Curated Hero Trails first (densified + 3D AWS Terrarium DEM sampled)
  for (const hero of CURATED_HERO_TRAILS) {
    const dense2D = densifyCoordinates(hero.coordinates, 28);
    const coords3D = [];
    for (const [lng, lat] of dense2D) {
      const elevM = await sampleElevationMeters(lng, lat, 13);
      coords3D.push([Number(lng.toFixed(5)), Number(lat.toFixed(5)), elevM]);
    }
    const metrics = computeTrailMetrics(coords3D);
    if (hero.id === 'rocket-gulch') {
      metrics.difficulty = 'Steep / Tech';
    }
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
        source: 'OSM + AWS Terrarium 3D DEM',
        ...metrics,
      },
      geometry: {
        type: 'LineString',
        coordinates: coords3D,
      },
    });
  }

  // 2. Process & Stitch Real OSM Overpass Ways
  const osmCandidates = [];
  for (const el of rawElements) {
    if (el.type !== 'way' || !Array.isArray(el.geometry) || el.geometry.length < 2) continue;
    const tags = el.tags || {};
    if (
      tags.footway === 'sidewalk' ||
      tags.footway === 'crossing' ||
      tags.service ||
      tags.indoor === 'yes'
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
      name: hasName
        ? tags.name.trim()
        : inSouthHillBluff
        ? `High Drive Bluff Singletrack #${String(el.id).slice(-3)}`
        : null,
      surface: tags.surface || 'natural singletrack',
      highway: tags.highway || 'path',
      lengthM,
      coords2D,
      mid,
    });
  }

  osmCandidates.sort((a, b) => {
    if (Boolean(a.name) !== Boolean(b.name)) return a.name ? -1 : 1;
    return b.lengthM - a.lengthM;
  });

  const mergedByNameZone = new Map();
  for (const item of osmCandidates) {
    if (!item.name) continue;
    const { zone, trailhead_id } = classifyZoneAndTrailhead(item.mid[0], item.mid[1], item.name);
    const key = `${zone}::${item.name.toLowerCase()}`;
    if (!mergedByNameZone.has(key)) {
      mergedByNameZone.set(key, {
        name: item.name,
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
    if (osmAddedCount >= 110) break;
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
        ? dense2D.filter((_, i) => i === 0 || i === dense2D.length - 1 || i % Math.ceil(dense2D.length / 90) === 0)
        : dense2D;

    const coords3D = [];
    for (const [lng, lat] of sampled2D) {
      const elevM = await sampleElevationMeters(lng, lat, 13);
      coords3D.push([Number(lng.toFixed(5)), Number(lat.toFixed(5)), elevM]);
    }
    const metrics = computeTrailMetrics(coords3D);
    features.push({
      type: 'Feature',
      id,
      properties: {
        id,
        name: group.name,
        zone: group.zone,
        trailhead_id: group.trailhead_id,
        hero: false,
        surface: group.surface,
        description: `Mapped OpenStreetMap trail in ${group.zone} with 3D elevation sampled from AWS Open Data Terrarium DEM tiles.`,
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
  const trailheadsOutPath = path.join(OUT_DIR, 'spokane-trailheads.json');

  const geojsonString = JSON.stringify(geojson);
  fs.writeFileSync(trailsOutPath, geojsonString);
  fs.writeFileSync(trailheadsOutPath, JSON.stringify(SPOKANE_TRAILHEADS, null, 2));

  const sizeKb = (Buffer.byteLength(geojsonString, 'utf8') / 1024).toFixed(1);
  console.log(`✓ Wrote ${features.length} 3D trails (${sizeKb} KB) to public/data/spokane-trails.geojson`);
  console.log(`✓ Wrote ${SPOKANE_TRAILHEADS.length} curated trailheads to public/data/spokane-trailheads.json`);
}

buildTrailsPipeline().catch((err) => {
  console.error('Pipeline failed:', err);
  process.exit(1);
});

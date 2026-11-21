export interface WebcamInfo {
  id: string;
  title: string;
  provider: string;
  page_url: string;
  status_note: string;
  elevation_ft: number;
  coordinates?: [number, number];
}

export interface TrailWaypoint {
  id: string;
  label: string;
  shortLabel: string;
  kind: 'start' | 'stairs' | 'overlook' | 'water' | 'summit' | 'bridge' | 'junction';
  detail: string;
  vertexIndex: number;
  lng: number;
  lat: number;
  elevationFt: number;
  distanceMi: number;
}

export interface TrailheadRules {
  dogs: string;
  dogs_allowed: boolean;
  bikes: string;
  bikes_allowed: boolean;
  horses: string;
  warning_badge: string | null;
}

export interface TrailheadLinks {
  friends_of_bluff?: string;
  wta: string;
  trailforks: string;
  alltrails: string;
  google_maps: string;
  street_view: string;
}

export interface CameraView {
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
}

export type SouthHillAreaId =
  | 'south_hill_core'
  | 'dishman_tower_east'
  | 'valley_saltese_liberty'
  | 'mica_freeman_palouse'
  | 'west_rim_fishlake'
  | 'scablands_turnbull_sw'
  | 'north_basin_mt_spokane'
  | 'idaho_stateline_cda';

export type CorridorTier =
  | 'west_cda_stateline_id'
  | 'temple_sr27_gateway'
  | 'freeman_sd_358'
  | 'old_palouse_gateway'
  | 'freeman_perimeter'
  | 'west_rim_latah_fishlake'
  | 'west_plains_scablands'
  | 'south_hill_valley_corridor'
  | 'spokane_basin';

export interface TrailheadMetadata {
  id: string;
  name: string;
  zone: string;
  area_id?: SouthHillAreaId;
  hero: boolean;
  coordinates: [number, number];
  camera: CameraView;
  pass_required: string;
  pass_type:
    | 'free'
    | 'discover_pass'
    | 'discover_pass_strict'
    | 'seasonal_county'
    | 'seasonal_snopark'
    | 'idaho_state_park'
    | 'blm_day_use'
    | 'city_seasonal';
  pass_details: string;
  rules: TrailheadRules;
  post_hike_poi: string;
  summary: string;
  surface: string;
  shade_pct: number;
  google_place_id?: string;
  address?: string;
  acreage_label?: string;
  land_manager?: string;
  corridor_tier?: CorridorTier;
  school_district?: string;
  seasonal_status_2026?: string;
  ebike_rule?: string;
  links: TrailheadLinks;
  webcams: WebcamInfo[];
}

export type TrailDifficulty = 'Easy' | 'Moderate' | 'Steep / Tech';

export interface TrailProperties {
  id: string;
  name: string;
  zone: string;
  trailhead_id: string;
  hero: boolean;
  is_connector?: boolean;
  surface: string;
  description: string;
  insider_tip?: string;
  waypoints?: TrailWaypoint[];
  source: string;
  length_mi: number;
  elevation_gain_ft: number;
  elevation_loss_ft: number;
  min_elev_ft: number;
  max_elev_ft: number;
  avg_grade_pct: number;
  max_grade_pct: number;
  difficulty: TrailDifficulty;
}

export interface TrailFeature {
  type: 'Feature';
  id: string;
  properties: TrailProperties;
  geometry: {
    type: 'LineString';
    coordinates: [number, number, number][]; // [lng, lat, elev_m]
  };
}

export interface TrailsGeoJSON {
  type: 'FeatureCollection';
  metadata: {
    generated_at: string;
    dem_source: string;
    trail_count: number;
    bbox: [number, number, number, number];
  };
  features: TrailFeature[];
}

export interface PrivateTrailProperties {
  id: string;
  osm_id: number;
  name: string;
  zone: string;
  access_tag: string;
  restriction_note: string;
}

export interface PrivateTrailFeature {
  type: 'Feature';
  id: string;
  properties: PrivateTrailProperties;
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
}

export interface PrivateTrailsGeoJSON {
  type: 'FeatureCollection';
  metadata: {
    generated_at: string;
    private_way_count: number;
  };
  features: PrivateTrailFeature[];
}

export interface LandmarkFeature {
  type: 'Feature';
  properties: {
    title: string;
    subtitle: string;
    kind: string;
  };
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export interface LandmarksGeoJSON {
  type: 'FeatureCollection';
  features: LandmarkFeature[];
}

export interface OriginLocation {
  label: string;
  sublabel: string;
  lng: number;
  lat: number;
}

export type BasemapMode = 'topo-25d' | 'usgs-quad-25d' | 'satellite-25d' | 'google-3d';

export type LightingPreset = 'golden-hour' | 'alpine-noon' | 'twilight-relief';

export type ActivityMode = 'hike' | 'run' | 'mtb';

export interface ElevationProfilePoint {
  index: number;
  distanceMi: number;
  elevationFt: number;
  elevationM: number;
  gradePct: number;
  lng: number;
  lat: number;
}

export interface HourlyForecastPoint {
  hourLabel: string;
  tempF: number;
  windMph: number;
}

export interface LiveTelemetry {
  loading: boolean;
  tempF: number | null;
  windMph: string | null;
  windDir: string | null;
  shortForecast: string | null;
  usAqi: number | null;
  pm25: number | null;
  aqiLabel: string;
  aqiColor: string;
  hourly: HourlyForecastPoint[];
  updatedAt: string;
}

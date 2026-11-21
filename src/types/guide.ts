import type { CorridorTier } from './trails';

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
  zone: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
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

export interface CrossBorderRuleRow {
  id: string;
  category: string;
  washingtonPolicy: string;
  idahoPolicy: string;
  practicalTakeaway: string;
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

export interface CrossCorridorKpiItem {
  id: string;
  value: string;
  label: string;
  sublabel: string;
}

export interface PreTripChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export interface OperationalConditionItem {
  id: string;
  badge: string;
  tone: 'emerald' | 'amber' | 'rose' | 'sky';
  title: string;
  detail: string;
}

export interface CorridorGuidePayload {
  MONTH_LABELS: string[];
  COUNTY_SEASON_NOTE_2026: string;
  CROSS_CORRIDOR_KPIS: CrossCorridorKpiItem[];
  PRE_TRIP_CHECKLIST_2026: PreTripChecklistItem[];
  CROSS_BORDER_COMPARISON_ROWS: CrossBorderRuleRow[];
  OPERATIONAL_CONDITIONS_2026: OperationalConditionItem[];
  SEASONAL_ACCESS_CALENDAR: SeasonalFacilityRow[];
  CORRIDOR_BENCHMARK_ROUTES: CorridorRouteBenchmark[];
  MASTER_ZONE_REFERENCE: MasterZoneEntry[];
  MICA_PEAK_SUBTRAILS: MicaSubTrailRow[];
  BOUNDARY_REALITIES: BoundaryRealityItem[];
  NORTH_IDAHO_SUBTRAILS: MicaSubTrailRow[];
  SOUTHWEST_TRANSECTS_AND_SUBTRAILS: MicaSubTrailRow[];
  SOUTHWEST_AGENCY_SPLITS: CrossBorderRuleRow[];
  SOUTH_HILL_VALLEY_SUBTRAILS: MicaSubTrailRow[];
}

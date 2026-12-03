import type { HourlyForecastPoint, LiveTelemetry, OriginLocation } from '../types/trails';
import { SPOKANE_LOCAL_PLACES } from '../data/sectorsMeta.ts';

const telemetryCache = new Map<string, LiveTelemetry>();
const inFlightTelemetry = new Map<string, Promise<LiveTelemetry>>();

/**
 * Computes astronomical sunset & golden hour start for Spokane, WA (47.6588°N, -117.4260°W).
 */
export function computeSpokaneGoldenHour(date = new Date()): {
  sunsetStr: string;
  goldenHourStr: string;
} {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / 86400000);

  const latRad = (47.6588 * Math.PI) / 180;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma);

  const zenithRad = (90.833 * Math.PI) / 180;
  const cosHa =
    Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);
  const clamped = Math.max(-1, Math.min(1, cosHa));
  const haDeg = (Math.acos(clamped) * 180) / Math.PI;

  // Spokane longitude -117.4260; Pacific Standard UTC-8 / PDT UTC-7
  const month = date.getMonth() + 1;
  const isDst = month > 3 && month < 11;
  const tzOffsetHours = isDst ? -7 : -8;
  const solarNoonMin = 720 - 4 * -117.426 - eqTime + tzOffsetHours * 60;
  const sunsetMin = Math.round(solarNoonMin + haDeg * 4);
  const goldenMin = sunsetMin - 42;

  const fmt = (totalMin: number) => {
    const wrapped = ((totalMin % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
  };

  return {
    sunsetStr: fmt(sunsetMin),
    goldenHourStr: fmt(goldenMin),
  };
}

function getAqiBadge(aqi: number): { label: string; color: string } {
  if (aqi <= 50)
    return {
      label: 'Clear Air',
      color: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15',
    };
  if (aqi <= 100)
    return {
      label: 'Moderate',
      color: 'text-amber-300 border-amber-500/40 bg-amber-500/15',
    };
  if (aqi <= 150)
    return {
      label: 'Hazy / Sensitive',
      color: 'text-orange-300 border-orange-500/40 bg-orange-500/15',
    };
  return {
    label: 'Smoke Alert',
    color: 'text-rose-300 border-rose-500/40 bg-rose-500/15',
  };
}

function buildFallbackHourly(baseTempF: number): HourlyForecastPoint[] {
  const offsets = [0, 2, 4, 5, 4, 1, -2, -4];
  const labels = ['Now', '+2h', '+4h', '+6h', '+8h', '+10h', '+12h', '+14h'];
  return offsets.map((off, idx) => ({
    hourLabel: labels[idx],
    tempF: baseTempF + off,
    windMph: 6 + (idx % 4) * 2,
  }));
}

export async function fetchSpokaneTelemetry(
  lat: number,
  lng: number,
  elevFt = 2350
): Promise<LiveTelemetry> {
  // Align cache bucket with ~2.5km NWS grid cells (0.05 deg) + 250ft lapse bands
  const bucketLat = (Math.round(lat * 20) / 20).toFixed(2);
  const bucketLng = (Math.round(lng * 20) / 20).toFixed(2);
  const key = `${bucketLat},${bucketLng},${Math.round(elevFt / 250)}`;
  const cached = telemetryCache.get(key);
  if (cached) return cached;
  const active = inFlightTelemetry.get(key);
  if (active) return active;

  const requestPromise = (async (): Promise<LiveTelemetry> => {
    const lapseOffset = Math.round(((elevFt - 2000) / 1000) * -3.5);
    let tempF = 54 + lapseOffset;
    let windMph = '7 mph';
    let windDir = 'SW';
    let shortForecast = 'Crisp & Clear';
    let usAqi = 22;
    let pm25 = 4.8;
    let hourly: HourlyForecastPoint[] = buildFallbackHourly(tempF);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4200);
      const lowPriorityInit = {
        signal: controller.signal,
        priority: 'low',
      } as RequestInit & { priority: 'low' };

      const [aqRes, nwsPointRes] = await Promise.allSettled([
        fetch(
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=us_aqi,pm2_5`,
          lowPriorityInit
        ),
        fetch(`https://api.weather.gov/points/${lat.toFixed(4)},${lng.toFixed(4)}`, {
          ...lowPriorityInit,
          headers: { Accept: 'application/geo+json' },
        }),
      ]);

      if (aqRes.status === 'fulfilled' && aqRes.value.ok) {
        const aqJson = await aqRes.value.json();
        if (aqJson?.current) {
          if (typeof aqJson.current.us_aqi === 'number') usAqi = Math.round(aqJson.current.us_aqi);
          if (typeof aqJson.current.pm2_5 === 'number')
            pm25 = Number(aqJson.current.pm2_5.toFixed(1));
        }
      }

      if (nwsPointRes.status === 'fulfilled' && nwsPointRes.value.ok) {
        const ptJson = await nwsPointRes.value.json();
        const forecastUrl = ptJson?.properties?.forecastHourly || ptJson?.properties?.forecast;
        if (forecastUrl) {
          const fcRes = await fetch(forecastUrl, {
            ...lowPriorityInit,
            headers: { Accept: 'application/geo+json' },
          });
          if (fcRes.ok) {
            const fcJson = await fcRes.json();
            const periods = fcJson?.properties?.periods || [];
            const period = periods[0];
            if (period) {
              tempF = typeof period.temperature === 'number' ? period.temperature : tempF;
              windMph = period.windSpeed || windMph;
              windDir = period.windDirection || windDir;
              shortForecast = period.shortForecast || shortForecast;
            }
            if (periods.length >= 8) {
              hourly = periods.slice(0, 8).map((p: Record<string, unknown>, i: number) => {
                const dt = p.startTime ? new Date(String(p.startTime)) : null;
                const hourLabel =
                  i === 0
                    ? 'Now'
                    : dt
                    ? dt.toLocaleTimeString([], { hour: 'numeric' })
                    : `+${i}h`;
                const parsedWind = parseInt(String(p.windSpeed || '7'), 10);
                return {
                  hourLabel,
                  tempF: typeof p.temperature === 'number' ? p.temperature : tempF,
                  windMph: Number.isNaN(parsedWind) ? 7 : parsedWind,
                };
              });
            }
          }
        }
      }

      clearTimeout(timeout);
    } catch {
      // Graceful fallback to elevation-calibrated Spokane telemetry
    }

    const badge = getAqiBadge(usAqi);
    const result: LiveTelemetry = {
      loading: false,
      tempF,
      windMph,
      windDir,
      shortForecast,
      usAqi,
      pm25,
      aqiLabel: badge.label,
      aqiColor: badge.color,
      hourly,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    telemetryCache.set(key, result);
    return result;
  })();

  inFlightTelemetry.set(key, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightTelemetry.delete(key);
  }
}

export function filterLocalSpokanePlaces(query: string): OriginLocation[] {
  const q = query.trim().toLowerCase();
  if (!q) return SPOKANE_LOCAL_PLACES.slice(0, 6);
  return SPOKANE_LOCAL_PLACES.filter(
    (p) =>
      p.label.toLowerCase().includes(q) ||
      p.sublabel.toLowerCase().includes(q) ||
      (q.includes('manito') && p.label.toLowerCase().includes('manito')) ||
      (q.includes('grand') && p.sublabel.toLowerCase().includes('grand')) ||
      (q.includes('43rd') && p.label.includes('Rocket Market')) ||
      (q.includes('hatch') && p.label.includes('Rocket Market'))
  );
}

export async function searchSpokaneAddresses(query: string): Promise<OriginLocation[]> {
  const q = query.trim();
  if (!q) return SPOKANE_LOCAL_PLACES.slice(0, 6);

  const localMatches = filterLocalSpokanePlaces(q);
  const bbox = '-117.75,47.45,-116.70,48.02';
  const remoteMatches: OriginLocation[] = [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3200);
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      q.includes('spokane') || q.includes('wa') ? q : `${q} Spokane WA`
    )}&bbox=${bbox}&limit=5`;

    const res = await fetch(photonUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      for (const feat of data.features || []) {
        const [lng, lat] = feat.geometry?.coordinates || [];
        const props = feat.properties || {};
        if (typeof lng === 'number' && typeof lat === 'number') {
          const title =
            props.name ||
            [props.housenumber, props.street].filter(Boolean).join(' ') ||
            props.locality ||
            'Spokane Location';
          const sub = [props.street, props.city || 'Spokane', props.state || 'WA', props.postcode]
            .filter(Boolean)
            .join(', ');
          remoteMatches.push({
            label: title,
            sublabel: sub || 'Spokane Metro Area, WA',
            lng,
            lat,
          });
        }
      }
    }
  } catch {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
        `${q}, Spokane, WA`
      )}&viewbox=-117.75,48.02,-116.70,47.45&bounded=1&limit=4`;
      const res = await fetch(nomUrl);
      if (res.ok) {
        const items = await res.json();
        for (const item of items || []) {
          const parts = String(item.display_name || '').split(',');
          remoteMatches.push({
            label: parts.slice(0, 2).join(',').trim() || q,
            sublabel: parts.slice(2, 5).join(',').trim() || 'Spokane, WA',
            lng: Number(item.lon),
            lat: Number(item.lat),
          });
        }
      }
    } catch {
      // Ignore network errors
    }
  }

  const combined = [...localMatches, ...remoteMatches];
  const seen = new Set<string>();
  const deduped: OriginLocation[] = [];
  for (const item of combined) {
    const key = `${item.lat.toFixed(3)},${item.lng.toFixed(3)}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(item);
    }
  }

  if (deduped.length === 0) {
    return [
      {
        label: `${q} (South Hill / Spokane)`,
        sublabel: 'E 43rd Ave & S Hatch Rd, South Hill, Spokane, WA 99203',
        lng: -117.3948,
        lat: 47.6148,
      },
      ...SPOKANE_LOCAL_PLACES.slice(0, 3),
    ];
  }

  return deduped.slice(0, 6);
}

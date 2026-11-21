import type { CorridorGuidePayload } from '../types/guide';

const GUIDE_URL = './data/spokane-guide.json';

let cachedGuide: CorridorGuidePayload | null = null;
let inFlightGuidePromise: Promise<CorridorGuidePayload> | null = null;

/**
 * Fetches and caches the static Spokane & North Idaho Corridor Field Guide on demand.
 * Clears its in-flight cache if loading fails so subsequent retries can succeed cleanly.
 */
export function loadSpokaneGuide(fetcher: typeof fetch = fetch): Promise<CorridorGuidePayload> {
  if (cachedGuide) {
    return Promise.resolve(cachedGuide);
  }
  if (inFlightGuidePromise) {
    return inFlightGuidePromise;
  }

  let requestPromise: Promise<CorridorGuidePayload>;
  try {
    requestPromise = Promise.resolve(fetcher(GUIDE_URL))
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            `Failed to load corridor field guide (${res.status} ${res.statusText || ''})`.trim()
          );
        }
        return res.json() as Promise<CorridorGuidePayload>;
      })
      .then((payload) => {
        if (inFlightGuidePromise === requestPromise) {
          cachedGuide = payload;
          inFlightGuidePromise = null;
        }
        return payload;
      })
      .catch((err) => {
        if (inFlightGuidePromise === requestPromise) {
          inFlightGuidePromise = null;
          cachedGuide = null;
        }
        throw err;
      });
  } catch (syncErr) {
    inFlightGuidePromise = null;
    cachedGuide = null;
    return Promise.reject(syncErr);
  }

  inFlightGuidePromise = requestPromise;
  return requestPromise;
}

/**
 * Non-blocking prefetch helper for hover/focus intent on the Corridor Field Guide trigger.
 */
export function prefetchSpokaneGuide(fetcher: typeof fetch = fetch): void {
  loadSpokaneGuide(fetcher).catch(() => {
    // Rejection clears the cached promise inside loadSpokaneGuide; modal open/retry handles UI feedback.
  });
}

/**
 * Returns whether a guide fetch is currently in flight (for isolated unit tests).
 */
export function isGuideFetchInFlightForTest(): boolean {
  return inFlightGuidePromise !== null;
}

/**
 * Resets module-level guide cache state (for isolated unit tests).
 */
export function resetGuideCacheForTest(): void {
  cachedGuide = null;
  inFlightGuidePromise = null;
}

export type NetworkLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface AccelerateNetworkOptions {
  initialTrailId: string;
  featuredIds: ReadonlySet<string>;
  activeTab?: string;
  commandScope?: string;
}

/**
 * Determines whether Stage 2 network trail hydration should bypass idle deferral
 * and start immediately (e.g., non-hero deep link, Explore tab, or Command Center All Trails).
 */
export function shouldAccelerateNetworkLoad(opts: AccelerateNetworkOptions): boolean {
  if (opts.activeTab === 'trails-list' || opts.commandScope === 'all') {
    return true;
  }
  if (opts.featuredIds.size > 0 && opts.initialTrailId && !opts.featuredIds.has(opts.initialTrailId)) {
    return true;
  }
  return false;
}

/**
 * Resolves the active trail to render while preserving a pending non-hero URL deep link
 * until Stage 2 hydration finishes or fails.
 */
export function resolveSelectedTrail<T extends { properties: { id: string } }>(
  features: readonly T[],
  requestedId: string,
  networkStatus: NetworkLoadStatus
): {
  displayTrail: T | null;
  resolvedId: string;
  preserveRequestedId: boolean;
} {
  const exact = features.find((f) => f.properties.id === requestedId);
  if (exact) {
    return {
      displayTrail: exact,
      resolvedId: exact.properties.id,
      preserveRequestedId: false,
    };
  }

  const fallback = features.find((f) => f.properties.id === 'rocket-gulch') || features[0] || null;
  const resolvedId = fallback ? fallback.properties.id : 'rocket-gulch';
  const isPendingNetwork = networkStatus === 'idle' || networkStatus === 'loading';

  return {
    displayTrail: fallback,
    resolvedId,
    preserveRequestedId: isPendingNetwork && Boolean(requestedId),
  };
}

/**
 * Merges Stage 1 featured trails and Stage 2 network trails without duplicating trail IDs.
 */
export function mergeTrailFeatureCollections<T extends { properties: { id: string } }>(
  featured: readonly T[],
  network: readonly T[]
): T[] {
  const seen = new Set<string>();
  const merged: T[] = [];
  for (const item of featured) {
    if (!seen.has(item.properties.id)) {
      seen.add(item.properties.id);
      merged.push(item);
    }
  }
  for (const item of network) {
    if (!seen.has(item.properties.id)) {
      seen.add(item.properties.id);
      merged.push(item);
    }
  }
  return merged;
}

/**
 * Combines Stage 1 featured and Stage 2 network GeoJSON collections while updating `metadata.trail_count`.
 */
export function mergeTrailFeatureCollection<
  TFeature extends { properties: { id: string } },
  TCollection extends { metadata: { trail_count: number }; features: TFeature[] }
>(featured: TCollection, network: TCollection): TCollection {
  const mergedFeatures = mergeTrailFeatureCollections(
    featured.features || [],
    network.features || []
  );
  return {
    ...featured,
    metadata: {
      ...featured.metadata,
      trail_count: mergedFeatures.length,
    },
    features: mergedFeatures,
  };
}

export interface ResolvePendingFlyResult<TCamera> {
  nextPendingTrailId: string | null;
  camera: TCamera | null;
}

/**
 * Resolves whether a deferred non-hero Fly 3D or deep-link selection should center the map camera
 * once Stage 2 features and trailheads are available.
 */
export function resolvePendingFlyCamera<
  TFeature extends { properties: { id: string; trailhead_id: string } },
  TTrailhead extends { id: string; camera?: unknown }
>(opts: {
  pendingTrailId: string | null;
  selectedTrailId: string;
  features: readonly TFeature[];
  trailheads: readonly TTrailhead[];
  networkStatus: NetworkLoadStatus;
}): ResolvePendingFlyResult<NonNullable<TTrailhead['camera']>> {
  const { pendingTrailId, selectedTrailId, features, trailheads, networkStatus } = opts;
  if (!pendingTrailId) {
    return { nextPendingTrailId: null, camera: null };
  }
  if (features.length === 0 || trailheads.length === 0) {
    return { nextPendingTrailId: pendingTrailId, camera: null };
  }
  const targetTrail = features.find((f) => f.properties.id === pendingTrailId);
  if (!targetTrail) {
    return {
      nextPendingTrailId: networkStatus === 'loaded' ? null : pendingTrailId,
      camera: null,
    };
  }
  if (selectedTrailId !== pendingTrailId) {
    return { nextPendingTrailId: null, camera: null };
  }
  const th = trailheads.find((t) => t.id === targetTrail.properties.trailhead_id);
  const camera = (th?.camera ?? null) as NonNullable<TTrailhead['camera']> | null;
  return {
    nextPendingTrailId: null,
    camera,
  };
}

export interface Stage2NetworkResult<TNetwork = unknown, TPrivate = unknown> {
  networkGeoJSON: TNetwork;
  privateGeoJSON: TPrivate | null;
}

export interface Stage2LoadOptions {
  background?: boolean;
}

/**
 * Fetches Stage 2 network trails and optional private-property overlays.
 * Throws on non-OK network trails response so callers can clear locks and retry cleanly.
 */
export async function fetchStage2NetworkPayloads<TNetwork = unknown, TPrivate = unknown>(
  fetcher: typeof fetch = fetch,
  options?: Stage2LoadOptions
): Promise<Stage2NetworkResult<TNetwork, TPrivate>> {
  const fetchInit: (RequestInit & { priority?: 'low' | 'high' | 'auto' }) | undefined =
    options?.background ? { priority: 'low' } : undefined;
  const callFetch = (url: string) => (fetchInit ? fetcher(url, fetchInit) : fetcher(url));

  const [networkRes, privateRes] = await Promise.all([
    callFetch('./data/spokane-network.geojson'),
    callFetch('./data/spokane-private-trails.geojson').catch(() => null),
  ]);

  if (!networkRes.ok) {
    throw new Error(
      `Failed to load regional trail network (${networkRes.status} ${networkRes.statusText || ''})`.trim()
    );
  }

  const networkGeoJSON = (await networkRes.json()) as TNetwork;
  const privateGeoJSON =
    privateRes && privateRes.ok ? ((await privateRes.json()) as TPrivate) : null;

  return { networkGeoJSON, privateGeoJSON };
}

export interface Stage2LoaderCallbacks<TNetwork = unknown, TPrivate = unknown> {
  onStatusChange?: (status: NetworkLoadStatus) => void;
  onLoaded?: (result: Stage2NetworkResult<TNetwork, TPrivate>) => void;
}

export interface Stage2NetworkLoader<TNetwork = unknown, TPrivate = unknown> {
  load: (options?: Stage2LoadOptions) => Promise<Stage2NetworkResult<TNetwork, TPrivate>>;
  getStatus: () => NetworkLoadStatus;
}

/**
 * Deduplicates Stage 2 network requests and clears in-flight locks on failure
 * so interactive triggers (Explore tab, All Trails, Retry) can recover cleanly.
 */
export function createStage2NetworkLoader<TNetwork = unknown, TPrivate = unknown>(
  fetcher: typeof fetch = fetch,
  callbacks: Stage2LoaderCallbacks<TNetwork, TPrivate> = {}
): Stage2NetworkLoader<TNetwork, TPrivate> {
  let status: NetworkLoadStatus = 'idle';
  let cachedResult: Stage2NetworkResult<TNetwork, TPrivate> | null = null;
  let inFlight: Promise<Stage2NetworkResult<TNetwork, TPrivate>> | null = null;

  const setStatus = (next: NetworkLoadStatus) => {
    status = next;
    callbacks.onStatusChange?.(next);
  };

  const load = (options?: Stage2LoadOptions) => {
    if (cachedResult) {
      return Promise.resolve(cachedResult);
    }
    if (inFlight) {
      return inFlight;
    }

    setStatus('loading');
    const promise = fetchStage2NetworkPayloads<TNetwork, TPrivate>(fetcher, options)
      .then((result) => {
        cachedResult = result;
        inFlight = null;
        callbacks.onLoaded?.(result);
        setStatus('loaded');
        return result;
      })
      .catch((err) => {
        inFlight = null;
        setStatus('error');
        throw err;
      });

    inFlight = promise;
    return promise;
  };

  return {
    load,
    getStatus: () => status,
  };
}

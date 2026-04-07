import { useEffect, useState } from 'react';
import type { FeatureCollection } from 'geojson';

// Proxied via Vite's /toronto-api → https://ckan0.cf.opendata.inter.prod-toronto.ca
// to avoid CORS restrictions in the browser. See vite.config.ts server.proxy.
const BOUNDARY_PATH =
  '/toronto-api/dataset/fc443770-ef0a-4025-9c2c-2cb558bfab00/resource/0719053b-28b7-48ea-b863-068823a93aaa/download/neighbourhoods-4326.geojson';

interface UseNeighbourhoodBoundariesResult {
  geojson: FeatureCollection | null;
  loading: boolean;
  error: string | null;
}

/**
 * Fetches the City of Toronto neighbourhood boundary polygons (GeoJSON WGS84).
 * Source: https://open.toronto.ca/dataset/neighbourhoods/
 */
export function useNeighbourhoodBoundaries(): UseNeighbourhoodBoundariesResult {
  const [geojson, setGeojson] = useState<FeatureCollection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBoundaries() {
      try {
        const res = await fetch(BOUNDARY_PATH);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: FeatureCollection = await res.json();
        setGeojson(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchBoundaries();
  }, []);

  return { geojson, loading, error };
}

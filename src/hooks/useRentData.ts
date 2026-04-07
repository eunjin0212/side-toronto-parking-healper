import { useEffect, useState } from 'react';
import { adaptRentData, type NeighbourhoodRent } from '../utils/dataAdapter';
import { projectRent } from '../utils/inflation';

export interface RentDataPoint extends NeighbourhoodRent {
  projectedRent2026: number;
}

interface UseRentDataResult {
  data: RentDataPoint[];
  loading: boolean;
  error: string | null;
}

/**
 * Fetches 2021 average rent for all 158 Toronto neighbourhoods and
 * attaches a 2026 projection (7% compound annual growth).
 *
 * Source: City of Toronto 2021 Neighbourhood Profiles (census).
 * The dataset is pre-extracted from the official XLSX
 * (resource ID: import.meta.env.VITE_TORONTO_RENT_RESOURCE_ID)
 * because the 2021 file is not indexed in the CKAN datastore.
 */
export function useRentData(): UseRentDataResult {
  const [data, setData] = useState<RentDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRentData() {
      try {
        const res = await fetch('/neighbourhoodRent2021.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const raw: Record<string, number | null> = await res.json();
        const adapted = adaptRentData(raw);

        const withProjections: RentDataPoint[] = adapted.map((entry) => ({
          ...entry,
          projectedRent2026: projectRent(entry.avgRent2021, 2021, 2026),
        }));

        setData(withProjections);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchRentData();
  }, []);

  return { data, loading, error };
}

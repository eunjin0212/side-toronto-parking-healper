import { useEffect, useState } from 'react';
import type { RentData } from '../types/rent';
import { adaptRentData } from '../utils/dataAdapter';

interface UseRentDataResult {
  data: RentData[];
  loading: boolean;
  error: string | null;
}

/**
 * Fetches 2021 average rent for all 158 Toronto neighbourhoods and
 * returns normalized RentData including 2026 projections.
 *
 * Data source: City of Toronto 2021 Neighbourhood Profiles (census).
 * Pre-extracted from the official XLSX at build time — the 2021 file is
 * not indexed in the CKAN datastore, so runtime XLSX parsing is avoided.
 * Resource ID tracked via: import.meta.env.VITE_TORONTO_RENT_RESOURCE_ID
 */
export function useRentData(): UseRentDataResult {
  const [data, setData] = useState<RentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRentData() {
      try {
        const res = await fetch('/neighbourhoodRent2021.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const raw: Record<string, number | null> = await res.json();
        setData(adaptRentData(raw));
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

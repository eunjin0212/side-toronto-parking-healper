import { useMemo } from 'react';
import { adaptRentData, type NeighbourhoodRent } from '../utils/rentAdapter';
import { projectRent } from '../utils/inflationCalc';

export interface RentDataPoint extends NeighbourhoodRent {
  projectedRent2026: number;
}

/**
 * Returns rent data for all 158 Toronto neighbourhoods.
 * Source: City of Toronto 2021 Neighbourhood Profiles (census).
 * 2026 projections use 7% compound annual growth.
 *
 * Data is static (pre-extracted from the official XLSX at build time),
 * so there is no loading/error state — the dataset is bundled.
 * Resource ID: import.meta.env.VITE_TORONTO_RENT_RESOURCE_ID
 */
export function useRentData(): RentDataPoint[] {
  return useMemo(() => {
    const adapted = adaptRentData();
    return adapted.map((entry) => ({
      ...entry,
      projectedRent2026: projectRent(entry.avgRent2021, 2026),
    }));
  }, []);
}

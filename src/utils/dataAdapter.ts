import type { RentData } from '../types/rent';
import { calculate2026Rent } from './inflation';

/**
 * Adapts the raw Toronto Open Data JSON (neighbourhood → 2021 avg rent)
 * into a typed RentData array with 2026 projections attached.
 *
 * Filters out neighbourhoods where the census did not report a rent figure
 * (e.g. predominantly owner-occupied areas with too few renters to sample).
 */
export function adaptRentData(
  raw: Record<string, number | null>,
): RentData[] {
  return Object.entries(raw)
    .filter((entry): entry is [string, number] => entry[1] !== null)
    .map(([neighbourhood, avgRent2021]) => ({
      neighbourhood,
      avgRent2021,
      estimatedRent2026: calculate2026Rent(avgRent2021),
    }));
}

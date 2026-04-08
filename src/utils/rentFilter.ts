import type { RentData } from '../types/rent';
import type { Filters } from '../types/filters';
import { UNIT_MULTIPLIERS, PRICE_CAP } from '../types/filters';
import { calculate2026Rent } from './inflation';

/**
 * Returns the adjusted monthly rent for a neighbourhood given the active
 * filters. For 2026 projections the user-defined growth rate is applied,
 * replacing the hard-coded 7% CAGR used at data-load time.
 */
export function getEffectiveRent(
  rentData: RentData,
  filters: Pick<Filters, 'year' | 'unitType' | 'growthRate'>,
): number {
  const base =
    filters.year === 2021
      ? rentData.avgRent2021
      : calculate2026Rent(rentData.avgRent2021, filters.growthRate / 100);
  return Math.round(base * UNIT_MULTIPLIERS[filters.unitType]);
}

/**
 * True when the neighbourhood's effective rent falls inside the slider range.
 *
 * Logic cap: when the upper thumb is at PRICE_CAP, rents at or above that
 * value are always considered in-range. This prevents premium neighbourhoods
 * from being silently filtered to grey — they consolidate into the Deep Red
 * "High-Premium" tier instead of disappearing from the map.
 */
export function isInPriceRange(rentData: RentData, filters: Filters): boolean {
  const rent = getEffectiveRent(rentData, filters);
  const [min, max] = filters.priceRange;
  if (max >= PRICE_CAP && rent >= PRICE_CAP) return true;
  return rent >= min && rent <= max;
}

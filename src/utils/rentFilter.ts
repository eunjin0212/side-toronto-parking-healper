import type { RentData } from '../types/rent';
import type { Filters } from '../types/filters';
import { UNIT_MULTIPLIERS } from '../types/filters';

/**
 * Returns the adjusted monthly rent for a neighbourhood given the active
 * year and unit-type filters. Unit multipliers are relative to 1BR.
 */
export function getEffectiveRent(rentData: RentData, filters: Filters): number {
  const base =
    filters.year === 2021 ? rentData.avgRent2021 : rentData.estimatedRent2026;
  return Math.round(base * UNIT_MULTIPLIERS[filters.unitType]);
}

/** True when the neighbourhood's effective rent falls inside the slider range. */
export function isInPriceRange(rentData: RentData, filters: Filters): boolean {
  const rent = getEffectiveRent(rentData, filters);
  return rent >= filters.priceRange[0] && rent <= filters.priceRange[1];
}

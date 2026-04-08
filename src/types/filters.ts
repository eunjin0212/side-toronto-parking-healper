export type Year = 2021 | 2026;
export type UnitType = 'studio' | '1br' | '2br' | '3br';

export interface Filters {
  year: Year;
  unitType: UnitType;
  priceRange: [number, number];
}

export const DEFAULT_FILTERS: Filters = {
  year: 2026,
  unitType: '1br',
  priceRange: [0, 5000],
};

/** Multipliers are relative to 1BR average (the census baseline). */
export const UNIT_MULTIPLIERS: Record<UnitType, number> = {
  studio: 0.75,
  '1br': 1.0,
  '2br': 1.35,
  '3br': 1.70,
};

export const UNIT_OPTIONS: { value: UnitType; label: string }[] = [
  { value: 'studio', label: 'Studio' },
  { value: '1br',    label: '1 Bedroom' },
  { value: '2br',    label: '2 Bedrooms' },
  { value: '3br',    label: '3+ Bedrooms' },
];

export type Year = 2021 | 2026;
export type UnitType = 'studio' | '1br' | '2br' | '3br';

export interface Filters {
  year: Year;
  unitType: UnitType;
  priceRange: [number, number];
  /** Annual growth rate as a percentage, e.g. 3.5 means 3.5% CAGR. */
  growthRate: number;
}

/**
 * Hard cap for the price-range slider. Any effective rent at or above this
 * value is treated as a single "High-Premium" category — always coloured
 * Deep Red and always included when the slider's upper thumb is at the cap.
 */
export const PRICE_CAP = 5_000;

export const DEFAULT_FILTERS: Filters = {
  year: 2026,
  unitType: '1br',
  priceRange: [0, PRICE_CAP],
  growthRate: 3.5, // realistic 2026 market correction vs the 7% 2021-2023 peak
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

export type Year = 2021 | 2026;
export type UnitType = 'studio' | '1br' | '2br' | '3br';

export interface Filters {
  year: Year;
  unitType: UnitType;
  priceRange: [number, number];
}

/**
 * Fixed annual appreciation rate used for all 2026 projections.
 * 5% CAGR reflects the post-peak Toronto rental market correction
 * (down from the 7% observed during the 2021-2023 surge).
 */
export const PROJECTION_CAGR = 0.05;

/**
 * Hard cap for the price-range slider. Any effective rent at or above this
 * value is treated as "High-Premium" — always coloured Deep Red and always
 * included when the slider's upper thumb is at the cap.
 */
export const PRICE_CAP = 5_000;

export const DEFAULT_FILTERS: Filters = {
  year: 2026,
  unitType: '1br',
  priceRange: [0, PRICE_CAP],
};

/** Multipliers are relative to 1BR average (the census baseline). */
export const UNIT_MULTIPLIERS: Record<UnitType, number> = {
  studio: 0.75,
  '1br': 1.0,
  '2br': 1.35,
  '3br': 1.70,
};

export const UNIT_OPTIONS: { value: UnitType; label: string }[] = [
  { value: 'studio', label: 'Studio'      },
  { value: '1br',    label: '1 Bedroom'   },
  { value: '2br',    label: '2 Bedrooms'  },
  { value: '3br',    label: '3+ Bedrooms' },
];

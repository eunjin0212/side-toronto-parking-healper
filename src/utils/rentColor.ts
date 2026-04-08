import type { UnitType } from '../types/filters';
import { PRICE_CAP } from '../types/filters';

export const TIER_RED    = '#EF4444';
export const TIER_ORANGE = '#F59E0B';
export const TIER_GREEN  = '#10B981';

/**
 * Per-unit-type thresholds for the green / orange / red colour tiers.
 * Boundaries are calibrated against 2026 estimated rents so that a cheap
 * 3-bedroom isn't penalised just for being large.
 *
 *  green  → value < orange threshold
 *  orange → orange threshold ≤ value < red threshold
 *  red    → value ≥ red threshold
 */
export const TIER_THRESHOLDS: Record<UnitType, { orange: number; red: number }> = {
  studio: { orange: 1800, red: 2300 },
  '1br':  { orange: 2300, red: 3000 },
  '2br':  { orange: 3200, red: 4000 },
  '3br':  { orange: 4000, red: 5200 },
};

/**
 * Colour tier for a rent value relative to its unit type.
 * Values at or above PRICE_CAP short-circuit to Deep Red unconditionally —
 * they belong to the consolidated "High-Premium" category regardless of the
 * per-unit thresholds.
 */
export function rentTierColor(rentValue: number, unitType: UnitType = '1br'): string {
  if (rentValue >= PRICE_CAP) return TIER_RED;
  const { orange, red } = TIER_THRESHOLDS[unitType];
  if (rentValue >= red)    return TIER_RED;
  if (rentValue >= orange) return TIER_ORANGE;
  return TIER_GREEN;
}

/** Human-readable tier label relative to unit type. */
export function rentTierLabel(rentValue: number, unitType: UnitType = '1br'): string {
  if (rentValue >= PRICE_CAP) return 'High';
  const { orange, red } = TIER_THRESHOLDS[unitType];
  if (rentValue >= red)    return 'High';
  if (rentValue >= orange) return 'Mid';
  return 'Low';
}

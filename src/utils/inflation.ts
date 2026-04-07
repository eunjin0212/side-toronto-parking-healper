const CAGR = 0.07;
const BASE_YEAR = 2021;
const TARGET_YEAR = 2026;

/**
 * Calculates a 2026 rent estimate from a 2021 base using 7% CAGR.
 *
 * Formula: estimatedRent = baseRent × (1 + CAGR)^years
 *
 * Why compound, not simple interest? Each year's increase applies to an
 * already-elevated base — matching how Toronto rents have actually escalated
 * rather than assuming a fixed dollar increase per year.
 */
export function calculate2026Rent(baseRent: number): number {
  const years = TARGET_YEAR - BASE_YEAR; // 5
  return Math.round(baseRent * Math.pow(1 + CAGR, years));
}

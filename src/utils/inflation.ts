const BASE_YEAR = 2021;
const TARGET_YEAR = 2026;
const YEARS = TARGET_YEAR - BASE_YEAR; // 5

/**
 * Projects a 2021 base rent forward to 2026 using compound annual growth.
 *
 * Formula: projected = base × (1 + cagr)^years
 *
 * The `cagr` parameter defaults to 0.07 (7%) — the rate observed in Toronto
 * during 2021-2023. Pass the user-defined growth-rate slider value (as a
 * decimal) to compute a scenario-adjusted projection instead.
 *
 * Why compound, not simple interest? Each year's increase applies to an
 * already-elevated base — matching how Toronto rents have actually escalated
 * rather than assuming a fixed dollar increase per year.
 */
export function calculate2026Rent(baseRent: number, cagr = 0.07): number {
  return Math.round(baseRent * Math.pow(1 + cagr, YEARS));
}

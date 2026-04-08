import { PROJECTION_CAGR } from '../types/filters';

const BASE_YEAR   = 2021;
const TARGET_YEAR = 2026;
const YEARS       = TARGET_YEAR - BASE_YEAR; // 5

/**
 * Projects a 2021 base rent forward to 2026 using compound annual growth.
 *
 * Formula: projected = base × (1 + cagr)^years
 *
 * Uses a fixed 5% CAGR (PROJECTION_CAGR) — the post-peak rate observed in
 * Toronto after the 2021-2023 surge. Compound growth is used (not simple
 * interest) because each year's increase applies to an already-elevated base,
 * matching how Toronto rents have actually escalated.
 */
export function calculate2026Rent(baseRent: number): number {
  return Math.round(baseRent * Math.pow(1 + PROJECTION_CAGR, YEARS));
}

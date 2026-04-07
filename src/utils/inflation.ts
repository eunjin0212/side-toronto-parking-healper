const ANNUAL_RATE = 0.07;

/**
 * Projects a base rent forward using compound annual growth.
 *
 * Why compound? Each year's increase builds on the prior elevated base,
 * which mirrors how Toronto rents have actually escalated.
 */
export function projectRent(
  baseRent: number,
  baseYear: number,
  targetYear: number,
  annualRate: number = ANNUAL_RATE,
): number {
  return Math.round(baseRent * Math.pow(1 + annualRate, targetYear - baseYear));
}

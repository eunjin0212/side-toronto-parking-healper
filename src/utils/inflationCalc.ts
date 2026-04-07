const ANNUAL_RATE = 0.07;

/**
 * Projects a 2021 rent value forward to a target year using compound growth
 * at a fixed annual rate (7% by default, matching Toronto's observed trend).
 *
 * Why compound rather than simple? Each year's increase builds on the prior
 * year's elevated base, which mirrors how rents have actually escalated.
 */
export function projectRent(
  rent2021: number,
  targetYear: number,
  annualRate: number = ANNUAL_RATE,
): number {
  const yearsElapsed = targetYear - 2021;
  return Math.round(rent2021 * Math.pow(1 + annualRate, yearsElapsed));
}

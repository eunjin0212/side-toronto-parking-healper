export interface RentData {
  /** Official City of Toronto neighbourhood name */
  neighbourhood: string;
  /** Average monthly shelter cost for rented dwellings — 2021 census ($CAD) */
  avgRent2021: number;
  /** Projected monthly rent in 2026 using 7% compound annual growth rate */
  estimatedRent2026: number;
}

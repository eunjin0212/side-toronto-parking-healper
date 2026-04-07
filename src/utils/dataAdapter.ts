export interface NeighbourhoodRent {
  name: string;
  avgRent2021: number;
}

/**
 * Transforms the raw neighbourhood-profiles JSON (name → dollar amount)
 * into a typed array, dropping entries with no census rent figure.
 *
 * Why a separate adapter? Raw API shapes change across census years.
 * Keeping this boundary means the hook and UI never see the raw format.
 */
export function adaptRentData(
  raw: Record<string, number | null>,
): NeighbourhoodRent[] {
  return Object.entries(raw)
    .filter((entry): entry is [string, number] => entry[1] !== null)
    .map(([name, avgRent2021]) => ({ name, avgRent2021 }));
}

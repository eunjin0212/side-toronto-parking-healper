import rawData from '../data/neighbourhoodRent2021.json';

export interface NeighbourhoodRent {
  name: string;
  avgRent2021: number;
}

/**
 * Converts raw JSON (neighbourhood → dollar amount) into a typed array,
 * filtering out any entries where the census didn't report a rent figure.
 */
export function adaptRentData(): NeighbourhoodRent[] {
  return Object.entries(rawData as Record<string, number | null>)
    .filter((entry): entry is [string, number] => entry[1] !== null)
    .map(([name, avgRent2021]) => ({ name, avgRent2021 }));
}

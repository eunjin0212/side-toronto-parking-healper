/** Approximate 2026 rent range across Toronto neighbourhoods (CAD/month) */
const MIN_RENT = 1100;
const MAX_RENT = 2700;

/**
 * Maps a 2026 estimated monthly rent to a fill colour using a green→yellow→red
 * heat scale. Used for the choropleth map layer.
 */
export function getRentColor(rent: number): string {
  const t = Math.max(0, Math.min(1, (rent - MIN_RENT) / (MAX_RENT - MIN_RENT)));
  // hue: 120° (green) → 60° (yellow) → 0° (red)
  const hue = Math.round(120 * (1 - t));
  return `hsl(${hue}, 75%, 42%)`;
}

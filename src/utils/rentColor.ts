export const TIER_RED    = '#EF4444'; // > $3,500
export const TIER_ORANGE = '#F59E0B'; // $2,500 – $3,500
export const TIER_GREEN  = '#10B981'; // < $2,500

/**
 * Returns the visual tier colour for a 2026 estimated rent value.
 * Matches the choropleth map palette so UI components stay in sync.
 */
export function rentTierColor(rentValue: number): string {
  if (rentValue > 3500) return TIER_RED;
  if (rentValue >= 2500) return TIER_ORANGE;
  return TIER_GREEN;
}

/** Human-readable tier label for a given rent value. */
export function rentTierLabel(rentValue: number): string {
  if (rentValue > 3500) return 'High';
  if (rentValue >= 2500) return 'Mid';
  return 'Low';
}

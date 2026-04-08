import { useEffect, useMemo, useState } from 'react';
import { MapCanvas } from './components/organisms/MapCanvas';
import { FilterBar } from './components/organisms/FilterBar';
import { RentBottomSheet } from './components/organisms/RentBottomSheet';
import { useRentData } from './hooks/useRentData';
import { DEFAULT_FILTERS } from './types/filters';
import { getEffectiveRent } from './utils/rentFilter';
import type { RentData } from './types/rent';
import type { Filters } from './types/filters';

function App() {
  const { data, loading, error } = useRentData();
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState<RentData | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  // Destructure so the memo only reacts to year/unitType, not priceRange
  const { year, unitType } = filters;

  /**
   * Ceiling of the price slider — the highest effective rent in the dataset
   * for the currently selected year and unit type, rounded up to the nearest
   * $500. Recomputes whenever year or unitType changes so premium 3BR+
   * neighbourhoods are never clipped to grey.
   */
  const maxEffectiveRent = useMemo(() => {
    if (!data.length) return 5000;
    const peak = Math.max(
      ...data.map(d => getEffectiveRent(d, { year, unitType, priceRange: [0, Infinity] })),
    );
    return Math.ceil(peak / 500) * 500;
  }, [data, year, unitType]);

  // When the ceiling changes (year/unitType switch), reset the slider's upper
  // bound so the user always starts with the full range visible.
  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      priceRange: [prev.priceRange[0], maxEffectiveRent],
    }));
  }, [maxEffectiveRent]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500 text-sm">
        Loading rent data…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen text-red-500 text-sm">
        Failed to load rent data: {error}
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <FilterBar filters={filters} maxRent={maxEffectiveRent} onChange={setFilters} />
      <MapCanvas
        rentData={data}
        filters={filters}
        onNeighbourhoodSelect={setSelectedNeighbourhood}
      />
      <RentBottomSheet
        neighbourhood={selectedNeighbourhood}
        filters={filters}
        onClose={() => setSelectedNeighbourhood(null)}
      />
    </div>
  );
}

export default App;

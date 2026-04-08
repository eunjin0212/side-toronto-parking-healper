import { useEffect, useState } from 'react';
import { MapCanvas } from './components/organisms/MapCanvas';
import { FilterBar } from './components/organisms/FilterBar';
import { RentBottomSheet } from './components/organisms/RentBottomSheet';
import { useRentData } from './hooks/useRentData';
import { DEFAULT_FILTERS, PRICE_CAP } from './types/filters';
import type { RentData } from './types/rent';
import type { Filters, Year, UnitType } from './types/filters';

// ── URL param helpers ─────────────────────────────────────────────────────────

function filtersFromURL(): Filters {
  const p = new URLSearchParams(window.location.search);
  const filters: Filters = { ...DEFAULT_FILTERS };

  const year = p.get('year');
  if (year === '2021' || year === '2026') filters.year = Number(year) as Year;

  const unitType = p.get('unitType');
  if (unitType && ['studio', '1br', '2br', '3br'].includes(unitType)) {
    filters.unitType = unitType as UnitType;
  }

  const priceMin = Number(p.get('priceMin'));
  const priceMax = Number(p.get('priceMax'));
  if (!isNaN(priceMin) && !isNaN(priceMax) && p.has('priceMin') && p.has('priceMax')) {
    filters.priceRange = [
      Math.max(0, Math.min(priceMin, PRICE_CAP)),
      Math.max(0, Math.min(priceMax, PRICE_CAP)),
    ];
  }

  const rate = Number(p.get('rate'));
  if (!isNaN(rate) && p.has('rate') && rate >= -5 && rate <= 10) {
    filters.growthRate = rate;
  }

  return filters;
}

function syncURL(filters: Filters, neighbourhood: RentData | null) {
  const p = new URLSearchParams();
  p.set('year', String(filters.year));
  p.set('unitType', filters.unitType);
  p.set('priceMin', String(filters.priceRange[0]));
  p.set('priceMax', String(filters.priceRange[1]));
  p.set('rate', String(filters.growthRate));
  if (neighbourhood) p.set('hood', neighbourhood.neighbourhood);
  const newSearch = `?${p.toString()}`;
  if (window.location.search !== newSearch) {
    window.history.replaceState(null, '', newSearch);
  }
}

// ── App ───────────────────────────────────────────────────────────────────────

function App() {
  const { data, loading, error } = useRentData();
  const [filters, setFilters] = useState<Filters>(filtersFromURL);
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState<RentData | null>(null);

  // Restore selected neighbourhood from URL once data loads
  useEffect(() => {
    if (!data.length) return;
    const hood = new URLSearchParams(window.location.search).get('hood');
    if (!hood) return;
    const match = data.find(d => d.neighbourhood === hood);
    if (match) setSelectedNeighbourhood(match);
  }, [data]);

  // Keep URL in sync with state
  useEffect(() => {
    syncURL(filters, selectedNeighbourhood);
  }, [filters, selectedNeighbourhood]);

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
      <FilterBar filters={filters} onChange={setFilters} />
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

import { useState } from 'react';
import { MapCanvas } from './components/organisms/MapCanvas';
import { FilterBar } from './components/organisms/FilterBar';
import { RentBottomSheet } from './components/organisms/RentBottomSheet';
import { useRentData } from './hooks/useRentData';
import { DEFAULT_FILTERS } from './types/filters';
import type { RentData } from './types/rent';
import type { Filters } from './types/filters';

function App() {
  const { data, loading, error } = useRentData();
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState<RentData | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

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

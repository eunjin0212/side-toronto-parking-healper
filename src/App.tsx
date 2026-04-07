import { useState } from 'react';
import { MapCanvas } from './components/organisms/MapCanvas';
import { RentBottomSheet } from './components/organisms/RentBottomSheet';
import { useRentData } from './hooks/useRentData';
import type { RentData } from './types/rent';

function App() {
  const { data, loading, error } = useRentData();
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState<RentData | null>(null);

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
      <MapCanvas
        rentData={data}
        onNeighbourhoodSelect={setSelectedNeighbourhood}
      />
      <RentBottomSheet
        neighbourhood={selectedNeighbourhood}
        onClose={() => setSelectedNeighbourhood(null)}
      />
    </div>
  );
}

export default App;

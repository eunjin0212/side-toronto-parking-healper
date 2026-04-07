import { useEffect } from 'react';
import { MapCanvas } from './components/organisms/MapCanvas';
import { useRentData } from './hooks/useRentData';

function App() {
  const { data, loading, error } = useRentData();

  useEffect(() => {
    if (loading) return;

    if (error) {
      console.error('[useRentData] fetch failed:', error);
      return;
    }

    console.log(`[useRentData] ${data.length} neighbourhoods loaded`);
    console.table(
      data.slice(0, 10).map(({ neighbourhood, avgRent2021, estimatedRent2026 }) => ({
        Neighbourhood: neighbourhood,
        '2021 Avg Rent': `$${avgRent2021}`,
        '2026 Estimate (7% CAGR)': `$${estimatedRent2026}`,
      })),
    );
  }, [data, loading, error]);

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <MapCanvas />
    </div>
  );
}

export default App;

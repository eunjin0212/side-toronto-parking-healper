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
    data.slice(0, 5).forEach(({ name, avgRent2021, projectedRent2026 }) => {
      console.log(`${name} — 2021: $${avgRent2021}/mo  →  2026 est: $${projectedRent2026}/mo`);
    });
    console.table(
      data.slice(0, 10).map(({ name, avgRent2021, projectedRent2026 }) => ({
        Neighbourhood: name,
        '2021 Avg Rent': `$${avgRent2021}`,
        '2026 Projected (+7%/yr)': `$${projectedRent2026}`,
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

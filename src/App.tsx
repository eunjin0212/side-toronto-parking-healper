import { useEffect } from 'react';
import { MapCanvas } from './components/organisms/MapCanvas';
import { useRentData } from './hooks/useRentData';

function App() {
  const rentData = useRentData();

  useEffect(() => {
    if (rentData.length === 0) return;

    console.log(`[useRentData] ${rentData.length} neighbourhoods loaded`);

    // Log a sample to verify both 2021 actuals and 2026 projections
    const sample = rentData.slice(0, 5);
    sample.forEach(({ name, avgRent2021, projectedRent2026 }) => {
      console.log(
        `${name} — 2021: $${avgRent2021}/mo | 2026 est: $${projectedRent2026}/mo`,
      );
    });

    console.table(
      sample.map(({ name, avgRent2021, projectedRent2026 }) => ({
        Neighbourhood: name,
        '2021 Avg Rent': `$${avgRent2021}`,
        '2026 Projected (7%/yr)': `$${projectedRent2026}`,
      })),
    );
  }, [rentData]);

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <MapCanvas />
    </div>
  );
}

export default App;

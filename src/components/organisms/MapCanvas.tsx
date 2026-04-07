import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Toronto city centre coordinates
const TORONTO_CENTER: [number, number] = [43.7182, -79.3777];
const DEFAULT_ZOOM = 11;

export function MapCanvas() {
  return (
    <MapContainer
      center={TORONTO_CENTER}
      zoom={DEFAULT_ZOOM}
      style={{ height: '100%', width: '100%' }}
      // Prevent Leaflet attribution from overlapping future UI panels
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
    </MapContainer>
  );
}

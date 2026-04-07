import { useMemo, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import type { Layer, PathOptions, LeafletMouseEvent } from 'leaflet';
import type { Feature, FeatureCollection } from 'geojson';
import 'leaflet/dist/leaflet.css';
import { useNeighbourhoodBoundaries } from '../../hooks/useNeighbourhoodBoundaries';
import { getRentColor } from '../../utils/rentColor';
import type { RentData } from '../../types/rent';

interface MapCanvasProps {
  rentData: RentData[];
  onNeighbourhoodSelect: (neighbourhood: RentData | null) => void;
}

// Toronto city centre coordinates
const TORONTO_CENTER: [number, number] = [43.7182, -79.3777];
const DEFAULT_ZOOM = 11;

const BASE_STYLE: PathOptions = {
  weight: 1,
  opacity: 0.7,
  color: '#555',
  fillOpacity: 0.65,
};

const HOVER_STYLE: PathOptions = {
  weight: 2.5,
  opacity: 1,
  color: '#222',
  fillOpacity: 0.85,
};

/** Strips dots, hyphens, and apostrophes so names match across the two datasets. */
function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[.\-']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function MapCanvas({ rentData, onNeighbourhoodSelect }: MapCanvasProps) {
  const { geojson } = useNeighbourhoodBoundaries();

  // Build a fast lookup: normalized name → RentData
  const rentLookup = useMemo(() => {
    const map = new Map<string, RentData>();
    rentData.forEach(d => map.set(normalizeName(d.neighbourhood), d));
    return map;
  }, [rentData]);

  // Keep a ref to the last highlighted layer so we can reset it on mouseout
  const highlightedRef = useRef<Layer | null>(null);

  function getStyle(feature?: Feature): PathOptions {
    const name: string = feature?.properties?.AREA_NAME ?? '';
    const rentInfo = rentLookup.get(normalizeName(name));
    return {
      ...BASE_STYLE,
      fillColor: rentInfo ? getRentColor(rentInfo.estimatedRent2026) : '#aaa',
    };
  }

  function onEachFeature(feature: Feature, layer: Layer) {
    const name: string = feature.properties?.AREA_NAME ?? '';
    const rentInfo = rentLookup.get(normalizeName(name));

    layer.on({
      click: () => {
        onNeighbourhoodSelect(rentInfo ?? null);
      },
      mouseover: (e: LeafletMouseEvent) => {
        const target = e.target as { setStyle: (s: PathOptions) => void; bringToFront: () => void };
        // Reset previously highlighted layer
        if (highlightedRef.current && highlightedRef.current !== layer) {
          const prev = highlightedRef.current as unknown as { setStyle: (s: PathOptions) => void; feature?: Feature };
          prev.setStyle(getStyle(prev.feature));
        }
        target.setStyle({
          ...HOVER_STYLE,
          fillColor: rentInfo ? getRentColor(rentInfo.estimatedRent2026) : '#aaa',
        });
        target.bringToFront();
        highlightedRef.current = layer;
      },
      mouseout: (e: LeafletMouseEvent) => {
        const target = e.target as { setStyle: (s: PathOptions) => void };
        target.setStyle(getStyle(feature));
        highlightedRef.current = null;
      },
    });
  }

  return (
    <MapContainer
      center={TORONTO_CENTER}
      zoom={DEFAULT_ZOOM}
      style={{ height: '100%', width: '100%' }}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {geojson && (
        <GeoJSON
          key={rentData.length}
          data={geojson as FeatureCollection}
          style={getStyle}
          onEachFeature={onEachFeature}
        />
      )}
    </MapContainer>
  );
}

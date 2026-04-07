import { useMemo, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import type { Layer, PathOptions, LeafletMouseEvent } from 'leaflet';
import type { Feature, FeatureCollection } from 'geojson';
import 'leaflet/dist/leaflet.css';
import { useNeighbourhoodBoundaries } from '../../hooks/useNeighbourhoodBoundaries';
import type { RentData } from '../../types/rent';

// Toronto city centre coordinates
const TORONTO_CENTER: [number, number] = [43.7182, -79.3777];
const DEFAULT_ZOOM = 11;

// ── Colour tiers ────────────────────────────────────────────────────────────
const TIER_RED    = '#EF4444'; // > $3,500
const TIER_ORANGE = '#F59E0B'; // $2,500 – $3,500
const TIER_GREEN  = '#10B981'; // < $2,500
const TIER_GREY   = '#6B7280'; // no data

function rentTierColor(rentValue: number): string {
  if (rentValue > 3500) return TIER_RED;
  if (rentValue >= 2500) return TIER_ORANGE;
  return TIER_GREEN;
}

/**
 * Returns a Leaflet PathOptions object whose fill colour is determined by the
 * 2026 estimated rent tier: green → orange → red.
 */
function getBorderStyle(rentValue: number): PathOptions {
  const fill = rentTierColor(rentValue);
  return {
    fillColor: fill,
    fillOpacity: 0.72,
    color: 'rgba(255,255,255,0.18)',
    weight: 1,
    opacity: 1,
  };
}

const NO_DATA_STYLE: PathOptions = {
  fillColor: TIER_GREY,
  fillOpacity: 0.25,
  color: 'rgba(255,255,255,0.10)',
  weight: 1,
  opacity: 1,
};

/** Strips dots, hyphens, and apostrophes so names match across the two datasets. */
function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[.\-']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface MapCanvasProps {
  rentData: RentData[];
  onNeighbourhoodSelect: (neighbourhood: RentData | null) => void;
}

export function MapCanvas({ rentData, onNeighbourhoodSelect }: MapCanvasProps) {
  const { geojson } = useNeighbourhoodBoundaries();

  // Fast lookup: normalized name → RentData
  const rentLookup = useMemo(() => {
    const map = new Map<string, RentData>();
    rentData.forEach(d => map.set(normalizeName(d.neighbourhood), d));
    return map;
  }, [rentData]);

  const highlightedRef = useRef<Layer | null>(null);

  function getFeatureStyle(feature?: Feature): PathOptions {
    const name: string = feature?.properties?.AREA_NAME ?? '';
    const rentInfo = rentLookup.get(normalizeName(name));
    return rentInfo ? getBorderStyle(rentInfo.estimatedRent2026) : NO_DATA_STYLE;
  }

  function onEachFeature(feature: Feature, layer: Layer) {
    const name: string = feature.properties?.AREA_NAME ?? '';
    const rentInfo = rentLookup.get(normalizeName(name));

    // ── Tooltip ───────────────────────────────────────────────────────────
    if (rentInfo) {
      const valueColor = rentTierColor(rentInfo.estimatedRent2026);
      const html = `
        <div class="rent-tooltip-inner">
          <p class="rent-tooltip-name">${name}</p>
          <p class="rent-tooltip-value" style="color:${valueColor}">
            $${rentInfo.estimatedRent2026.toLocaleString()}
          </p>
          <p class="rent-tooltip-label">2026 EST. RENT / MO</p>
        </div>`;
      (layer as unknown as { bindTooltip: (html: string, opts: object) => void })
        .bindTooltip(html, {
          sticky: true,
          opacity: 1,
          className: 'rent-tooltip',
        });
    }

    // ── Interactions ──────────────────────────────────────────────────────
    layer.on({
      click: () => onNeighbourhoodSelect(rentInfo ?? null),

      mouseover: (e: LeafletMouseEvent) => {
        const target = e.target as {
          setStyle: (s: PathOptions) => void;
          bringToFront: () => void;
        };
        if (highlightedRef.current && highlightedRef.current !== layer) {
          const prev = highlightedRef.current as unknown as {
            setStyle: (s: PathOptions) => void;
            feature?: Feature;
          };
          prev.setStyle(getFeatureStyle(prev.feature));
        }
        target.setStyle({
          ...(rentInfo ? getBorderStyle(rentInfo.estimatedRent2026) : NO_DATA_STYLE),
          fillOpacity: 0.92,
          color: 'rgba(255,255,255,0.55)',
          weight: 2,
        });
        target.bringToFront();
        highlightedRef.current = layer;
      },

      mouseout: (e: LeafletMouseEvent) => {
        (e.target as { setStyle: (s: PathOptions) => void })
          .setStyle(getFeatureStyle(feature));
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
          style={getFeatureStyle}
          onEachFeature={onEachFeature}
        />
      )}
    </MapContainer>
  );
}

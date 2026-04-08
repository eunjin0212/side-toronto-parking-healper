import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, ZoomControl } from 'react-leaflet';
import type {
  GeoJSON as LeafletGeoJSON,
  Layer,
  PathOptions,
  LeafletMouseEvent,
} from 'leaflet';
import type { Feature, FeatureCollection } from 'geojson';
import 'leaflet/dist/leaflet.css';
import { useNeighbourhoodBoundaries } from '../../hooks/useNeighbourhoodBoundaries';
import { rentTierColor } from '../../utils/rentColor';
import { getEffectiveRent, isInPriceRange } from '../../utils/rentFilter';
import type { Filters, UnitType } from '../../types/filters';
import type { RentData } from '../../types/rent';

// Toronto city centre
const TORONTO_CENTER: [number, number] = [43.7182, -79.3777];
const DEFAULT_ZOOM = 11;

// ── Styles ───────────────────────────────────────────────────────────────────

function getBorderStyle(rentValue: number, unitType: UnitType): PathOptions {
  return {
    fillColor: rentTierColor(rentValue, unitType),
    fillOpacity: 0.72,
    color: 'rgba(255,255,255,0.18)',
    weight: 1,
    opacity: 1,
  };
}

const NO_DATA_STYLE: PathOptions = {
  fillColor: '#9CA3AF',
  fillOpacity: 0.22,
  color: 'rgba(255,255,255,0.08)',
  weight: 0.5,
  opacity: 0.6,
};

const OUT_OF_RANGE_STYLE: PathOptions = {
  fillColor: '#CBD5E1',
  fillOpacity: 0.10,
  color: 'rgba(255,255,255,0.05)',
  weight: 0.5,
  opacity: 0.3,
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[.\-']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildTooltipHtml(
  name: string,
  effectiveRent: number,
  year: Year,
  unitType: UnitType,
): string {
  const color = rentTierColor(effectiveRent, unitType);
  return `
    <div class="rent-tooltip-inner">
      <p class="rent-tooltip-name">${name}</p>
      <p class="rent-tooltip-value" style="color:${color}">
        $${effectiveRent.toLocaleString()}
      </p>
      <p class="rent-tooltip-label">${year} PROJECTED RENT / MO</p>
    </div>`;
}

// Type alias so we don't need to import from filters in this file's header
type Year = 2021 | 2026;

// Leaflet layer cast helpers
type LeafletPath = { setStyle: (s: PathOptions) => void };
type TooltipLayer = {
  getTooltip?: () => unknown;
  setTooltipContent?: (html: string) => void;
  bindTooltip: (html: string, opts: object) => void;
  getElement?: () => HTMLElement | null;
};

// ── Component ─────────────────────────────────────────────────────────────────

interface MapCanvasProps {
  rentData: RentData[];
  filters: Filters;
  onNeighbourhoodSelect: (neighbourhood: RentData | null) => void;
}

export function MapCanvas({ rentData, filters, onNeighbourhoodSelect }: MapCanvasProps) {
  const { geojson } = useNeighbourhoodBoundaries();

  const geoJsonRef   = useRef<LeafletGeoJSON | null>(null);
  const filtersRef   = useRef(filters);
  const highlightRef = useRef<Layer | null>(null);

  // Keep filtersRef in sync after every render (safe pattern for "latest value" ref)
  useEffect(() => {
    filtersRef.current = filters;
  });

  const rentLookup = useMemo(() => {
    const map = new Map<string, RentData>();
    rentData.forEach(d => map.set(normalizeName(d.neighbourhood), d));
    return map;
  }, [rentData]);

  // ── Imperative layer update when filters change ───────────────────────────
  useEffect(() => {
    const root = geoJsonRef.current;
    if (!root) return;

    root.eachLayer(featureLayer => {
      const feature = (featureLayer as { feature?: Feature }).feature;
      if (!feature) return;

      const name: string = feature.properties?.AREA_NAME ?? '';
      const rentInfo = rentLookup.get(normalizeName(name));
      if (!rentInfo) return;

      const effectiveRent = getEffectiveRent(rentInfo, filters);
      const inRange       = isInPriceRange(rentInfo, filters);

      // Visual style
      (featureLayer as unknown as LeafletPath).setStyle(
        inRange ? getBorderStyle(effectiveRent, filters.unitType) : OUT_OF_RANGE_STYLE,
      );

      // Pointer events (non-interactive when filtered out)
      const el = (featureLayer as unknown as TooltipLayer).getElement?.();
      if (el) el.style.pointerEvents = inRange ? '' : 'none';

      // Tooltip content
      const tl = featureLayer as unknown as TooltipLayer;
      if (tl.getTooltip?.() && tl.setTooltipContent) {
        tl.setTooltipContent(buildTooltipHtml(name, effectiveRent, filters.year, filters.unitType));
      }
    });
  }, [filters, rentLookup]);

  // ── Per-feature style (used on initial GeoJSON mount) ─────────────────────
  function getFeatureStyle(feature?: Feature): PathOptions {
    const name: string = feature?.properties?.AREA_NAME ?? '';
    const rentInfo = rentLookup.get(normalizeName(name));
    if (!rentInfo) return NO_DATA_STYLE;
    const f = filtersRef.current;
    return isInPriceRange(rentInfo, f)
      ? getBorderStyle(getEffectiveRent(rentInfo, f), f.unitType)
      : OUT_OF_RANGE_STYLE;
  }

  // ── Event binding per feature ─────────────────────────────────────────────
  function onEachFeature(feature: Feature, layer: Layer) {
    const name: string = feature.properties?.AREA_NAME ?? '';
    const rentInfo = rentLookup.get(normalizeName(name));

    // Tooltip
    if (rentInfo) {
      const f  = filtersRef.current;
      const ef = getEffectiveRent(rentInfo, f);
      (layer as unknown as TooltipLayer).bindTooltip(
        buildTooltipHtml(name, ef, f.year, f.unitType),
        { sticky: true, opacity: 1, className: 'rent-tooltip' },
      );
    }

    layer.on({
      click: () => {
        const f = filtersRef.current;
        if (rentInfo && isInPriceRange(rentInfo, f)) {
          onNeighbourhoodSelect(rentInfo);
        }
      },

      mouseover: (e: LeafletMouseEvent) => {
        const f = filtersRef.current;
        if (!rentInfo || !isInPriceRange(rentInfo, f)) return;

        const target = e.target as unknown as LeafletPath & { bringToFront: () => void };

        // Reset previously highlighted layer
        if (highlightRef.current && highlightRef.current !== layer) {
          const prev = highlightRef.current as unknown as LeafletPath & { feature?: Feature };
          prev.setStyle(getFeatureStyle(prev.feature));
        }

        target.setStyle({
          ...getBorderStyle(getEffectiveRent(rentInfo, f), f.unitType),
          fillOpacity: 0.92,
          color: 'rgba(255,255,255,0.55)',
          weight: 2,
        });
        target.bringToFront();
        highlightRef.current = layer;
      },

      mouseout: (e: LeafletMouseEvent) => {
        (e.target as unknown as LeafletPath).setStyle(getFeatureStyle(feature));
        highlightRef.current = null;
      },
    });
  }

  return (
    <MapContainer
      center={TORONTO_CENTER}
      zoom={DEFAULT_ZOOM}
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
    >
      <ZoomControl position="bottomright" />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {geojson && (
        <GeoJSON
          ref={geoJsonRef}
          data={geojson as FeatureCollection}
          style={getFeatureStyle}
          onEachFeature={onEachFeature}
        />
      )}
    </MapContainer>
  );
}

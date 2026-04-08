# Toronto Rent Scope

### Explore the present and future of Toronto's rental market.

An interactive heatmap that visualizes average rent across 140+ Toronto neighbourhoods — powered by the City of Toronto's Open Data, projected forward to 2026 using a user-configurable compound growth rate.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-EF008F?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)

---

## Features

| Feature | Details |
|---|---|
| **Interactive Heatmap** | 140+ GeoJSON neighbourhood polygons colour-coded by rent tier |
| **Unit Type Filter** | Studio · 1 Bedroom · 2 Bedrooms · 3+ Bedrooms, all scaled relative to the 1BR census baseline |
| **Price Range Slider** | Dual-thumb filter; out-of-range neighbourhoods fade without disappearing |
| **Annual Growth Rate** | −5% to +10% CAGR slider for real-time 2026 projection scenarios |
| **2021 / 2026 Toggle** | Switch between census actuals and forward projections |
| **Deep Red Logic Cap** | Rents ≥ $5,000 always render as Deep Red regardless of slider position |
| **Share Button** | Copies a URL encoding all active filter state and the selected neighbourhood |
| **URL Hydration** | Full app state is restored from URL parameters on page load |
| **Glassmorphism UI** | `backdrop-filter: blur(8px)` filter bar at z-index 1100, floating above the map |
| **Data Disclaimer** | In-line info popup referencing the 2021 Census data source and projection methodology |

---

## System Architecture

```
src/
├── components/
│   ├── molecules/
│   │   ├── FilterGroup.tsx          # Icon + label wrapper for filter controls
│   │   └── PriceRangeSlider.tsx     # Dual-thumb range input with custom CSS
│   └── organisms/
│       ├── FilterBar.tsx            # Year · Unit Type · Price · Growth Rate · Info
│       ├── MapCanvas.tsx            # Leaflet map with imperative layer updates
│       └── RentBottomSheet.tsx      # Draggable detail panel with Share button
├── hooks/
│   ├── useRentData.ts               # Loads and normalises bundled 2021 census JSON
│   └── useNeighbourhoodBoundaries.ts  # Fetches GeoJSON from Toronto Open Data API
├── utils/
│   ├── inflation.ts                 # calculate2026Rent(base, cagr) — compound growth
│   ├── rentFilter.ts                # getEffectiveRent · isInPriceRange
│   ├── rentColor.ts                 # Per-unit-type tier thresholds and colour logic
│   └── dataAdapter.ts               # Raw JSON → typed RentData[]
├── types/
│   ├── filters.ts                   # Filters interface · DEFAULT_FILTERS · UNIT_MULTIPLIERS
│   └── rent.ts                      # RentData interface
└── App.tsx                          # Root: URL hydration · state management · layout
```

### Data Flow

```
  Toronto Open Data API  ──→  useNeighbourhoodBoundaries  ──→  MapCanvas
  (GeoJSON boundaries)

  Bundled census JSON    ──→  useRentData  ──→  App state  ──→  FilterBar
                                                    │               (user input)
                                                    ↓
                                              MapCanvas (heatmap re-colour)
                                                    │
                                          click neighbourhood
                                                    ↓
                                          RentBottomSheet
                                         (Share → URL encode)
```

---

## Technical Challenges

### 1. Relative Scaling Across Unit Types

The 2021 Toronto Census provides a single average rent per neighbourhood — not broken down by unit type. Switching the unit filter to 3+ Bedrooms with a fixed colour scale caused the entire map to turn red, because a $3,800 two-bedroom is expensive in absolute terms but average for its category.

**Solution:** A multiplier table anchored to the 1BR census baseline reconstructs per-unit-type estimates:

| Unit Type | Multiplier | Basis |
|---|---|---|
| Studio | 0.75× | CMHC 2023 ratio |
| 1 Bedroom | 1.00× | Census baseline |
| 2 Bedrooms | 1.35× | CMHC 2023 ratio |
| 3+ Bedrooms | 1.70× | CMHC 2023 ratio |

Pair this with per-unit-type colour thresholds in `rentColor.ts`, and the heatmap answers *"Is this neighbourhood affordable for this unit type?"* consistently across all filter states.

### 2. Logic Cap for Premium Neighbourhood Outliers

Several Toronto neighbourhoods (e.g., Yorkville, Forest Hill) project above $5,000/mo for larger units. A naïve closed-interval filter silently renders these as featureless grey — indistinguishable from areas with no census data.

**Solution:** `PRICE_CAP = 5_000` acts as an open upper bound. When the slider's upper thumb sits at the cap, all rents ≥ $5,000 are unconditionally in-range and coloured Deep Red, consolidating them into a visible "High-Premium" tier.

```typescript
// rentFilter.ts
if (max >= PRICE_CAP && rent >= PRICE_CAP) return true;
```

```typescript
// rentColor.ts
if (rentValue >= PRICE_CAP) return TIER_RED; // always Deep Red
```

The slider label reads `$5,000+` when at the cap, explicitly communicating the open-ended boundary to users.

### 3. Imperative Leaflet Layer Updates

React's reconciler re-mounts `<GeoJSON>` whenever its `data` or `style` props change — destroying and recreating 140+ DOM elements. This produces visible flicker on every filter interaction.

**Solution:** `MapCanvas` holds a stable `ref` to the Leaflet layer and calls `eachLayer()` imperatively on filter changes, updating only `fillColor`, `fillOpacity`, and tooltip content without touching the DOM structure. A `filtersRef` captures the latest filter values inside Leaflet event callbacks, preventing stale closure bugs.

### 4. CORS for Toronto Open Data GeoJSON

Toronto Open Data does not serve CORS headers compatible with browser `fetch()` from third-party origins.

**Solution:** A Vite dev proxy (`/toronto-api/*` → `https://ckan0.cf.opendata.inter.toronto.ca`) handles development. `vercel.json` rewrites cover the same in production.

### 5. Async URL State Hydration

Restoring a shared link that includes a selected neighbourhood requires correlating a neighbourhood name from the URL with `rentData`, which loads asynchronously. Attempting to restore state before data loads silently fails.

**Solution:** `filtersFromURL()` runs synchronously as the `useState` initialiser — no extra render. The `hood` parameter is consumed inside a `useEffect` gated on `data.length > 0`, guaranteeing the lookup fires only once data is available.

---

## Getting Started

### Prerequisites

- Node.js 20+
- A `.env` file:

```env
VITE_TORONTO_RENT_RESOURCE_ID=19d4a806-7385-4889-acf2-256f1e079060
```

### Development

```bash
npm install
npm run dev      # → http://localhost:5173
```

### Production

```bash
npm run build    # Type-check + Vite build
npm run preview  # Preview locally
npm run lint     # ESLint
```

---

## Data Disclaimer

> **Important:** Rent figures are derived from the **2021 Canadian Census** (Statistics Canada), distributed via the City of Toronto's Open Data portal. 2026 projections are **mathematical simulations** based on user-configured compound annual growth rates and do not represent official forecasts, appraisals, or market listings.
>
> Actual rental prices depend on building age, condition, proximity to transit, landlord pricing, and short-term market conditions not captured in census averages. This tool is intended for exploratory and educational purposes only.
>
> **Source:** City of Toronto Open Data — Neighbourhood Profiles (2021 Census)

---

## Tech Stack

| Package | Version | Role |
|---|---|---|
| React | 19.2 | UI framework |
| TypeScript | ~6.0 | Type safety |
| Vite | 6 | Build toolchain + dev proxy |
| react-leaflet / leaflet | 5.0 / 1.9 | Map rendering + GeoJSON |
| Tailwind CSS | v4 | Utility styling |
| Framer Motion | 12 | Spring animations |
| Lucide React | 1.7 | Icon system |

---

## Deployment

`vercel.json` includes API rewrites for the Toronto Open Data proxy and SPA routing fallback. Deploy directly from the repository root.

---

<p align="center">
  Built with intentional architecture · City of Toronto Open Data · 2025
</p>

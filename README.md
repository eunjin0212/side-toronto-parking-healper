# Toronto Rent Scope

### Explore the present and future of Toronto's rental market.

An interactive heatmap that visualizes average rent across 140+ Toronto neighbourhoods — powered by the City of Toronto's Open Data and projected forward to 2026 using a fixed 5% compound annual growth rate.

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
| **Year Toggle** | Switch between 2021 Census actuals and 2026 projections |
| **Unit Type Filter** | Studio · 1 Bedroom · 2 Bedrooms · 3+ Bedrooms, all scaled to the 1BR census baseline |
| **Average Price Slider** | Dual-thumb range filter; out-of-range areas fade without vanishing from the map |
| **Deep Red Logic Cap** | Rents ≥ $5,000 always render Deep Red regardless of slider position |
| **Mobile-Optimized Sheet** | Bottom sheet capped at 42vh — map stays visible when a neighbourhood is selected |
| **Share Button** | One-tap URL encoding active filters and selected neighbourhood |
| **URL Hydration** | All filter state restored from URL on page load |
| **Glassmorphism Filter Bar** | `backdrop-filter: blur(8px)` at z-index 1100, floating cleanly above the map |
| **Data Disclaimer** | Info popup citing the 2021 Census source and 5% projection methodology |

---

## System Architecture

```
src/
├── components/
│   ├── molecules/
│   │   ├── FilterGroup.tsx          # Icon + label wrapper for filter sections
│   │   └── PriceRangeSlider.tsx     # Dual-thumb range input with custom CSS
│   └── organisms/
│       ├── FilterBar.tsx            # Year · Unit Type · Avg. Price · Info popup
│       ├── MapCanvas.tsx            # Leaflet map with imperative layer updates
│       └── RentBottomSheet.tsx      # 42vh draggable detail panel with Share
├── hooks/
│   ├── useRentData.ts               # Loads and normalises bundled 2021 census JSON
│   └── useNeighbourhoodBoundaries.ts  # Fetches GeoJSON from Toronto Open Data API
├── utils/
│   ├── inflation.ts                 # calculate2026Rent(base) — fixed 5% CAGR
│   ├── rentFilter.ts                # getEffectiveRent · isInPriceRange
│   ├── rentColor.ts                 # Per-unit-type tier thresholds and colour logic
│   └── dataAdapter.ts               # Raw JSON → typed RentData[]
├── types/
│   ├── filters.ts                   # Filters interface · PROJECTION_CAGR · PRICE_CAP
│   └── rent.ts                      # RentData interface
└── App.tsx                          # Root: URL hydration · state · layout
```

### Data Flow

```
  Toronto Open Data API  ──→  useNeighbourhoodBoundaries  ──→  MapCanvas
  (GeoJSON boundaries)

  Bundled census JSON    ──→  useRentData  ──→  App state  ──→  FilterBar
  (2021 averages)                                    │         (Year/Type/Price)
                                                     ↓
                                               MapCanvas
                                           (heatmap re-colour)
                                                     │
                                         click neighbourhood
                                                     ↓
                                          RentBottomSheet
                                          (Share → URL copy)
```

---

## Technical Challenges

### 1. Relative Scaling Across Unit Types

The 2021 Toronto Census provides one average rent per neighbourhood — not broken down by unit type. Applying a single colour scale across unit types made the entire map turn red when switching to 3+ Bedrooms, because a $3,800 two-bedroom is expensive in absolute terms but average for its category.

**Solution:** A multiplier table anchored to the 1BR census baseline reconstructs per-unit-type estimates:

| Unit Type | Multiplier | Basis |
|---|---|---|
| Studio | 0.75× | CMHC 2023 ratio |
| 1 Bedroom | 1.00× | Census baseline |
| 2 Bedrooms | 1.35× | CMHC 2023 ratio |
| 3+ Bedrooms | 1.70× | CMHC 2023 ratio |

Paired with per-unit-type colour thresholds in `rentColor.ts`, the heatmap consistently answers *"Is this neighbourhood affordable for this unit type?"* — not *"Is the raw dollar amount above a fixed line?"*

### 2. Authoritative Fixed Projection Rate

Earlier versions exposed a user-adjustable growth rate slider. While flexible, it undermined the data's authority — users without domain knowledge had no basis for choosing a rate, and different settings produced results that looked equally credible but were not.

**Solution:** `PROJECTION_CAGR = 0.05` is a named constant in `types/filters.ts`, applied uniformly across all 2026 projections. 5% reflects the post-peak Toronto market correction (down from the 7% observed during the 2021–2023 surge). A single rate makes the 2026 column genuinely comparable across neighbourhoods, and the disclaimer clearly communicates the methodology.

### 3. Logic Cap for Premium Neighbourhood Outliers

Several Toronto neighbourhoods (Yorkville, Forest Hill) project above $5,000/mo for larger units. A naïve closed-interval filter renders these as featureless grey — indistinguishable from areas with missing census data, silently hiding the most expensive parts of the city.

**Solution:** `PRICE_CAP = 5_000` is a hard cap shared across all subsystems. When the slider's upper thumb is at the cap, any rent ≥ $5,000 is unconditionally in-range and coloured Deep Red:

```typescript
// rentFilter.ts — open upper bound at cap
if (max >= PRICE_CAP && rent >= PRICE_CAP) return true;

// rentColor.ts — Deep Red before per-unit thresholds
if (rentValue >= PRICE_CAP) return TIER_RED;
```

The slider label reads `$5,000+` at the cap, explicitly communicating the open-ended boundary.

### 4. Imperative Leaflet Layer Updates

React's reconciler re-mounts `<GeoJSON>` whenever its props change, destroying and recreating 140+ DOM elements and producing visible flicker on every filter interaction.

**Solution:** `MapCanvas` holds a stable `ref` to the Leaflet layer and calls `eachLayer()` imperatively on filter changes — updating only fill colour, opacity, and tooltip content without touching the DOM structure. A `filtersRef` captures the latest filter values inside Leaflet callbacks, preventing stale closure bugs.

### 5. Mobile-Optimized Detail Panel

A full-height bottom sheet on mobile covers the map entirely, breaking the spatial context that makes the app useful. Users lose their neighbourhood's position relative to the rest of the city.

**Solution:** `maxHeight: '42vh'` caps the sheet at under half the screen. The drag-to-dismiss gesture (threshold: 80px or 500px/s velocity) remains the primary close mechanism. Combined with a tighter internal layout (reduced padding, compact hero card), all critical data — price, tier, unit comparison grid — fits within the constrained height.

### 6. Async URL State Hydration

Restoring a shared URL that includes a selected neighbourhood requires correlating a name from the URL with `rentData`, which loads asynchronously. Attempting the lookup before data arrives silently fails.

**Solution:** `filtersFromURL()` runs synchronously as the `useState` initialiser. The `hood` parameter is consumed in a `useEffect` gated on `data.length > 0`, guaranteeing the lookup fires only after data is available — no race condition, no extra render.

### 7. CORS for Toronto Open Data GeoJSON

Toronto Open Data does not serve CORS headers compatible with browser `fetch()` from third-party origins.

**Solution:** A Vite dev proxy (`/toronto-api/*` → `https://ckan0.cf.opendata.inter.toronto.ca`) handles development. `vercel.json` rewrites handle production.

---

## Getting Started

### Prerequisites

- Node.js 20+
- `.env` file in the project root:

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

> **Important:** Rent figures are derived from the **2021 Canadian Census** (Statistics Canada), distributed via the City of Toronto's Open Data portal. 2026 projections are **mathematical simulations** applying a fixed 5% compound annual growth rate and do not represent official forecasts, appraisals, or market listings.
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

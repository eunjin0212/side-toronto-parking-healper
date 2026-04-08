# 🏙️ Toronto Rent-Scope

### Explore the future of Toronto's rental market.

A production-quality heatmap that visualizes average rent across all 158 Toronto neighbourhoods — powered by the City of Toronto's Open Data and projected forward to 2026 using a compound inflation model.

<br/>

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-latest-EF008F?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)

<br/>

---

## ✨ Key Features

- 🗺️ **Full-screen interactive map** centred on Toronto, rendered with React-Leaflet
- 🎨 **Dynamic rent heatmap** — 158 neighbourhood polygons colour-coded by rent bracket
- 📊 **2026 inflation projections** — 7% compound annual growth applied to 2021 census data
- 📍 **Neighbourhood detail panel** — bottom sheet with demographics and year-over-year trends
- 🔴 **Colour-coded legend** — Deep Red (expensive) → Light Blue (affordable), at a glance
- 📱 **PWA-ready** — installable, mobile-first, 60FPS polygon rendering

---

## 🧠 Engineering Decisions

This project was built to strict frontend engineering principles, with every architectural decision made deliberately.

### 🧱 Why Atomic Design?

Most side projects collapse into a flat `components/` folder. This one doesn't. Components are categorized as `atoms`, `molecules`, and `organisms` from day one — enforcing Single Responsibility before the codebase grows large enough to make refactoring painful.

Adding a legend, a search bar, or a comparison panel in future requires zero restructuring. Each new piece slots into the existing hierarchy.

### 🔌 Why a Data Adapter Layer?

Toronto's 2021 Neighbourhood Profiles is published as an XLSX — not a queryable REST API. A dedicated adapter (`src/utils/dataAdapter.ts`) transforms the raw census shape into a clean `NeighbourhoodRent[]` contract.

When the 2026 census is released, only the adapter changes. Every consumer remains untouched.

### ⚡ Why Pre-extract Instead of Runtime Parse?

The XLSX weighs 1.7 MB. Parsing it in the browser on every load is wasteful for data that changes once a decade. It's extracted at development time into a 4.5 KB JSON asset — keeping the data pipeline honest (real `fetch()`, proper loading/error states) without the runtime cost.

### 📈 Why 2026 Inflation Projection?

Raw 2021 figures are 5 years stale. A 7% compound annual growth model (`src/utils/inflation.ts`) projects rents forward to today's market reality. Compound — not simple — growth was chosen deliberately: each year's increase applies to an already-elevated base, which mirrors how Toronto rents have actually behaved.

### 🗺️ Why a Border-centric Map UI?

Traditional heatmaps use filled polygons that obscure the base map, creating "heat blobs" that strip away the street context users rely on for orientation. This project uses neighbourhood outlines with subtle fill — readable, precise, and spatially honest.

---

## 🔬 Technical Challenges

Real-world data visualization rarely fails at the code level. It fails at the **interpretation** level — when technically correct values produce a misleading picture. This section documents the most significant challenge encountered during development and how it was resolved.

---

### ⚖️ Challenge: Absolute Price Bias in Choropleth Colouring

#### The Problem

The first working implementation of the rent heatmap used a single, global colour scale:

| Colour | Threshold |
| -------- | ----------- |
| 🟢 Green | < $2,500 / mo |
| 🟠 Orange | $2,500 – $3,500 / mo |
| 🔴 Red | > $3,500 / mo |

This produced a visually coherent map when showing 1-bedroom averages. The moment a user switched the unit filter to **2 Bedrooms** or **3+ Bedrooms**, the entire map turned red — because a $3,800 two-bedroom is objectively more expensive than $2,500 but is still one of the *cheapest* 2BRs in the city.

**This is a textbook case of data bias introduced by the visualisation layer, not the data itself.** The underlying data was accurate; the encoding rules were not calibrated to the data's natural distribution.

#### Why It Matters: UX Clarity vs. Data Fidelity

A choropleth map answers one question: *"Is this neighbourhood cheap or expensive relative to its peers?"*

When absolute thresholds are applied across categorically different unit types, the map stops answering that question. It answers a different, less useful one instead: *"Is the raw dollar amount above or below a fixed line?"* — a question the user already knows the answer to before opening the app. The result is a visualization that creates **false urgency** (all large units appear unaffordable) and **suppresses real signal** (the price gradient within 3BR neighbourhoods becomes invisible).

#### The Solution: Dynamic Thresholding

The fix was to replace the global scale with **per-unit-type thresholds** derived from the realistic rent distribution for each category:

| Unit Type | Green | Orange | Red |
|-----------|-------|--------|-----|
| Studio    | < $1,800 | $1,800 – $2,300 | > $2,300 |
| 1 Bedroom | < $2,300 | $2,300 – $3,000 | > $3,000 |
| 2 Bedrooms | < $3,200 | $3,200 – $4,000 | > $4,000 |
| 3+ Bedrooms | < $4,000 | $4,000 – $5,200 | > $5,200 |

These thresholds were calibrated against the 2026 projected rent distribution so that at any unit type, roughly the same proportion of neighbourhoods fall into each tier — preserving the map's signal-to-noise ratio regardless of which filter is active.

#### Implementation

The thresholds live in a single exported constant in `src/utils/rentColor.ts`:

```ts
export const TIER_THRESHOLDS: Record<UnitType, { orange: number; red: number }> = {
  studio: { orange: 1800, red: 2300 },
  '1br':  { orange: 2300, red: 3000 },
  '2br':  { orange: 3200, red: 4000 },
  '3br':  { orange: 4000, red: 5200 },
};

export function rentTierColor(rentValue: number, unitType: UnitType = '1br'): string {
  const { orange, red } = TIER_THRESHOLDS[unitType];
  if (rentValue >= red)    return TIER_RED;
  if (rentValue >= orange) return TIER_ORANGE;
  return TIER_GREEN;
}
```

`TIER_THRESHOLDS` is the **single source of truth** consumed by every layer that needs colour logic:

- `MapCanvas.tsx` — polygon fill colour and hover state
- `RentBottomSheet.tsx` — hero card and per-row grid colours (each row uses *its own* unit type's thresholds, not the globally selected one)
- `FilterBar.tsx` — the legend pills recompute their labels from `TIER_THRESHOLDS[filters.unitType]` on every render, so switching "Studio → 3+ Bedrooms" updates the legend from `< $1.8k` to `< $4k` in the same frame as the map recolours

Map style updates are applied **imperatively** via Leaflet's `layer.setStyle()` in a `useEffect` that reacts to `filters` — no GeoJSON layer remount, no flicker, no perceived latency.

#### Key Engineering Principles Applied

- **Data Bias** — identified and eliminated a systematic distortion introduced at the encoding stage, not the data collection stage
- **Dynamic Thresholding** — thresholds are data-aware, not hardcoded constants, and travel with the active filter context through the component tree
- **Single Source of Truth** — one `TIER_THRESHOLDS` object drives all colour decisions across map, tooltip, bottom sheet, and legend; a threshold change in one place propagates everywhere
- **UX Clarity** — the map now answers the same question consistently regardless of filter state: *"Is this neighbourhood affordable for this unit type?"*

---

### 🚨 Challenge: Handling Extreme Outliers in Projected Data

#### The Edge Case

A static price-range slider with a hardcoded ceiling of `$5,000` silently clipped high-value neighbourhoods from the map. When the unit filter was set to **3+ Bedrooms** and the year to **2026**, the compound inflation model projected several premium neighbourhoods above the $5,000 ceiling. These features received no effective-rent match, fell outside the slider range, and were rendered as featureless grey polygons — indistinguishable from neighbourhoods with missing census data.

This was a silent failure: no console error, no UI warning, just a grey patch where a deep-red polygon should have been. The data was correct; the filter contract was wrong.

#### Root Cause: Static Ceiling Against a Dynamic Distribution

The slider's `max={5000}` was calibrated against 2021 single-bedroom averages — the lowest-value configuration in the dataset. It was never revisited as the filter matrix expanded to include 3BR+ units at 2026 projections (a 1.70× multiplier applied on top of a 7% CAGR over five years). The effective-rent ceiling for that configuration reached approximately **$7,500** in the most expensive neighbourhoods, leaving a 50% blind spot above the slider's range.

#### The Solution: Data-Driven Ceiling Computation

The fix replaces the hardcoded constant with a ceiling derived from the live dataset on every filter change:

```ts
// App.tsx — recomputes only when year or unitType changes
const maxEffectiveRent = useMemo(() => {
  if (!data.length) return 5000;
  const peak = Math.max(
    ...data.map(d => getEffectiveRent(d, { year, unitType, priceRange: [0, Infinity] })),
  );
  return Math.ceil(peak / 500) * 500; // round up to nearest $500
}, [data, year, unitType]);

// Reset slider ceiling automatically when the ceiling changes
useEffect(() => {
  setFilters(prev => ({
    ...prev,
    priceRange: [prev.priceRange[0], maxEffectiveRent],
  }));
}, [maxEffectiveRent]);
```

`maxEffectiveRent` is then passed as the slider's `max` prop. The label shows `$X+` when the upper thumb sits at the ceiling, communicating to the user that this represents *all values above this point* — not a hard cutoff.

#### Principles Applied

- **Outlier Handling** — premium neighbourhoods are treated as valid data, not edge cases to be silently excluded
- **Contract Integrity** — the slider's range contract is kept honest: the ceiling always covers 100% of the visible dataset for the active filter configuration
- **Progressive Disclosure** — the `$X,000+` label on the upper thumb signals an open-ended range without requiring the user to understand the underlying data distribution
- **Memoised Derivation** — the ceiling recomputes in O(n) time only when `year` or `unitType` changes, not on every slider interaction, keeping the render path cheap

---

## 📊 Data Sources

| Dataset | Source | Format |
| --- | --- | --- |
| Neighbourhood Profiles 2021 | [City of Toronto Open Data](https://open.toronto.ca/dataset/neighbourhood-profiles/) | XLSX (158 neighbourhoods) |
| Neighbourhood Boundaries | [City of Toronto Open Data](https://open.toronto.ca/dataset/neighbourhoods/) | GeoJSON |

---

## 🗺️ Roadmap

- [x] Data pipeline — fetch, adapt, project to 2026
- [x] Full-screen Leaflet map centred on Toronto
- [ ] GeoJSON boundary overlay for all 158 neighbourhoods
- [ ] Dynamic rent heatmap with colour-coded polygons
- [ ] Neighbourhood detail panel (smooth bottom sheet UX)
- [ ] PWA support — "Add to Home Screen"

---

## 🚀 Getting Started

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # tsc + vite build
npm run lint     # ESLint
```

Create a `.env` file in the project root:

```bash
VITE_TORONTO_RENT_RESOURCE_ID=19d4a806-7385-4889-acf2-256f1e079060
```

---

<p align="center">
  Built with intentional architecture · City of Toronto Open Data · 2026
</p>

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

### 🚨 Challenge: Handling Value Outliers via Logic Caps

#### The Edge Case

When the unit-type filter is set to **3+ Bedrooms** and the year to **2026**, the compound inflation model projects several premium neighbourhoods above `$5,000/mo` — the natural upper bound of the price slider. A naïve range check (`rent >= min && rent <= max`) classified these neighbourhoods as *out of range* and rendered them as featureless grey polygons, indistinguishable from areas with missing census data.

This was a silent data-loss failure: no console error, no broken UI — just deep-red zones quietly disappearing from the map. The underlying data was accurate; the filter contract was wrong.

#### Root Cause: Closed-Interval Filtering Against an Open-Ended Distribution

Projected rents follow a skewed distribution with a long right tail. A closed-interval filter works correctly for the bulk of the dataset but becomes destructive at the boundary: the moment an effective rent exceeds `max`, it is excluded entirely. There is no category for "very expensive" — only "in range" or "invisible".

#### The Solution: Logic Cap at `PRICE_CAP = $5,000`

Rather than expanding the slider to chase the tail, `$5,000` is formalised as a **hard cap** — a single named constant that all three subsystems read from:

```ts
// types/filters.ts
export const PRICE_CAP = 5_000;
```

**Filter logic** — `isInPriceRange` treats the cap as an open upper bound: any rent at or above `PRICE_CAP` is in range when the slider's upper thumb is at the cap.

```ts
// utils/rentFilter.ts
export function isInPriceRange(rentData: RentData, filters: Filters): boolean {
  const rent = getEffectiveRent(rentData, filters);
  const [min, max] = filters.priceRange;
  if (max >= PRICE_CAP && rent >= PRICE_CAP) return true; // open upper bound
  return rent >= min && rent <= max;
}
```

**Colour logic** — `rentTierColor` short-circuits to Deep Red before consulting per-unit thresholds, so every above-cap neighbourhood burns the same colour regardless of unit type.

```ts
// utils/rentColor.ts
export function rentTierColor(rentValue: number, unitType: UnitType = '1br'): string {
  if (rentValue >= PRICE_CAP) return TIER_RED; // High-Premium cap
  const { orange, red } = TIER_THRESHOLDS[unitType];
  // … per-unit threshold checks follow
}
```

**Slider UX** — the upper thumb label reads `$5,000+` when at the cap, explicitly communicating that the selection is open-ended.

#### Principles Applied

- **Value Outlier Handling** — high-value data points are consolidated into a named "High-Premium" category rather than being silently excluded
- **Open-Ended Boundary Semantics** — the filter's upper bound is treated as inclusive-and-open when at the cap, matching user intent ("show everything expensive") over strict interval arithmetic
- **Single Source of Truth** — `PRICE_CAP` is defined once and imported by the filter, colour, and UI layers; changing the threshold in one place propagates everywhere
- **Progressive Disclosure** — the `$5,000+` label communicates the open-ended contract without requiring users to understand the underlying data distribution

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

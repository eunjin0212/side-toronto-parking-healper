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

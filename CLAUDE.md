# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server
npm run build     # Type-check + build for production (tsc -b && vite build)
npm run lint      # ESLint
npm run preview   # Preview production build
```

No test runner is configured yet.

## Architecture

**Toronto Rent-Scope** is a React 19 + TypeScript + Vite SPA that renders a heatmap of Toronto rental prices using the City of Toronto's Open Data API.

### Source layout (Atomic Design)

```text
src/
  components/
    atoms/        # Primitive UI elements
    molecules/    # Compositions of atoms
    organisms/    # Complex UI sections (e.g., map, detail panel)
  hooks/          # Custom hooks — all data fetching lives here
  utils/          # Pure functions — rent calculations, data normalization
```

### Data flow

1. A custom hook in `src/hooks/` fetches from the Toronto Open Data API using `VITE_TORONTO_RENT_RESOURCE_ID` (env var).
2. Raw API responses are normalized via an **Adapter** before reaching components.
3. Complex logic (rent inflation, color-bracket assignment) lives in `src/utils/` as pure functions.
4. The map layer (`react-leaflet`) renders GeoJSON boundaries for 140+ neighborhoods.

### Key dependencies

| Package | Role |
| --- | --- |
| `react-leaflet` / `leaflet` | Interactive map + GeoJSON polygon rendering |
| `tailwindcss` v4 | Styling (uses `@tailwindcss/vite` plugin) |
| `lucide-react` | Icons |

### Environment variables

| Variable | Description |
| --- | --- |
| `VITE_TORONTO_RENT_RESOURCE_ID` | Toronto Open Data resource ID for Neighbourhood Profiles API |

### Component conventions

- Props interfaces are named `[ComponentName]Props`.
- Components are pure functional; side effects and fetching belong in hooks, not components.
- Map UI follows a "Border-centric" style; detail panel uses a "Smooth Bottom Sheet" UX pattern.

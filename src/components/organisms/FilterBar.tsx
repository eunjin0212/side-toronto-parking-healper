import { motion } from 'framer-motion';
import { Calendar, Home, SlidersHorizontal } from 'lucide-react';
import type { Filters, Year, UnitType } from '../../types/filters';
import { UNIT_OPTIONS } from '../../types/filters';
import { TIER_GREEN, TIER_ORANGE, TIER_RED, TIER_THRESHOLDS } from '../../utils/rentColor';
import { FilterGroup } from '../molecules/FilterGroup';
import { PriceRangeSlider } from '../molecules/PriceRangeSlider';

interface FilterBarProps {
  filters: Filters;
  /** Dataset ceiling for the active year + unit type, rounded to nearest $500. */
  maxRent: number;
  onChange: (filters: Filters) => void;
}

const GLASS = {
  background: 'rgba(255, 255, 255, 0.80)',
  backdropFilter: 'blur(24px) saturate(180%)',
  WebkitBackdropFilter: 'blur(24px) saturate(180%)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.55)',
  boxShadow: '0 2px 24px rgba(0,0,0,0.09), 0 1px 0 rgba(0,0,0,0.05)',
} as const;

export function FilterBar({ filters, maxRent, onChange }: FilterBarProps) {
  const [low, high] = filters.priceRange;

  return (
    <motion.header
      initial={{ y: -72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 28, stiffness: 280, delay: 0.15 }}
      className="fixed top-0 left-0 right-0 z-[999]"
      style={GLASS}
    >
      <div className="max-w-3xl mx-auto flex items-end gap-5 px-5 py-3 flex-wrap">

        {/* ── Year ─────────────────────────────────────────────────────── */}
        <FilterGroup icon={Calendar} label="Year">
          <div
            className="flex rounded-lg overflow-hidden"
            style={{ border: '1px solid rgba(0,0,0,0.10)' }}
          >
            {([2021, 2026] as Year[]).map(y => (
              <button
                key={y}
                onClick={() => onChange({ ...filters, year: y })}
                className="px-3 py-1.5 text-sm font-semibold transition-all duration-150"
                style={
                  filters.year === y
                    ? { background: '#111827', color: '#ffffff' }
                    : { background: 'transparent', color: '#6B7280' }
                }
              >
                {y}
              </button>
            ))}
          </div>
        </FilterGroup>

        {/* ── Unit type ─────────────────────────────────────────────────── */}
        <FilterGroup icon={Home} label="Unit Type">
          <div className="relative">
            <select
              value={filters.unitType}
              onChange={e =>
                onChange({ ...filters, unitType: e.target.value as UnitType })
              }
              className="pl-3 pr-7 py-1.5 text-sm font-semibold text-gray-800 rounded-lg
                         appearance-none cursor-pointer focus:outline-none focus:ring-2
                         focus:ring-gray-900/20 transition-shadow"
              style={{
                background: 'rgba(0,0,0,0.05)',
                border: '1px solid rgba(0,0,0,0.10)',
              }}
            >
              {UNIT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {/* Custom chevron */}
            <svg
              className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"
              width="10" height="6" viewBox="0 0 10 6" fill="none"
            >
              <path
                d="M1 1l4 4 4-4"
                stroke="currentColor" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
          </div>
        </FilterGroup>

        {/* ── Price range ───────────────────────────────────────────────── */}
        <FilterGroup
          icon={SlidersHorizontal}
          label={`Price  $${low.toLocaleString()} – $${high >= maxRent ? `${high.toLocaleString()}+` : high.toLocaleString()}`}
        >
          <div className="w-48">
            <PriceRangeSlider
              min={0}
              max={maxRent}
              value={filters.priceRange}
              onChange={r => onChange({ ...filters, priceRange: r })}
            />
          </div>
        </FilterGroup>

        {/* ── Legend pills (thresholds update with unit type) ──────────── */}
        <div className="flex items-center gap-2 ml-auto flex-wrap">
          {(() => {
            const { orange, red } = TIER_THRESHOLDS[filters.unitType];
            const fmt = (n: number) =>
              n % 1000 === 0 ? `$${n / 1000}k` : `$${(n / 1000).toFixed(1)}k`;
            return [
              { color: TIER_GREEN,  label: `< ${fmt(orange)}`              },
              { color: TIER_ORANGE, label: `${fmt(orange)}–${fmt(red)}`    },
              { color: TIER_RED,    label: `> ${fmt(red)}`                 },
            ];
          })().map(({ color, label }) => (
            <span
              key={color}
              className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-600"
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-sm"
                style={{ background: color }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>
    </motion.header>
  );
}

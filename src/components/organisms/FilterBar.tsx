import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Home, Info, SlidersHorizontal, TrendingUp } from 'lucide-react';
import type { Filters, Year, UnitType } from '../../types/filters';
import { UNIT_OPTIONS, PRICE_CAP } from '../../types/filters';
import { TIER_GREEN, TIER_ORANGE, TIER_RED, TIER_THRESHOLDS } from '../../utils/rentColor';
import { FilterGroup } from '../molecules/FilterGroup';
import { PriceRangeSlider } from '../molecules/PriceRangeSlider';

interface FilterBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const GLASS = {
  background: 'rgba(255, 255, 255, 0.85)',
  backdropFilter: 'blur(8px) saturate(180%)',
  WebkitBackdropFilter: 'blur(8px) saturate(180%)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.55)',
  boxShadow: '0 2px 24px rgba(0,0,0,0.09), 0 1px 0 rgba(0,0,0,0.05)',
} as const;

const GROWTH_MIN = -5;
const GROWTH_MAX = 10;

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const [low, high] = filters.priceRange;
  const [showInfo, setShowInfo] = useState(false);

  const growthColor =
    filters.growthRate < 0 ? '#10B981'
    : filters.growthRate < 4 ? '#F59E0B'
    : '#EF4444';

  const growthLabel =
    `${filters.growthRate > 0 ? '+' : ''}${filters.growthRate.toFixed(1)}%`;

  return (
    <motion.header
      initial={{ y: -72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 28, stiffness: 280, delay: 0.15 }}
      className="fixed top-0 left-0 right-0 z-[1100]"
      style={GLASS}
    >
      <div className="max-w-5xl mx-auto flex items-end gap-5 px-5 py-3 flex-wrap">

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

        {/* ── Price Range ───────────────────────────────────────────────── */}
        <FilterGroup
          icon={SlidersHorizontal}
          label={`Price  $${low.toLocaleString()} – $${high >= PRICE_CAP ? `${PRICE_CAP.toLocaleString()}+` : high.toLocaleString()}`}
        >
          <div className="w-48">
            <PriceRangeSlider
              min={0}
              max={PRICE_CAP}
              value={filters.priceRange}
              onChange={r => onChange({ ...filters, priceRange: r })}
            />
          </div>
        </FilterGroup>

        {/* ── Annual Growth Rate ────────────────────────────────────────── */}
        <FilterGroup
          icon={TrendingUp}
          label={`Annual Growth Rate  ${growthLabel}`}
        >
          <div className="w-36">
            <input
              type="range"
              className="growth-rate-input"
              min={GROWTH_MIN}
              max={GROWTH_MAX}
              step={0.1}
              value={filters.growthRate}
              onChange={e =>
                onChange({ ...filters, growthRate: parseFloat(e.target.value) })
              }
              style={{ accentColor: growthColor }}
            />
            <div className="flex justify-between text-[9px] font-semibold text-gray-400 mt-0.5 px-0.5">
              <span>−5%</span>
              <span>+10%</span>
            </div>
          </div>
        </FilterGroup>

        {/* ── Right-side: legend + info ─────────────────────────────────── */}
        <div className="flex items-center gap-3 ml-auto flex-wrap">

          {/* Legend pills */}
          {(() => {
            const { orange, red } = TIER_THRESHOLDS[filters.unitType];
            const fmt = (n: number) =>
              n % 1000 === 0 ? `$${n / 1000}k` : `$${(n / 1000).toFixed(1)}k`;
            return [
              { color: TIER_GREEN,  label: `< ${fmt(orange)}`           },
              { color: TIER_ORANGE, label: `${fmt(orange)}–${fmt(red)}` },
              { color: TIER_RED,    label: `> ${fmt(red)}`              },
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

          {/* Info button + disclaimer popup */}
          <div className="relative">
            <button
              onClick={() => setShowInfo(v => !v)}
              className="flex items-center justify-center w-7 h-7 rounded-full transition-colors"
              style={{
                background: showInfo ? 'rgba(0,0,0,0.10)' : 'rgba(0,0,0,0.05)',
                border: '1px solid rgba(0,0,0,0.08)',
              }}
              aria-label="Data disclaimer"
            >
              <Info size={14} className="text-gray-500" />
            </button>

            <AnimatePresence>
              {showInfo && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.93, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.93, y: 6 }}
                  transition={{ type: 'spring', damping: 30, stiffness: 380 }}
                  className="absolute right-0 top-9 w-72 rounded-xl p-4 z-50"
                  style={{
                    background: 'rgba(15, 15, 20, 0.94)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.32)',
                  }}
                >
                  <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-2">
                    Disclaimer
                  </p>
                  <p className="text-[12px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.82)' }}>
                    Data based on the{' '}
                    <span className="font-semibold text-white">2021 Toronto Census</span>.
                    {' '}2026 figures are{' '}
                    <span className="font-semibold text-white">simulated projections</span>
                    {' '}using the Annual Growth Rate slider. Actual market prices may vary
                    significantly based on location, amenities, and market conditions.
                  </p>
                  <p className="text-[11px] mt-2" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    Source: City of Toronto Open Data
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

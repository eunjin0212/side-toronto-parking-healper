import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Check, Home, Layers, Link2, MapPin, TrendingUp, Users, X } from 'lucide-react';
import type { UnitType, Filters } from '../../types/filters';
import { UNIT_MULTIPLIERS } from '../../types/filters';
import type { RentData } from '../../types/rent';
import { rentTierColor, rentTierLabel } from '../../utils/rentColor';
import { calculate2026Rent } from '../../utils/inflation';

interface RentBottomSheetProps {
  neighbourhood: RentData | null;
  filters: Filters;
  onClose: () => void;
}

const SPRING = { type: 'spring', damping: 32, stiffness: 320, mass: 0.9 } as const;

const UNIT_DEFS: { type: UnitType; icon: typeof Home; label: string }[] = [
  { type: 'studio', icon: Building2, label: 'Studio'      },
  { type: '1br',    icon: Home,      label: '1 Bedroom'   },
  { type: '2br',    icon: Users,     label: '2 Bedrooms'  },
  { type: '3br',    icon: Layers,    label: '3+ Bedrooms' },
];

const UNIT_LABEL: Record<UnitType, string> = {
  studio: 'Studio', '1br': '1 Bedroom', '2br': '2 Bedrooms', '3br': '3+ Bedrooms',
};

function rent2021(avgRent2021: number, unitType: UnitType): number {
  return Math.round(avgRent2021 * UNIT_MULTIPLIERS[unitType]);
}

function rent2026(avgRent2021: number, unitType: UnitType): number {
  return Math.round(calculate2026Rent(avgRent2021) * UNIT_MULTIPLIERS[unitType]);
}

export function RentBottomSheet({ neighbourhood, filters, onClose }: RentBottomSheetProps) {
  return (
    <AnimatePresence>
      {neighbourhood && (
        <motion.div
          key="rent-sheet"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%', transition: { ...SPRING, damping: 40 } }}
          transition={SPRING}
          drag="y"
          dragConstraints={{ top: 0 }}
          dragElastic={{ top: 0.05, bottom: 0.4 }}
          onDragEnd={(_, { offset, velocity }) => {
            if (offset.y > 80 || velocity.y > 500) onClose();
          }}
          className="fixed bottom-0 left-0 right-0 z-[1000] cursor-grab active:cursor-grabbing"
          style={{
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(28px) saturate(180%)',
            WebkitBackdropFilter: 'blur(28px) saturate(180%)',
            borderRadius: '20px 20px 0 0',
            borderTop: '1px solid rgba(255, 255, 255, 0.65)',
            boxShadow: '0 -8px 48px rgba(0,0,0,0.14), 0 -1px 0 rgba(0,0,0,0.06)',
            maxHeight: '42vh',
            overflowY: 'auto',
          }}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 select-none sticky top-0">
            <div className="w-9 h-1 rounded-full" style={{ background: 'rgba(0,0,0,0.16)' }} />
          </div>

          <SheetContent
            neighbourhood={neighbourhood}
            filters={filters}
            onClose={onClose}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Inner content ─────────────────────────────────────────────────────────────

interface SheetContentProps {
  neighbourhood: RentData;
  filters: Filters;
  onClose: () => void;
}

function SheetContent({ neighbourhood, filters, onClose }: SheetContentProps) {
  const [copied, setCopied] = useState(false);
  const { year, unitType } = filters;

  const heroR2021  = rent2021(neighbourhood.avgRent2021, unitType);
  const heroR2026  = rent2026(neighbourhood.avgRent2021, unitType);
  const heroRent   = year === 2021 ? heroR2021 : heroR2026;
  const heroDiff   = heroR2026 - heroR2021;
  const heroDiffPct = Math.round((heroDiff / heroR2021) * 100);
  const heroColor  = rentTierColor(heroRent, unitType);
  const heroLabel  = rentTierLabel(heroRent, unitType);

  const yearLabel = year === 2021 ? '2021 Actual' : '2026 Projected';

  function handleShare() {
    const p = new URLSearchParams();
    p.set('year', String(filters.year));
    p.set('unitType', filters.unitType);
    p.set('priceMin', String(filters.priceRange[0]));
    p.set('priceMax', String(filters.priceRange[1]));
    p.set('hood', neighbourhood.neighbourhood);
    const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="px-4 pt-2 pb-6 select-none">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <MapPin size={13} className="text-gray-400 shrink-0 mt-px" />
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-gray-900 leading-tight truncate">
              {neighbourhood.neighbourhood}
            </h2>
            <p className="text-[10px] font-semibold tracking-widest text-gray-400 mt-0.5 uppercase">
              Toronto, ON · {UNIT_LABEL[unitType]} · {yearLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-3">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
            style={{
              background: copied ? 'rgba(16,185,129,0.12)' : 'rgba(0,0,0,0.06)',
              border: `1px solid ${copied ? 'rgba(16,185,129,0.30)' : 'rgba(0,0,0,0.08)'}`,
              color: copied ? '#059669' : '#6B7280',
            }}
            aria-label="Copy share link"
          >
            {copied ? <Check size={12} /> : <Link2 size={12} />}
            {copied ? 'Copied!' : 'Share'}
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full transition-colors"
            style={{ background: 'rgba(0,0,0,0.07)' }}
            aria-label="Close"
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.13)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.07)')}
          >
            <X size={14} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* ── Hero price card ─────────────────────────────────────────────── */}
      <div
        className="rounded-xl px-4 py-3 mb-2.5 relative overflow-hidden"
        style={{ background: `${heroColor}12`, border: `1px solid ${heroColor}28` }}
      >
        <span
          className="absolute top-2.5 right-3 text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full uppercase"
          style={{ background: `${heroColor}25`, color: heroColor }}
        >
          {heroLabel} Market
        </span>

        <p className="text-[10px] font-semibold tracking-widest mb-1 uppercase"
           style={{ color: `${heroColor}99` }}>
          {UNIT_LABEL[unitType]} · {yearLabel}
        </p>

        <p className="text-[32px] font-bold leading-none mb-1.5" style={{ color: heroColor }}>
          ${heroRent.toLocaleString()}
          <span className="text-sm font-medium ml-1" style={{ color: `${heroColor}80` }}>/mo</span>
        </p>

        <div className="flex items-center gap-1.5">
          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
            style={{ background: `${heroColor}20`, color: heroColor }}
          >
            <TrendingUp size={10} />
            +${heroDiff.toLocaleString()} · +{heroDiffPct}%
          </div>
          <span className="text-[11px] text-gray-400">2021 → 2026</span>
        </div>
      </div>

      {/* ── Unit type comparison grid ────────────────────────────────────── */}
      <p className="text-[9px] font-bold tracking-widest text-gray-400 uppercase mb-1.5 px-1">
        All Unit Types · {year}
      </p>

      <div className="flex flex-col gap-0.5">
        {UNIT_DEFS.map(({ type, icon: Icon, label }) => {
          const r21    = rent2021(neighbourhood.avgRent2021, type);
          const r26    = rent2026(neighbourhood.avgRent2021, type);
          const display = year === 2021 ? r21 : r26;
          const diff    = r26 - r21;
          const diffPct = Math.round((diff / r21) * 100);
          const color   = rentTierColor(display, type);
          const active  = type === unitType;

          return (
            <div
              key={type}
              className="flex items-center gap-3 px-3 py-2 rounded-xl transition-colors"
              style={{
                background: active ? `${color}12` : 'transparent',
                border: active ? `1px solid ${color}25` : '1px solid transparent',
              }}
            >
              <div
                className="flex items-center justify-center w-7 h-7 rounded-lg shrink-0"
                style={{ background: active ? `${color}20` : 'rgba(0,0,0,0.05)' }}
              >
                <Icon size={13} style={{ color: active ? color : '#9CA3AF' }} />
              </div>

              <div className="flex-1 min-w-0">
                <p
                  className="text-sm leading-tight"
                  style={{ fontWeight: active ? 700 : 500, color: active ? '#111827' : '#6B7280' }}
                >
                  {label}
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-sm font-bold leading-tight" style={{ color: active ? color : '#374151' }}>
                  ${display.toLocaleString()}
                </p>
                <p className="text-[10px] font-medium mt-0.5" style={{ color: '#9CA3AF' }}>
                  +${diff.toLocaleString()} · +{diffPct}%
                </p>
              </div>

              {active && (
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Home, Layers, MapPin, TrendingUp, Users, X } from 'lucide-react';
import type { UnitType, Filters } from '../../types/filters';
import { UNIT_MULTIPLIERS } from '../../types/filters';
import type { RentData } from '../../types/rent';
import { rentTierColor, rentTierLabel } from '../../utils/rentColor';

interface RentBottomSheetProps {
  neighbourhood: RentData | null;
  filters: Filters;
  onClose: () => void;
}

const SPRING = { type: 'spring', damping: 32, stiffness: 320, mass: 0.9 } as const;

const UNIT_DEFS: { type: UnitType; icon: typeof Home; label: string; shortLabel: string }[] = [
  { type: 'studio', icon: Building2, label: 'Studio',      shortLabel: 'Studio'  },
  { type: '1br',    icon: Home,      label: '1 Bedroom',   shortLabel: '1BR'     },
  { type: '2br',    icon: Users,     label: '2 Bedrooms',  shortLabel: '2BR'     },
  { type: '3br',    icon: Layers,    label: '3+ Bedrooms', shortLabel: '3BR+'    },
];

function effectiveRent(base: number, unitType: UnitType): number {
  return Math.round(base * UNIT_MULTIPLIERS[unitType]);
}

const UNIT_LABEL: Record<UnitType, string> = {
  studio: 'Studio', '1br': '1 Bedroom', '2br': '2 Bedrooms', '3br': '3+ Bedrooms',
};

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
            background: 'rgba(255, 255, 255, 0.80)',
            backdropFilter: 'blur(28px) saturate(180%)',
            WebkitBackdropFilter: 'blur(28px) saturate(180%)',
            borderRadius: '24px 24px 0 0',
            borderTop: '1px solid rgba(255, 255, 255, 0.65)',
            boxShadow: '0 -8px 48px rgba(0,0,0,0.14), 0 -1px 0 rgba(0,0,0,0.06)',
            maxHeight: '62vh',
            overflowY: 'auto',
          }}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-0 select-none sticky top-0">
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

// ── Inner content (separate component so AnimatePresence key stays stable) ──

interface SheetContentProps {
  neighbourhood: RentData;
  filters: Filters;
  onClose: () => void;
}

function SheetContent({ neighbourhood, filters, onClose }: SheetContentProps) {
  const { year, unitType } = filters;

  // Hero: selected unit type for selected year
  const heroRent2021 = effectiveRent(neighbourhood.avgRent2021, unitType);
  const heroRent2026 = effectiveRent(neighbourhood.estimatedRent2026, unitType);
  const heroRent     = year === 2021 ? heroRent2021 : heroRent2026;
  const heroDiff     = heroRent2026 - heroRent2021;
  const heroDiffPct  = Math.round((heroDiff / heroRent2021) * 100);
  const heroColor    = rentTierColor(heroRent, unitType);
  const heroLabel    = rentTierLabel(heroRent, unitType);

  const yearLabel = year === 2021 ? '2021 ACTUAL' : '2026 ESTIMATE';

  return (
    <div className="px-5 pt-3 pb-8 select-none">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <MapPin size={14} className="text-gray-400 shrink-0 mt-px" />
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-gray-900 leading-tight truncate">
              {neighbourhood.neighbourhood}
            </h2>
            <p className="text-[10px] font-semibold tracking-widest text-gray-400 mt-0.5 uppercase">
              Toronto, ON · {UNIT_LABEL[unitType]} · {yearLabel}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="shrink-0 ml-3 p-1.5 rounded-full transition-colors"
          style={{ background: 'rgba(0,0,0,0.07)' }}
          aria-label="Close"
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.13)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.07)')}
        >
          <X size={15} className="text-gray-600" />
        </button>
      </div>

      {/* ── Hero price card ─────────────────────────────────────────────── */}
      <div
        className="rounded-2xl px-4 py-4 mb-3 relative overflow-hidden"
        style={{ background: `${heroColor}12`, border: `1px solid ${heroColor}28` }}
      >
        {/* Tier badge */}
        <span
          className="absolute top-3 right-3 text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full"
          style={{ background: `${heroColor}25`, color: heroColor }}
        >
          {heroLabel}
        </span>

        <p className="text-[10px] font-semibold tracking-widest mb-1 uppercase"
           style={{ color: `${heroColor}99` }}>
          {UNIT_LABEL[unitType]} · {yearLabel}
        </p>

        <p className="text-4xl font-bold leading-none mb-2" style={{ color: heroColor }}>
          ${heroRent.toLocaleString()}
          <span className="text-base font-medium ml-1" style={{ color: `${heroColor}80` }}>/mo</span>
        </p>

        {/* Delta badge */}
        <div className="flex items-center gap-1.5 mt-1">
          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
            style={{ background: `${heroColor}20`, color: heroColor }}
          >
            <TrendingUp size={11} />
            +${heroDiff.toLocaleString()} · +{heroDiffPct}%
          </div>
          <span className="text-[11px] text-gray-400">2021 → 2026</span>
        </div>
      </div>

      {/* ── Unit type comparison grid ────────────────────────────────────── */}
      <p className="text-[9px] font-bold tracking-widest text-gray-400 uppercase mb-2 px-1">
        All Unit Types · {year}
      </p>

      <div className="flex flex-col gap-1">
        {UNIT_DEFS.map(({ type, icon: Icon, label }) => {
          const r2021   = effectiveRent(neighbourhood.avgRent2021, type);
          const r2026   = effectiveRent(neighbourhood.estimatedRent2026, type);
          const display = year === 2021 ? r2021 : r2026;
          const diff    = r2026 - r2021;
          const diffPct = Math.round((diff / r2021) * 100);
          const color   = rentTierColor(display, type);
          const active  = type === unitType;

          return (
            <div
              key={type}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors"
              style={{
                background: active ? `${color}12` : 'transparent',
                border: active ? `1px solid ${color}25` : '1px solid transparent',
              }}
            >
              {/* Icon */}
              <div
                className="flex items-center justify-center w-8 h-8 rounded-xl shrink-0"
                style={{ background: active ? `${color}20` : 'rgba(0,0,0,0.05)' }}
              >
                <Icon size={15} style={{ color: active ? color : '#9CA3AF' }} />
              </div>

              {/* Label */}
              <div className="flex-1 min-w-0">
                <p
                  className="text-sm leading-tight"
                  style={{
                    fontWeight: active ? 700 : 500,
                    color: active ? '#111827' : '#6B7280',
                  }}
                >
                  {label}
                </p>
              </div>

              {/* Price + diff */}
              <div className="text-right shrink-0">
                <p
                  className="text-sm font-bold leading-tight"
                  style={{ color: active ? color : '#374151' }}
                >
                  ${display.toLocaleString()}
                </p>
                <p className="text-[10px] font-medium mt-0.5" style={{ color: '#9CA3AF' }}>
                  +${diff.toLocaleString()} · +{diffPct}%
                </p>
              </div>

              {/* Active dot */}
              {active && (
                <div
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: color }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

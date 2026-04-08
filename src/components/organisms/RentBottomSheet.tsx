import { AnimatePresence, motion } from 'framer-motion';
import { TrendingUp, X, MapPin } from 'lucide-react';
import type { RentData } from '../../types/rent';
import { rentTierColor, rentTierLabel } from '../../utils/rentColor';

interface RentBottomSheetProps {
  neighbourhood: RentData | null;
  onClose: () => void;
}

const SPRING = { type: 'spring', damping: 32, stiffness: 320, mass: 0.9 } as const;

export function RentBottomSheet({ neighbourhood, onClose }: RentBottomSheetProps) {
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
            background: 'rgba(255, 255, 255, 0.78)',
            backdropFilter: 'blur(28px) saturate(180%)',
            WebkitBackdropFilter: 'blur(28px) saturate(180%)',
            borderRadius: '24px 24px 0 0',
            borderTop: '1px solid rgba(255, 255, 255, 0.65)',
            boxShadow: '0 -8px 48px rgba(0,0,0,0.14), 0 -1px 0 rgba(0,0,0,0.06)',
          }}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1 select-none">
            <div
              className="w-9 h-1 rounded-full"
              style={{ background: 'rgba(0,0,0,0.18)' }}
            />
          </div>

          <div className="px-5 pt-2 pb-8 select-none">
            {/* Header row */}
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <MapPin size={15} className="text-gray-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h2 className="text-[17px] font-bold text-gray-900 leading-tight truncate">
                    {neighbourhood.neighbourhood}
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5 font-medium tracking-wide">
                    TORONTO, ON · RENTAL FORECAST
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

            {/* Comparison badges */}
            <div className="flex items-stretch gap-3 mb-4">
              {/* 2021 */}
              <div
                className="flex-1 rounded-2xl px-4 py-3"
                style={{ background: 'rgba(0,0,0,0.05)' }}
              >
                <p className="text-[10px] font-semibold tracking-widest text-gray-400 mb-1.5">
                  2021 CENSUS
                </p>
                <p className="text-2xl font-bold text-gray-800 leading-none">
                  ${neighbourhood.avgRent2021.toLocaleString()}
                </p>
                <p className="text-[11px] text-gray-400 mt-1">per month</p>
              </div>

              {/* Arrow divider */}
              <div className="flex items-center self-center text-gray-300 font-light text-xl">
                →
              </div>

              {/* 2026 */}
              {(() => {
                const color = rentTierColor(neighbourhood.estimatedRent2026);
                const label = rentTierLabel(neighbourhood.estimatedRent2026);
                return (
                  <div
                    className="flex-1 rounded-2xl px-4 py-3 relative overflow-hidden"
                    style={{ background: `${color}18` }}
                  >
                    {/* Tier badge */}
                    <span
                      className="absolute top-2.5 right-2.5 text-[9px] font-bold tracking-widest px-1.5 py-0.5 rounded-full"
                      style={{ background: `${color}28`, color }}
                    >
                      {label}
                    </span>
                    <p
                      className="text-[10px] font-semibold tracking-widest mb-1.5"
                      style={{ color: `${color}99` }}
                    >
                      2026 EST.
                    </p>
                    <p
                      className="text-2xl font-bold leading-none"
                      style={{ color }}
                    >
                      ${neighbourhood.estimatedRent2026.toLocaleString()}
                    </p>
                    <p className="text-[11px] mt-1" style={{ color: `${color}80` }}>
                      per month
                    </p>
                  </div>
                );
              })()}
            </div>

            {/* Increase summary row */}
            {(() => {
              const increase = neighbourhood.estimatedRent2026 - neighbourhood.avgRent2021;
              const pct = Math.round((increase / neighbourhood.avgRent2021) * 100);
              const color = rentTierColor(neighbourhood.estimatedRent2026);
              return (
                <div
                  className="flex items-center gap-3 rounded-2xl px-4 py-3"
                  style={{ background: `${color}10`, border: `1px solid ${color}22` }}
                >
                  <div
                    className="flex items-center justify-center w-8 h-8 rounded-xl shrink-0"
                    style={{ background: `${color}20` }}
                  >
                    <TrendingUp size={16} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-gray-400 tracking-wide">
                      TOTAL INCREASE OVER 5 YEARS
                    </p>
                    <p className="text-sm font-bold text-gray-800 mt-0.5">
                      +${increase.toLocaleString()}/mo
                      <span className="ml-2 font-medium" style={{ color }}>
                        +{pct}%
                      </span>
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

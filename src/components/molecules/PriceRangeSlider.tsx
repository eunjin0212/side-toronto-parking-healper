interface PriceRangeSliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

const MIN_GAP = 100;

export function PriceRangeSlider({
  min,
  max,
  value: [low, high],
  onChange,
}: PriceRangeSliderProps) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  return (
    <div className="relative flex items-center w-full" style={{ height: 24 }}>
      {/* Track background */}
      <div className="absolute inset-x-0 h-0.75 rounded-full bg-gray-200" />

      {/* Active fill */}
      <div
        className="absolute h-0.75 rounded-full bg-gray-800"
        style={{ left: `${pct(low)}%`, right: `${100 - pct(high)}%` }}
      />

      {/* Min thumb */}
      <input
        type="range"
        min={min}
        max={max}
        step={50}
        value={low}
        onChange={e => {
          const v = Math.min(Number(e.target.value), high - MIN_GAP);
          onChange([Math.max(v, min), high]);
        }}
        className="price-range-input absolute inset-x-0"
        style={{ zIndex: low > max - MIN_GAP * 2 ? 5 : 3 }}
        aria-label="Minimum price"
      />

      {/* Max thumb */}
      <input
        type="range"
        min={min}
        max={max}
        step={50}
        value={high}
        onChange={e => {
          const v = Math.max(Number(e.target.value), low + MIN_GAP);
          onChange([low, Math.min(v, max)]);
        }}
        className="price-range-input absolute inset-x-0"
        style={{ zIndex: 4 }}
        aria-label="Maximum price"
      />
    </div>
  );
}

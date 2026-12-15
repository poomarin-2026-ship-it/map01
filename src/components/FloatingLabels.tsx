import React from 'react';
import { MAP_LOCATIONS, ZONE_META } from '../data/mapLocations';

interface FloatingLabelsProps {
  selectedId: string | null;
  labelsVisible: boolean;
  isNight: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  onSelectLocation: (id: string) => void;
  onHoverLocation: (id: string | null) => void;
}

export const FloatingLabels: React.FC<FloatingLabelsProps> = ({
  selectedId,
  labelsVisible,
  isNight,
  labelRefs,
  onSelectLocation,
  onHoverLocation,
}) => {
  if (!labelsVisible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-label="ป้ายชื่อสถานที่บนแผนที่ 3 มิติ"
    >
      {MAP_LOCATIONS.map((loc) => {
        const isSelected = loc.id === selectedId;
        const zoneDot = ZONE_META[loc.zone].dotColor;

        return (
          <button
            key={loc.id}
            ref={(el) => {
              labelRefs.current[loc.id] = el;
            }}
            type="button"
            onClick={() => onSelectLocation(loc.id)}
            onMouseEnter={() => onHoverLocation(loc.id)}
            onMouseLeave={() => onHoverLocation(null)}
            style={{
              transform: 'translate3d(-999px, -999px, 0)',
              opacity: 0,
              pointerEvents: 'none',
            }}
            aria-label={`ไปยัง ${loc.name} (${loc.zoneLabel})`}
            className={`absolute top-0 left-0 flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium shadow-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              isSelected
                ? 'z-30 border-amber-500 bg-amber-500 text-white shadow-lg'
                : isNight
                  ? 'z-20 border-slate-700 bg-slate-900/92 text-slate-100 hover:border-amber-400 hover:bg-slate-800'
                  : 'z-20 border-stone-200 bg-white/95 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50'
            }`}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: isSelected ? '#ffffff' : zoneDot,
              }}
              aria-hidden="true"
            />
            <span>{loc.name}</span>
          </button>
        );
      })}
    </div>
  );
};

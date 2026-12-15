import React from 'react';
import { ChevronLeft, ChevronRight, Compass, HardDrive, X } from 'lucide-react';
import { ZONE_META, type MapLocation } from '../data/mapLocations';

interface LocationDetailCardProps {
  location: MapLocation;
  isNight: boolean;
  onPrev: () => void;
  onNext: () => void;
  onResetOverview: () => void;
  onOpenDrive: () => void;
}

export const LocationDetailCard: React.FC<LocationDetailCardProps> = ({
  location,
  isNight,
  onPrev,
  onNext,
  onResetOverview,
  onOpenDrive,
}) => {
  const zoneInfo = ZONE_META[location.zone];

  return (
    <article
      aria-label={`ข้อมูลสถานที่ ${location.name}`}
      className={`fixed bottom-4 left-1/2 z-30 w-[min(480px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl border p-4 shadow-xl transition-colors ${
        isNight
          ? 'border-slate-700 bg-slate-900/95 text-slate-100'
          : 'border-stone-200 bg-white/96 text-slate-800'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div
            className={`flex items-center gap-2 text-xs ${
              isNight ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: zoneInfo.dotColor }}
              aria-hidden="true"
            />
            <span>{location.zoneLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{location.subtitle}</span>
          </div>
          <h3 className="font-display mt-1 text-base font-bold leading-snug">
            {location.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onResetOverview}
          aria-label="ปิดรายละเอียดและกลับสู่มุมมองภาพรวม"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isNight
              ? 'text-slate-300 hover:bg-slate-800'
              : 'text-slate-500 hover:bg-stone-100'
          }`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p
        className={`mt-2 text-xs leading-relaxed ${
          isNight ? 'text-slate-300' : 'text-slate-600'
        }`}
      >
        {location.description}
      </p>

      <div
        className={`mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium ${
          isNight ? 'text-emerald-300' : 'text-emerald-700'
        }`}
      >
        {location.highlights.map((item, idx) => (
          <React.Fragment key={item}>
            {idx > 0 && (
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
            )}
            <span>{item}</span>
          </React.Fragment>
        ))}
      </div>

      <div
        className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 ${
          isNight ? 'border-slate-800' : 'border-stone-200/80'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            aria-label="สถานที่ก่อนหน้า"
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isNight
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
            }`}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ก่อนหน้า</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="สถานที่ถัดไป"
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isNight
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
            }`}
          >
            <span>ถัดไป</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDrive}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isNight
                ? 'border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700'
                : 'border-stone-200 bg-stone-50 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
            <span>บันทึก Drive</span>
          </button>

          <button
            type="button"
            onClick={onResetOverview}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ภาพรวม</span>
          </button>
        </div>
      </div>
    </article>
  );
};

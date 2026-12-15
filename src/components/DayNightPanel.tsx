import React from 'react';
import { Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { computeDayNightEnvironment, formatTimeHour } from '../utils/mapLogic';

interface DayNightPanelProps {
  timeHour: number;
  onChangeTime: (hour: number) => void;
}

const TIME_PRESETS = [
  { label: 'เช้า', hour: 7, Icon: Sunrise },
  { label: 'กลางวัน', hour: 12, Icon: Sun },
  { label: 'เย็น', hour: 17.5, Icon: Sunset },
  { label: 'กลางคืน', hour: 21.5, Icon: Moon },
] as const;

export const DayNightPanel: React.FC<DayNightPanelProps> = ({
  timeHour,
  onChangeTime,
}) => {
  const env = computeDayNightEnvironment(timeHour);
  const formattedTime = formatTimeHour(timeHour);

  return (
    <section
      aria-label="แถบปรับเวลา กลางวันและกลางคืน"
      className={`fixed top-3 right-3 z-30 w-[176px] sm:w-[212px] max-w-[calc(100vw-24px)] rounded-2xl border p-2.5 sm:p-3.5 shadow-lg transition-colors ${
        env.isNight
          ? 'border-slate-700 bg-slate-900/95 text-slate-100'
          : 'border-stone-200 bg-white/95 text-slate-800'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {env.isNight ? (
            <Moon className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
          )}
          <span className="font-display text-xs font-semibold">
            {env.periodLabel}
          </span>
        </div>
        <span
          className={`text-xs font-semibold tabular-nums ${
            env.isNight ? 'text-amber-300' : 'text-slate-600'
          }`}
          data-testid="time-readout"
        >
          {formattedTime} น.
        </span>
      </div>

      <div className="mt-2.5">
        <label htmlFor="day-night-slider" className="sr-only">
          ปรับเวลา กลางวัน และ กลางคืน
        </label>
        <input
          id="day-night-slider"
          type="range"
          min={0}
          max={24}
          step={0.25}
          value={timeHour}
          onChange={(e) => onChangeTime(parseFloat(e.target.value))}
          className="h-2 w-full cursor-pointer accent-amber-500"
        />
        <div
          className={`mt-1 flex justify-between text-[10px] tabular-nums ${
            env.isNight ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <span>00:00</span>
          <span>12:00</span>
          <span>24:00</span>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {TIME_PRESETS.map(({ label, hour, Icon }) => {
          const isActive = Math.abs(timeHour - hour) < 0.8;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onChangeTime(hour)}
              className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isActive
                  ? env.isNight
                    ? 'border-amber-500 bg-amber-500 text-slate-950'
                    : 'border-emerald-600 bg-emerald-600 text-white'
                  : env.isNight
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {env.streetLampIntensity > 0.1 && (
        <p
          className={`mt-2.5 border-t pt-2 text-[11px] leading-snug ${
            env.isNight
              ? 'border-slate-800 text-amber-300'
              : 'border-stone-200 text-amber-700'
          }`}
        >
          เปิดไฟส่องสว่างในอาคารและไฟถนนแล้ว
        </p>
      )}
    </section>
  );
};

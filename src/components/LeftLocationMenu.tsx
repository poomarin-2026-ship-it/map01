import React, { useMemo, useState } from 'react';
import { ChevronLeft, Compass, MapPin, Menu, Search, X } from 'lucide-react';
import {
  MAP_LOCATIONS,
  ZONE_META,
  type MapLocation,
  type MapZoneId,
} from '../data/mapLocations';
import { filterLocations } from '../utils/mapLogic';

interface LeftLocationMenuProps {
  isOpen: boolean;
  isNight: boolean;
  selectedId: string | null;
  onToggleOpen: () => void;
  onSelectLocation: (loc: MapLocation) => void;
  onResetOverview: () => void;
}

const ZONE_TABS: Array<{ id: MapZoneId | 'all'; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'front', label: 'ด้านหน้า' },
  { id: 'center', label: 'กลาง' },
  { id: 'left', label: 'ซ้าย' },
  { id: 'right', label: 'ขวา' },
];

export const LeftLocationMenu: React.FC<LeftLocationMenuProps> = ({
  isOpen,
  isNight,
  selectedId,
  onToggleOpen,
  onSelectLocation,
  onResetOverview,
}) => {
  const [activeZone, setActiveZone] = useState<MapZoneId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(
    () => filterLocations(MAP_LOCATIONS, activeZone, searchQuery),
    [activeZone, searchQuery],
  );

  if (!isOpen) {
    return (
      <div className="fixed top-3 left-3 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="เปิดเมนูรายการอาคาร"
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium shadow-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isNight
              ? 'border-slate-700 bg-slate-900/95 text-slate-100 hover:bg-slate-800'
              : 'border-stone-200 bg-white/95 text-slate-800 hover:bg-stone-50'
          }`}
        >
          <Menu className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span>สถานที่ ({MAP_LOCATIONS.length})</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="เมนูเลือกดูแต่ละอาคาร"
      className={`fixed top-3 bottom-3 left-3 z-30 flex w-[252px] max-w-[calc(100vw-24px)] flex-col rounded-2xl border shadow-xl transition-colors ${
        isNight
          ? 'border-slate-700 bg-slate-900/95 text-slate-100'
          : 'border-stone-200 bg-white/96 text-slate-800'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${
          isNight ? 'border-slate-800' : 'border-stone-200/80'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold truncate">
            จุดเรียนรู้ชีววิถี
          </h2>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="ซ่อนเมนูรายการอาคาร"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isNight
              ? 'text-slate-300 hover:bg-slate-800'
              : 'text-slate-600 hover:bg-stone-100'
          }`}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Overview quick button */}
      <div className="px-3 pt-2.5">
        <button
          type="button"
          onClick={onResetOverview}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            selectedId === null
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : isNight
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
          }`}
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ภาพรวมแผนที่ทั้งหมด</span>
        </button>
      </div>

      {/* Search input */}
      <div className="px-3 pt-2.5">
        <label htmlFor="map-search-input" className="sr-only">
          ค้นหาสถานที่หรืออาคาร
        </label>
        <div className="relative">
          <Search
            className={`pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 ${
              isNight ? 'text-slate-400' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <input
            id="map-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาอาคารหรือฐานเรียนรู้..."
            className={`w-full rounded-lg border py-1.5 pr-7 pl-8 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              isNight
                ? 'border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-400'
                : 'border-stone-200 bg-stone-50 text-slate-800 placeholder:text-slate-400'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="ล้างคำค้นหา"
              className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Zone Filter Tabs */}
      <div className="px-3 pt-2.5">
        <div
          className={`grid grid-cols-5 gap-1 rounded-lg p-1 ${
            isNight ? 'bg-slate-800' : 'bg-stone-100'
          }`}
          role="tablist"
          aria-label="กรองตามโซน"
        >
          {ZONE_TABS.map((tab) => {
            const active = activeZone === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveZone(tab.id)}
                className={`rounded-md px-1 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? isNight
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-900 shadow-sm'
                    : isNight
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Location List */}
      <nav
        className="map-scroll mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-3"
        aria-label="รายชื่อสถานที่"
      >
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            ไม่พบสถานที่ที่ค้นหา
          </p>
        ) : (
          filtered.map((loc) => {
            const active = loc.id === selectedId;
            const zoneInfo = ZONE_META[loc.zone];
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation(loc)}
                className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : isNight
                      ? 'hover:bg-slate-800 text-slate-200'
                      : 'hover:bg-stone-100 text-slate-800'
                }`}
              >
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: active ? '#ffffff' : zoneInfo.dotColor,
                  }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold">
                    {loc.name}
                  </span>
                  <span
                    className={`block truncate text-[11px] ${
                      active
                        ? 'text-emerald-100'
                        : isNight
                          ? 'text-slate-400'
                          : 'text-slate-500'
                    }`}
                  >
                    {loc.zoneLabel} · {loc.subtitle}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </nav>
    </aside>
  );
};

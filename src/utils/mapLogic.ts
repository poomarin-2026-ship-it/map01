import type { MapLocation, MapZoneId } from '../data/mapLocations';

export interface DayNightEnvironment {
  timeHour: number;
  periodLabel: string;
  isNight: boolean;
  nightFactor: number;
  skyHex: string;
  fogHex: string;
  sunIntensity: number;
  sunColorHex: string;
  sunPosition: [number, number, number];
  hemiIntensity: number;
  hemiSkyHex: string;
  hemiGroundHex: string;
  environmentIntensity: number;
  windowEmissiveIntensity: number;
  streetLampIntensity: number;
  starsOpacity: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function lerpHexColor(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(lerp(r1, r2, t), lerp(g1, g2, t), lerp(b1, b2, t));
}

export function formatTimeHour(timeHour: number): string {
  const normalized = ((timeHour % 24) + 24) % 24;
  const hours = Math.floor(normalized);
  const minutes = Math.round((normalized - hours) * 60) % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

interface TimeKeyframe {
  hour: number;
  skyHex: string;
  fogHex: string;
  sunIntensity: number;
  sunColorHex: string;
  hemiIntensity: number;
  hemiSkyHex: string;
  hemiGroundHex: string;
  environmentIntensity: number;
  nightFactor: number;
}

const TIME_KEYFRAMES: TimeKeyframe[] = [
  {
    hour: 0,
    skyHex: '#070d20',
    fogHex: '#0b142c',
    sunIntensity: 0.22,
    sunColorHex: '#7da2e8',
    hemiIntensity: 0.18,
    hemiSkyHex: '#1e3a8a',
    hemiGroundHex: '#0b1220',
    environmentIntensity: 0.08,
    nightFactor: 1,
  },
  {
    hour: 5,
    skyHex: '#162040',
    fogHex: '#202d54',
    sunIntensity: 0.28,
    sunColorHex: '#93c5fd',
    hemiIntensity: 0.24,
    hemiSkyHex: '#312e81',
    hemiGroundHex: '#131c31',
    environmentIntensity: 0.14,
    nightFactor: 0.85,
  },
  {
    hour: 6.8,
    skyHex: '#fcd3a1',
    fogHex: '#fde2be',
    sunIntensity: 1.25,
    sunColorHex: '#ffb074',
    hemiIntensity: 0.72,
    hemiSkyHex: '#fde68a',
    hemiGroundHex: '#6b705c',
    environmentIntensity: 0.7,
    nightFactor: 0.15,
  },
  {
    hour: 9.5,
    skyHex: '#9be2ff',
    fogHex: '#bcecff',
    sunIntensity: 1.75,
    sunColorHex: '#fff4d6',
    hemiIntensity: 0.85,
    hemiSkyHex: '#bfefff',
    hemiGroundHex: '#6a8d4d',
    environmentIntensity: 0.85,
    nightFactor: 0,
  },
  {
    hour: 13,
    skyHex: '#8ad8ff',
    fogHex: '#b3e7ff',
    sunIntensity: 1.85,
    sunColorHex: '#fff9e6',
    hemiIntensity: 0.9,
    hemiSkyHex: '#c7f0ff',
    hemiGroundHex: '#6c914b',
    environmentIntensity: 0.85,
    nightFactor: 0,
  },
  {
    hour: 17.5,
    skyHex: '#ffb284',
    fogHex: '#ffd1a8',
    sunIntensity: 1.3,
    sunColorHex: '#ff8e53',
    hemiIntensity: 0.65,
    hemiSkyHex: '#fca5a5',
    hemiGroundHex: '#5c5346',
    environmentIntensity: 0.6,
    nightFactor: 0.28,
  },
  {
    hour: 19.2,
    skyHex: '#0d1530',
    fogHex: '#121d3d',
    sunIntensity: 0.24,
    sunColorHex: '#7da2e8',
    hemiIntensity: 0.2,
    hemiSkyHex: '#1e3a8a',
    hemiGroundHex: '#0b1220',
    environmentIntensity: 0.1,
    nightFactor: 0.92,
  },
  {
    hour: 24,
    skyHex: '#070d20',
    fogHex: '#0b142c',
    sunIntensity: 0.22,
    sunColorHex: '#7da2e8',
    hemiIntensity: 0.18,
    hemiSkyHex: '#1e3a8a',
    hemiGroundHex: '#0b1220',
    environmentIntensity: 0.08,
    nightFactor: 1,
  },
];

export function computeDayNightEnvironment(timeHour: number): DayNightEnvironment {
  const h = ((timeHour % 24) + 24) % 24;

  let prev = TIME_KEYFRAMES[0];
  let next = TIME_KEYFRAMES[TIME_KEYFRAMES.length - 1];
  for (let i = 0; i < TIME_KEYFRAMES.length - 1; i++) {
    if (h >= TIME_KEYFRAMES[i].hour && h <= TIME_KEYFRAMES[i + 1].hour) {
      prev = TIME_KEYFRAMES[i];
      next = TIME_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, next.hour - prev.hour);
  const t = (h - prev.hour) / span;

  const nightFactor = lerp(prev.nightFactor, next.nightFactor, t);
  const isNight = nightFactor >= 0.5;

  let periodLabel = 'กลางวัน';
  if (h >= 5 && h < 8.5) periodLabel = 'รุ่งเช้า';
  else if (h >= 8.5 && h < 16.5) periodLabel = 'กลางวัน';
  else if (h >= 16.5 && h < 19) periodLabel = 'ยามเย็น';
  else periodLabel = 'กลางคืน';

  // Sun travels East (+X) -> Overhead -> West (-X), or Moon high overhead at night
  const dayArc = ((h - 6) / 12) * Math.PI;
  const sunX = isNight ? -22 : Math.cos(dayArc) * -45;
  const sunY = isNight ? 36 : Math.max(12, Math.sin(dayArc) * 48);
  const sunZ = isNight ? -18 : 26;

  // Lights turn on smoothly once dusk begins (nightFactor > 0.3)
  const lampPower = clamp((nightFactor - 0.28) / 0.45, 0, 1);

  return {
    timeHour: h,
    periodLabel,
    isNight,
    nightFactor,
    skyHex: lerpHexColor(prev.skyHex, next.skyHex, t),
    fogHex: lerpHexColor(prev.fogHex, next.fogHex, t),
    sunIntensity: lerp(prev.sunIntensity, next.sunIntensity, t),
    sunColorHex: lerpHexColor(prev.sunColorHex, next.sunColorHex, t),
    sunPosition: [sunX, sunY, sunZ],
    hemiIntensity: lerp(prev.hemiIntensity, next.hemiIntensity, t),
    hemiSkyHex: lerpHexColor(prev.hemiSkyHex, next.hemiSkyHex, t),
    hemiGroundHex: lerpHexColor(prev.hemiGroundHex, next.hemiGroundHex, t),
    environmentIntensity: lerp(prev.environmentIntensity, next.environmentIntensity, t),
    windowEmissiveIntensity: lampPower * 4.6,
    streetLampIntensity: lampPower * 5.2,
    starsOpacity: clamp((nightFactor - 0.4) / 0.45, 0, 1),
  };
}

export function computeCameraFocusTarget(location: MapLocation): {
  cameraPosition: [number, number, number];
  lookAtTarget: [number, number, number];
} {
  const [x, z] = location.position;
  const [dx, dy, dz] = location.cameraOffset;
  return {
    cameraPosition: [x + dx, dy, z + dz],
    lookAtTarget: [x, Math.max(0.8, location.labelHeight * 0.32), z],
  };
}

export function filterLocations(
  locations: MapLocation[],
  zone: MapZoneId | 'all',
  searchQuery: string,
): MapLocation[] {
  const q = searchQuery.trim().toLowerCase();
  return locations.filter((loc) => {
    const matchesZone = zone === 'all' || loc.zone === zone;
    if (!matchesZone) return false;
    if (!q) return true;
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.subtitle.toLowerCase().includes(q) ||
      loc.zoneLabel.toLowerCase().includes(q)
    );
  });
}

export interface ScreenLabelCandidate {
  id: string;
  x: number;
  y: number;
  depth: number;
  priority: number;
  isSelected: boolean;
  isHovered: boolean;
}

/**
 * Resolves overlapping 2D floating labels so the viewport stays readable.
 * Selected/hovered labels are always kept; closer/higher-priority labels win over overlapping neighbors.
 */
export function resolveVisibleLabelIds(
  candidates: ScreenLabelCandidate[],
  boxWidth = 132,
  boxHeight = 32,
): Set<string> {
  const sorted = [...candidates].sort((a, b) => {
    if (a.isSelected !== b.isSelected) return a.isSelected ? -1 : 1;
    if (a.isHovered !== b.isHovered) return a.isHovered ? -1 : 1;
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.depth - b.depth;
  });

  const placed: Array<{ x: number; y: number }> = [];
  const visibleIds = new Set<string>();

  for (const item of sorted) {
    const overlaps = placed.some(
      (p) =>
        Math.abs(p.x - item.x) < boxWidth && Math.abs(p.y - item.y) < boxHeight,
    );
    if (!overlaps || item.isSelected || item.isHovered) {
      visibleIds.add(item.id);
      placed.push({ x: item.x, y: item.y });
    }
  }

  return visibleIds;
}

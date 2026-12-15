import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP_LOCATIONS } from '../data/mapLocations';
import {
  computeCameraFocusTarget,
  computeDayNightEnvironment,
  filterLocations,
  formatTimeHour,
  resolveVisibleLabelIds,
} from './mapLogic';

test('all 28 requested locations exist with valid coordinates', () => {
  assert.equal(MAP_LOCATIONS.length, 28);
  const ids = new Set(MAP_LOCATIONS.map((l) => l.id));
  assert.equal(ids.size, 28);
  for (const loc of MAP_LOCATIONS) {
    assert.ok(loc.name.length > 0);
    assert.ok(Number.isFinite(loc.position[0]) && Number.isFinite(loc.position[1]));
  }
});

test('day/night calculation turns lights off at noon and illuminates at night', () => {
  const noon = computeDayNightEnvironment(12);
  assert.equal(noon.isNight, false);
  assert.equal(noon.periodLabel, 'กลางวัน');
  assert.equal(noon.windowEmissiveIntensity, 0);
  assert.equal(noon.streetLampIntensity, 0);
  assert.equal(noon.starsOpacity, 0);

  const night = computeDayNightEnvironment(21.5);
  assert.equal(night.isNight, true);
  assert.equal(night.periodLabel, 'กลางคืน');
  assert.ok(night.windowEmissiveIntensity > 1.5);
  assert.ok(night.streetLampIntensity > 2.5);
  assert.ok(night.starsOpacity > 0.8);
});

test('time formatting wraps 24h cleanly', () => {
  assert.equal(formatTimeHour(7.5), '07:30');
  assert.equal(formatTimeHour(21), '21:00');
  assert.equal(formatTimeHour(24), '00:00');
});

test('camera focus target offsets away from the building', () => {
  const arch = MAP_LOCATIONS.find((l) => l.id === 'pink-creeper-arch')!;
  const focus = computeCameraFocusTarget(arch);
  assert.equal(focus.lookAtTarget[0], arch.position[0]);
  assert.equal(focus.lookAtTarget[2], arch.position[1]);
  assert.ok(focus.cameraPosition[1] > 4);
});

test('zone and Thai text filtering finds expected locations', () => {
  const frontOnly = filterLocations(MAP_LOCATIONS, 'front', '');
  assert.equal(frontOnly.length, 2);

  const frogSearch = filterLocations(MAP_LOCATIONS, 'all', 'บ่อกบ');
  assert.equal(frogSearch.length, 1);
  assert.equal(frogSearch[0].id, 'frog-pond');
});

test('label de-cluttering hides overlapping lower-priority labels while keeping selected', () => {
  const visible = resolveVisibleLabelIds([
    {
      id: 'a',
      x: 300,
      y: 300,
      depth: 0.5,
      priority: 1,
      isSelected: false,
      isHovered: false,
    },
    {
      id: 'b',
      x: 320,
      y: 305,
      depth: 0.4,
      priority: 2,
      isSelected: false,
      isHovered: false,
    },
    {
      id: 'c',
      x: 325,
      y: 308,
      depth: 0.8,
      priority: 3,
      isSelected: true,
      isHovered: false,
    },
    {
      id: 'd',
      x: 600,
      y: 300,
      depth: 0.5,
      priority: 1,
      isSelected: false,
      isHovered: false,
    },
  ]);

  assert.equal(visible.has('c'), true);
  assert.equal(visible.has('d'), true);
  assert.equal(visible.has('a'), false);
  assert.equal(visible.has('b'), false);
});

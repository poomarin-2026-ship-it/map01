import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDriveSearchQuery,
  buildStationNoteTitle,
  escapeDriveQueryValue,
  formatDriveFileSize,
} from './driveHelpers';

test('escapeDriveQueryValue escapes single quotes and backslashes', () => {
  assert.equal(escapeDriveQueryValue("pig's \\ note"), "pig\\'s \\\\ note");
});

test('buildDriveSearchQuery combines trashed, appProperties, and search safely', () => {
  assert.equal(buildDriveSearchQuery('', false), 'trashed = false');
  assert.equal(
    buildDriveSearchQuery("คอก'หมู", true),
    "trashed = false and appProperties has { key='appSource' and value='bioway-3d-map' } and name contains 'คอก\\'หมู'",
  );
});

test('formatDriveFileSize handles Google Docs and byte sizes', () => {
  assert.equal(formatDriveFileSize(undefined), 'Google Docs');
  assert.equal(formatDriveFileSize('512'), '512 B');
  assert.equal(formatDriveFileSize('2048'), '2.0 KB');
  assert.equal(formatDriveFileSize(1048576), '1.0 MB');
});

test('buildStationNoteTitle uses custom title or defaults to station label', () => {
  assert.equal(
    buildStationNoteTitle('คอกหมู', ''),
    '[ชีววิถี] บันทึกฐาน คอกหมู',
  );
  assert.equal(
    buildStationNoteTitle('คอกหมู', 'รายงานประจำสัปดาห์'),
    'รายงานประจำสัปดาห์',
  );
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPagination } from '../src/components/ui/pagination/utils/build-pagination.ts';
import {
  monthDays,
  shiftMonth,
  isCivilDate,
  validDateRange,
  shiftDate,
} from '../src/components/ui/date-range-picker/utils/calendar.ts';
import {
  normalizeHex,
  hexToRgb,
  rgbToHex,
  rgbToHsv,
  hsvToRgb,
} from '../src/components/ui/select-color/utils/color.ts';

test('pagination clamps invalid boundaries and preserves the complete item range', () => {
  assert.deepEqual(buildPagination(0, -1, 25).pages, [1]);
  assert.equal(buildPagination(0, -1, 25).firstResult, 0);
  const last = buildPagination(238, 999, 25);
  assert.equal(last.currentPage, 10);
  assert.equal(last.firstResult, 226);
  assert.equal(last.lastResult, 238);
  assert.equal(last.hasNext, false);
  assert.ok(last.pages.includes(10));
  for (const page of [NaN, Infinity, -100, 0, 1, 5, 1000000]) {
    const state = buildPagination(1000000, page, 25);
    assert.ok(state.pages.length <= 7);
    assert.ok(state.pages.includes(state.currentPage));
    assert.ok(state.currentPage >= 1 && state.currentPage <= state.totalPages);
  }
});
test('calendar preserves leap days and civil dates across month/year boundaries', () => {
  assert.equal(isCivilDate('2024-02-29'), true);
  assert.equal(isCivilDate('2026-02-29'), false);
  assert.equal(isCivilDate('2026-13-01'), false);
  assert.equal(isCivilDate('not-a-date'), false);
  assert.equal(monthDays('2024-02').filter(Boolean).length, 29);
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
  assert.equal(shiftDate('2026-12-31', 1), '2027-01-01');
  assert.equal(validDateRange('2026-11-30', '2026-11-01'), false);
  assert.equal(validDateRange('2024-01-01', '2024-12-31', 366), true);
  assert.equal(validDateRange('2024-01-01', '2025-01-01', 366), false);
});
test('color conversion round trips primary, gray and arbitrary HEX values', () => {
  for (const value of [
    '#000000',
    '#ffffff',
    '#ff0000',
    '#00ff00',
    '#0000ff',
    '#161e2a',
    '#60a5fa',
  ]) {
    assert.equal(rgbToHex(...hsvToRgb(...rgbToHsv(...hexToRgb(value)))), value);
  }
  assert.equal(normalizeHex('161E2A'), '#161e2a');
  assert.equal(normalizeHex('red'), undefined);
  assert.equal(normalizeHex('#12345'), undefined);
});

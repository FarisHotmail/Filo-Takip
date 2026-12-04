import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDateColumnAddition,
  formatIsoToDisplay,
  normalizeDateToIso,
  planDateColumnAddition,
  sortDatesChronologically,
} from './dateRules';
import type { VehicleRecord } from '../types/tracking';

const makeVehicle = (plaka: string, entries: Record<string, string>): VehicleRecord => ({
  plaka,
  surucu: 'TEST SÜRÜCÜ',
  durum: 'normal',
  order: 0,
  entries,
  musaitlik: '',
  not: '',
  updatedAt: '2026-12-01T00:00:00.000Z',
});

test('normalizes DD.MM.YYYY, YYYY-MM-DD, and header strings with totals', () => {
  assert.equal(normalizeDateToIso('01.12.2026'), '2026-12-01');
  assert.equal(normalizeDateToIso('2026-12-04'), '2026-12-04');
  assert.equal(normalizeDateToIso('02.12.2026 (Toplam : 27)'), '2026-12-02');
  assert.equal(normalizeDateToIso('5/12/2026'), '2026-12-05');
  assert.equal(normalizeDateToIso('31.02.2026'), null);
  assert.equal(formatIsoToDisplay('2026-12-01'), '01.12.2026');
});

test('sorts dates chronologically in YYYY-MM-DD format', () => {
  const sorted = sortDatesChronologically([
    '2026-12-04',
    '2026-11-30',
    '2026-12-01',
    '2026-12-01',
  ]);
  assert.deepEqual(sorted, ['2026-11-30', '2026-12-01', '2026-12-04']);
});

test('plans and enforces 4-column FIFO eviction when adding a 5th date', () => {
  const existing = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];
  const vehicles = [
    makeVehicle('35BAB828', {
      '2026-12-01': 'VAN GECE',
      '2026-12-03': 'MALATYA GECE',
    }),
    makeVehicle('35AYE303', {
      '2026-12-01': 'KAYSERİ SABAH',
      '2026-12-02': 'Ş.URFA SABAH',
    }),
  ];

  const plan = planDateColumnAddition(existing, ['2026-12-05'], vehicles);
  assert.equal(plan.requiresConfirmation, true);
  assert.deepEqual(plan.finalDates, ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
  assert.equal(plan.evictedDates.length, 1);
  assert.equal(plan.evictedDates[0].isoDate, '2026-12-01');
  assert.equal(plan.evictedDates[0].displayDate, '01.12.2026');
  assert.equal(plan.evictedDates[0].nonEmptyCount, 2);
  assert.equal(plan.totalAffectedCells, 2);

  const applied = applyDateColumnAddition(existing, ['2026-12-05'], vehicles);
  assert.deepEqual(applied.dates, ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
  assert.equal(applied.vehicles[0].entries['2026-12-01'], undefined);
  assert.equal(applied.vehicles[0].entries['2026-12-03'], 'MALATYA GECE');
});

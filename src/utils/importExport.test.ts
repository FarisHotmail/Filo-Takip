import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildImportPreview,
  decodeBufferWithTurkishDetection,
  detectDelimiter,
  normalizePlate,
  parseDelimitedText,
} from './importExport';
import { resolveEditActor, verifyEditPin } from './authLock';
import type { VehicleRecord } from '../types/tracking';

test('auto-detects UTF-8 vs Windows-1254 Turkish characters', () => {
  const utf8Bytes = new TextEncoder().encode('PLAKA;SÜRÜCÜ;01.12.2026\n35BAB828;ÖKKEŞ DÖNMEZ;Ş.URFA SABAH');
  const utf8Result = decodeBufferWithTurkishDetection(utf8Bytes.buffer);
  assert.equal(utf8Result.encoding, 'utf-8');
  assert.ok(utf8Result.text.includes('ÖKKEŞ DÖNMEZ'));

  // Windows-1254 bytes for "ŞÜRÜCÜ" (0xDE = Ş, 0xDC = Ü, 0xD6 = Ö, 0xC7 = Ç)
  const win1254Bytes = new Uint8Array([0xde, 0xdc, 0x52, 0xdc, 0x43, 0xdc]);
  const winResult = decodeBufferWithTurkishDetection(win1254Bytes.buffer);
  assert.equal(winResult.encoding, 'windows-1254');
  assert.equal(winResult.text, 'ŞÜRÜCÜ');
});

test('auto-detects TSV, semicolon, and comma delimiters', () => {
  const tsv = 'PLAKA\tSÜRÜCÜ\t01.12.2026\n35BAB828\tYUSUF KÖROĞLU\tVAN GECE';
  const semi = 'PLAKA;SÜRÜCÜ;01.12.2026\n35BAB828;YUSUF KÖROĞLU;VAN GECE';
  const comma = 'PLAKA,SÜRÜCÜ,01.12.2026\n35BAB828,YUSUF KÖROĞLU,VAN GECE';

  assert.equal(detectDelimiter(tsv), '\t');
  assert.equal(detectDelimiter(semi), ';');
  assert.equal(detectDelimiter(comma), ',');

  const parsedTsv = parseDelimitedText(tsv);
  assert.equal(parsedTsv.delimiter, '\t');
  assert.equal(parsedTsv.rows[1][2], 'VAN GECE');
});

test('builds import preview with add/update counts, musaitlik/not, and 4-date eviction notice', () => {
  const existingDates = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];
  const existingVehicles: VehicleRecord[] = [
    {
      plaka: '35BAB828',
      surucu: 'YUSUF KÖROĞLU',
      durum: 'normal',
      order: 0,
      entries: { '2026-12-01': 'VAN GECE' },
      musaitlik: '',
      not: '',
      updatedAt: '2026-12-01T00:00:00.000Z',
    },
  ];

  const rows = [
    ['PLAKA', 'SÜRÜCÜ', '05.12.2026', 'MÜSAİTLİK', 'NOT', 'BilinmeyenSütun'],
    ['35 BAB 828', 'YUSUF KÖROĞLU', 'ADANA AKŞAM', 'AKŞAM', 'Araç bakımda', 'X'],
    ['35 AYE 303', 'ÖKKEŞ DÖNMEZ', 'KAYSERİ SABAH', 'SABAH', 'Hazır', 'Y'],
    ['', 'GEÇERSİZ', 'TEST', '', '', 'Z'],
  ];

  const preview = buildImportPreview(rows, existingDates, existingVehicles, {
    sourceLabel: 'Yapıştırılan Veri',
    encoding: 'utf-8',
    delimiter: '\t',
  });

  assert.equal(normalizePlate('35 bab 828'), '35BAB828');
  assert.equal(preview.toUpdateCount, 1);
  assert.equal(preview.toAddCount, 1);
  assert.equal(preview.skippedCount, 1);
  assert.equal(preview.rows[0].musaitlik, 'AKŞAM');
  assert.equal(preview.rows[0].not, 'Araç bakımda');
  assert.equal(preview.evictionPlan.requiresConfirmation, true);
  assert.equal(preview.evictionPlan.evictedDates[0].displayDate, '01.12.2026');
  assert.equal(preview.canCommit, true);
});

test('verifies case-insensitive ENLOG and FASDAT edit lock PINs and resolves actor', () => {
  assert.equal(verifyEditPin('enlog'), true);
  assert.equal(verifyEditPin('ENLOG'), true);
  assert.equal(verifyEditPin('fasdat'), true);
  assert.equal(verifyEditPin(' FaSdAt '), true);
  assert.equal(verifyEditPin('1234'), false);
  assert.equal(verifyEditPin(''), false);
  assert.equal(resolveEditActor('enlog'), 'ENLOG');
  assert.equal(resolveEditActor(' FaSdAt '), 'FASDAT');
  assert.equal(resolveEditActor('invalid'), null);
});

import type {
  ImportIssue,
  ImportPreviewResult,
  ImportRowPreview,
  RowStatus,
  VehicleRecord,
} from '../types/tracking';
import {
  formatIsoToDisplay,
  normalizeDateToIso,
  planDateColumnAddition,
  sortDatesChronologically,
} from './dateRules';

interface SheetJSGlobal {
  read: (data: ArrayBuffer, opts?: Record<string, unknown>) => {
    SheetNames: string[];
    Sheets: Record<string, unknown>;
  };
  utils: {
    sheet_to_json: <T = unknown>(sheet: unknown, opts?: Record<string, unknown>) => T[];
    aoa_to_sheet: (data: unknown[][]) => unknown;
    book_new: () => unknown;
    book_append_sheet: (wb: unknown, ws: unknown, name: string) => void;
  };
  writeFile: (wb: unknown, filename: string) => void;
}

declare global {
  interface Window {
    XLSX?: SheetJSGlobal;
  }
}

export function getSheetJs(): SheetJSGlobal {
  if (typeof window !== 'undefined' && window.XLSX) {
    return window.XLSX;
  }
  throw new Error(
    'SheetJS (v0.20.3) CDN kütüphanesi henüz yüklenmedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'
  );
}

export function normalizePlate(raw: string): string {
  return raw
    .trim()
    .toLocaleUpperCase('en-US')
    .replace(/[^A-Z0-9]/g, '');
}

export function isValidPlate(plate: string): boolean {
  return /^[A-Z0-9]{2,16}$/.test(plate);
}

/**
 * Automatically detects UTF-8 vs Turkish Windows-1254 encoding from a raw ArrayBuffer.
 */
export function decodeBufferWithTurkishDetection(buffer: ArrayBuffer): {
  text: string;
  encoding: 'utf-8' | 'windows-1254';
} {
  const bytes = new Uint8Array(buffer);

  // Strip UTF-8 BOM if present
  let start = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    start = 3;
  }

  const slice = start > 0 ? bytes.subarray(start) : bytes;

  try {
    const utf8Decoder = new TextDecoder('utf-8', { fatal: true });
    const decoded = utf8Decoder.decode(slice);
    return { text: decoded, encoding: 'utf-8' };
  } catch {
    const win1254Decoder = new TextDecoder('windows-1254');
    return { text: win1254Decoder.decode(slice), encoding: 'windows-1254' };
  }
}

export function detectDelimiter(text: string): '\t' | ';' | ',' {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 10);

  if (lines.length === 0) return '\t';

  const candidates: Array<'\t' | ';' | ','> = ['\t', ';', ','];
  let bestDelimiter: '\t' | ';' | ',' = '\t';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = lines.map((line) => countUnquotedDelimiter(line, delim));
    const nonZeroLines = counts.filter((c) => c > 0).length;
    if (nonZeroLines === 0) continue;
    const minCount = Math.min(...counts);
    const totalCount = counts.reduce((a, b) => a + b, 0);
    // Reward consistency across lines and tab priority for Excel clipboard TSV
    const consistencyBonus = minCount > 0 ? 10 : 0;
    const tabBonus = delim === '\t' ? 2 : 0;
    const score = nonZeroLines * 5 + totalCount + consistencyBonus + tabBonus;
    if (score > bestScore) {
      bestScore = score;
      bestDelimiter = delim;
    }
  }

  return bestDelimiter;
}

function countUnquotedDelimiter(line: string, delim: string): number {
  let inQuotes = false;
  let count = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && ch === delim) {
      count++;
    }
  }
  return count;
}

export function parseDelimitedText(
  text: string,
  forcedDelimiter?: '\t' | ';' | ','
): { rows: string[][]; delimiter: '\t' | ';' | ',' } {
  const delimiter = forcedDelimiter ?? detectDelimiter(text);
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return { rows, delimiter };
}

export function parseXlsxBuffer(buffer: ArrayBuffer): string[][] {
  const xlsx = getSheetJs();
  const workbook = xlsx.read(buffer, { type: 'array', cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = xlsx.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false,
    defval: '',
    dateNF: 'dd.mm.yyyy',
  });
  return rawRows
    .map((row) => row.map((cell) => String(cell ?? '').trim()))
    .filter((row) => row.some((cell) => cell.length > 0));
}

function normalizeHeaderToken(header: string): string {
  return header
    .trim()
    .toLocaleUpperCase('tr-TR')
    .replace(/İ/g, 'I')
    .replace(/Ü/g, 'U')
    .replace(/Ö/g, 'O')
    .replace(/Ş/g, 'S')
    .replace(/Ç/g, 'C')
    .replace(/Ğ/g, 'G');
}

function areEntriesEqual(a: Record<string, string>, b: Record<string, string>): boolean {
  const keysA = Object.keys(a).filter((k) => a[k].trim().length > 0);
  const keysB = Object.keys(b).filter((k) => b[k].trim().length > 0);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => (a[k] ?? '').trim() === (b[k] ?? '').trim());
}

export function buildImportPreview(
  rawRows: string[][],
  existingDates: string[],
  existingVehicles: VehicleRecord[],
  meta: {
    sourceLabel: string;
    encoding: 'utf-8' | 'windows-1254' | 'xlsx';
    delimiter: '\t' | ';' | ',' | 'xlsx';
  }
): ImportPreviewResult {
  const issues: ImportIssue[] = [];

  if (rawRows.length < 2) {
    issues.push({
      message: 'En az 1 başlık satırı ve 1 veri satırı bulunmalıdır.',
      severity: 'error',
    });
    return {
      sourceLabel: meta.sourceLabel,
      encoding: meta.encoding,
      delimiter: meta.delimiter,
      detectedDates: [],
      rows: [],
      issues,
      toAddCount: 0,
      toUpdateCount: 0,
      unchangedCount: 0,
      skippedCount: 0,
      evictionPlan: planDateColumnAddition(existingDates, [], existingVehicles),
      canCommit: false,
    };
  }

  const headerRow = rawRows[0];
  let plateColIdx = -1;
  let driverColIdx = -1;
  let availabilityColIdx = -1;
  let noteColIdx = -1;
  const dateCols: Array<{ idx: number; isoDate: string; rawHeader: string }> = [];

  headerRow.forEach((cell, idx) => {
    const token = normalizeHeaderToken(cell);
    if (plateColIdx === -1 && (token === 'PLAKA' || token.includes('PLAKA'))) {
      plateColIdx = idx;
      return;
    }
    if (
      driverColIdx === -1 &&
      (token === 'SURUCU' || token.includes('SURUCU') || token.includes('SOFOR'))
    ) {
      driverColIdx = idx;
      return;
    }
    if (
      availabilityColIdx === -1 &&
      (token === 'MUSAITLIK' || token.includes('MUSAITLIK'))
    ) {
      availabilityColIdx = idx;
      return;
    }
    if (noteColIdx === -1 && (token === 'NOT' || token === 'NOTLAR' || token === 'ACIKLAMA')) {
      noteColIdx = idx;
      return;
    }
    const iso = normalizeDateToIso(cell);
    if (iso) {
      dateCols.push({ idx, isoDate: iso, rawHeader: cell });
    } else if (cell.trim().length > 0) {
      issues.push({
        columnLabel: cell,
        message: `"${cell}" sütun başlığı tarih (DD.MM.YYYY / YYYY-MM-DD) veya sabit alan olarak tanınmadı, yoksayılacak.`,
        severity: 'warning',
      });
    }
  });

  if (plateColIdx === -1) {
    issues.push({
      message: 'Şablon uyumsuzluğu: "PLAKA" başlık sütunu bulunamadı.',
      severity: 'error',
    });
    return {
      sourceLabel: meta.sourceLabel,
      encoding: meta.encoding,
      delimiter: meta.delimiter,
      detectedDates: [],
      rows: [],
      issues,
      toAddCount: 0,
      toUpdateCount: 0,
      unchangedCount: 0,
      skippedCount: rawRows.length - 1,
      evictionPlan: planDateColumnAddition(existingDates, [], existingVehicles),
      canCommit: false,
    };
  }

  const detectedDates = sortDatesChronologically(dateCols.map((d) => d.isoDate));
  if (detectedDates.length === 0) {
    issues.push({
      message: 'Geçerli tarih sütunu algılanamadı. Sadece PLAKA ve SÜRÜCÜ alanları içe aktarılacak.',
      severity: 'warning',
    });
  }

  const existingMap = new Map(existingVehicles.map((v) => [v.plaka, v]));
  const seenPlatesInImport = new Set<string>();
  const rows: ImportRowPreview[] = [];
  let toAddCount = 0;
  let toUpdateCount = 0;
  let unchangedCount = 0;
  let skippedCount = 0;

  for (let r = 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    const rawPlate = row[plateColIdx] ?? '';
    const plaka = normalizePlate(rawPlate);

    if (!isValidPlate(plaka)) {
      skippedCount++;
      issues.push({
        rowIndex: r + 1,
        message: `${r + 1}. satırdaki plaka geçersiz ("${rawPlate || 'boş'}"), atlandı.`,
        severity: 'warning',
      });
      continue;
    }

    if (seenPlatesInImport.has(plaka)) {
      issues.push({
        rowIndex: r + 1,
        message: `${r + 1}. satırda mükerrer plaka (${plaka}) tespit edildi; son satır baz alınacak.`,
        severity: 'warning',
      });
    }
    seenPlatesInImport.add(plaka);

    const surucuRaw = driverColIdx >= 0 ? (row[driverColIdx] ?? '').trim().slice(0, 80) : '';
    const existing = existingMap.get(plaka);
    const surucu = driverColIdx >= 0 ? surucuRaw : (existing?.surucu ?? '');
    const musaitlik =
      availabilityColIdx >= 0
        ? (row[availabilityColIdx] ?? '').trim().slice(0, 80)
        : (existing?.musaitlik ?? '');
    const not =
      noteColIdx >= 0
        ? (row[noteColIdx] ?? '').trim().slice(0, 500)
        : (existing?.not ?? '');
    const durum: RowStatus = existing?.durum ?? 'normal';

    const mergedEntries: Record<string, string> = existing ? { ...existing.entries } : {};
    for (const dc of dateCols) {
      const val = (row[dc.idx] ?? '').trim().slice(0, 160);
      if (val.length > 0) {
        mergedEntries[dc.isoDate] = val;
      } else {
        delete mergedEntries[dc.isoDate];
      }
    }

    let action: 'add' | 'update' | 'unchanged' = 'add';
    if (existing) {
      const sameDriver = existing.surucu.trim() === surucu.trim();
      const sameAvailability = (existing.musaitlik ?? '').trim() === musaitlik.trim();
      const sameNote = (existing.not ?? '').trim() === not.trim();
      const sameEntries = areEntriesEqual(existing.entries, mergedEntries);
      action = sameDriver && sameAvailability && sameNote && sameEntries ? 'unchanged' : 'update';
    }

    if (action === 'add') toAddCount++;
    else if (action === 'update') toUpdateCount++;
    else unchangedCount++;

    // Deduplicate if same plate appeared twice
    const existingIdx = rows.findIndex((item) => item.plaka === plaka);
    const previewItem: ImportRowPreview = {
      plaka,
      surucu,
      durum,
      entries: mergedEntries,
      musaitlik,
      not,
      action,
    };
    if (existingIdx >= 0) {
      rows[existingIdx] = previewItem;
    } else {
      rows.push(previewItem);
    }
  }

  const evictionPlan = planDateColumnAddition(existingDates, detectedDates, existingVehicles);
  if (evictionPlan.requiresConfirmation) {
    const oldestDisplay = evictionPlan.evictedDates.map((d) => d.displayDate).join(', ');
    issues.push({
      message: `4 tarih sütunu sınırı aşılıyor. Onaylarsanız en eski tarih(ler) (${oldestDisplay}) ve altındaki ${evictionPlan.totalAffectedCells} kayıt kalıcı olarak silinecek.`,
      severity: 'warning',
    });
  }

  const hasFatalError = issues.some((i) => i.severity === 'error');
  const canCommit = !hasFatalError && rows.length > 0;

  return {
    sourceLabel: meta.sourceLabel,
    encoding: meta.encoding,
    delimiter: meta.delimiter,
    detectedDates,
    rows,
    issues,
    toAddCount,
    toUpdateCount,
    unchangedCount,
    skippedCount,
    evictionPlan,
    canCommit,
  };
}

export function downloadTemplateXlsx(
  activeDates: string[],
  vehicles: VehicleRecord[]
): void {
  const xlsx = getSheetJs();
  const datesToExport =
    activeDates.length > 0
      ? activeDates.slice(0, 4)
      : ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];

  const headers = [
    'PLAKA',
    'SÜRÜCÜ',
    ...datesToExport.map((d) => formatIsoToDisplay(d)),
    'MÜSAİTLİK',
    'NOT',
  ];

  const sampleRows =
    vehicles.length > 0
      ? vehicles.slice(0, 6).map((v) => [
          v.plaka,
          v.surucu,
          ...datesToExport.map((d) => v.entries[d] ?? ''),
          v.musaitlik ?? '',
          v.not ?? '',
        ])
      : [
          ['35BAB828', 'YUSUF KÖROĞLU', 'VAN GECE', '', '', '', 'AKŞAM', ''],
          [
            '35AYE303',
            'ÖKKEŞ DÖNMEZ',
            'NEVŞEHİR-GÖREME SABAH',
            'KAYSERİ SABAH',
            'Ş.URFA SABAH',
            '',
            'SABAH',
            'Soğutucu kontrol edildi',
          ],
          ['35AZF200', 'RAMAZAN AVŞAR', 'MERSİN AKŞAM', 'ERDEMLİ AKŞAM', 'MALATYA GECE', '', 'GECE', ''],
        ];

  const aoa = [headers, ...sampleRows];
  const ws = xlsx.utils.aoa_to_sheet(aoa);
  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, ws, 'SeferTakip');
  xlsx.writeFile(wb, 'ornek_filo_sablonu.xlsx');
}

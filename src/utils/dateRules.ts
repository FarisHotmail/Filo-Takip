import type { DateEvictionPlan, EvictedDateInfo, VehicleRecord } from '../types/tracking';

export const MAX_DATE_COLUMNS = 4;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TR_DATE_RE = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;
const SLASH_DATE_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const HEADER_DATE_PREFIX_RE = /(\d{1,2}\.\d{1,2}\.\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4})/;

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 2000 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function toIsoString(year: number, month: number, day: number): string | null {
  if (!isValidCalendarDate(year, month, day)) return null;
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

/**
 * Normalizes DD.MM.YYYY, YYYY-MM-DD, DD/MM/YYYY, Excel serial numbers,
 * or header labels like "01.12.2026 (Toplam : 17)" into strict YYYY-MM-DD.
 */
export function normalizeDateToIso(input: string | number | Date): string | null {
  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return toIsoString(input.getUTCFullYear(), input.getUTCMonth() + 1, input.getUTCDate());
  }

  if (typeof input === 'number' && Number.isFinite(input) && input > 25569 && input < 80000) {
    // Excel serial date (epoch 1899-12-30)
    const utcMs = Math.round((input - 25569) * 86400 * 1000);
    const dt = new Date(utcMs);
    return toIsoString(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  const raw = String(input ?? '').trim();
  if (!raw) return null;

  // Extract date token from headers like "01.12.2026 (Toplam : 17)"
  const prefixMatch = raw.match(HEADER_DATE_PREFIX_RE);
  const candidate = prefixMatch ? prefixMatch[1] : raw;

  const isoMatch = candidate.match(ISO_DATE_RE);
  if (isoMatch) {
    return toIsoString(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  const trMatch = candidate.match(TR_DATE_RE);
  if (trMatch) {
    return toIsoString(Number(trMatch[3]), Number(trMatch[2]), Number(trMatch[1]));
  }

  const slashMatch = candidate.match(SLASH_DATE_RE);
  if (slashMatch) {
    return toIsoString(Number(slashMatch[3]), Number(slashMatch[2]), Number(slashMatch[1]));
  }

  return null;
}

export function formatIsoToDisplay(isoDate: string): string {
  const m = isoDate.match(ISO_DATE_RE);
  if (!m) return isoDate;
  return `${m[3]}.${m[2]}.${m[1]}`;
}

export function sortDatesChronologically(dates: string[]): string[] {
  const unique = Array.from(new Set(dates.filter((d) => ISO_DATE_RE.test(d))));
  return unique.sort((a, b) => a.localeCompare(b));
}

export function planDateColumnAddition(
  existingDates: string[],
  incomingDates: string[],
  vehicles: VehicleRecord[]
): DateEvictionPlan {
  const combined = sortDatesChronologically([...existingDates, ...incomingDates]);

  if (combined.length <= MAX_DATE_COLUMNS) {
    return {
      finalDates: combined,
      evictedDates: [],
      totalAffectedCells: 0,
      requiresConfirmation: false,
    };
  }

  const overflowCount = combined.length - MAX_DATE_COLUMNS;
  const evictedRaw = combined.slice(0, overflowCount);
  const finalDates = combined.slice(overflowCount);

  const evictedDates: EvictedDateInfo[] = evictedRaw.map((isoDate) => {
    let nonEmptyCount = 0;
    for (const v of vehicles) {
      if ((v.entries[isoDate] ?? '').trim().length > 0) {
        nonEmptyCount += 1;
      }
    }
    return {
      isoDate,
      displayDate: formatIsoToDisplay(isoDate),
      nonEmptyCount,
    };
  });

  const totalAffectedCells = evictedDates.reduce((acc, item) => acc + item.nonEmptyCount, 0);

  return {
    finalDates,
    evictedDates,
    totalAffectedCells,
    requiresConfirmation: true,
  };
}

export function applyDateColumnAddition(
  existingDates: string[],
  incomingDates: string[],
  vehicles: VehicleRecord[]
): { dates: string[]; vehicles: VehicleRecord[]; evictedDates: EvictedDateInfo[] } {
  const plan = planDateColumnAddition(existingDates, incomingDates, vehicles);
  const allowedSet = new Set(plan.finalDates);

  const updatedVehicles = vehicles.map((vehicle) => {
    const prunedEntries: Record<string, string> = {};
    for (const [dateKey, val] of Object.entries(vehicle.entries)) {
      if (allowedSet.has(dateKey) && val.trim().length > 0) {
        prunedEntries[dateKey] = val;
      }
    }
    return {
      ...vehicle,
      entries: prunedEntries,
    };
  });

  return {
    dates: plan.finalDates,
    vehicles: updatedVehicles,
    evictedDates: plan.evictedDates,
  };
}

export function removeDateColumnFromState(
  existingDates: string[],
  targetIsoDate: string,
  vehicles: VehicleRecord[]
): { dates: string[]; vehicles: VehicleRecord[] } {
  const nextDates = existingDates.filter((d) => d !== targetIsoDate);
  const nextVehicles = vehicles.map((v) => {
    if (!(targetIsoDate in v.entries)) return v;
    const nextEntries = { ...v.entries };
    delete nextEntries[targetIsoDate];
    return {
      ...v,
      entries: nextEntries,
    };
  });
  return { dates: nextDates, vehicles: nextVehicles };
}

export function renameDateColumnInState(
  existingDates: string[],
  oldIsoDate: string,
  newIsoDate: string,
  vehicles: VehicleRecord[]
): { dates: string[]; vehicles: VehicleRecord[] } {
  if (oldIsoDate === newIsoDate) {
    return { dates: sortDatesChronologically(existingDates), vehicles };
  }
  const replaced = existingDates.map((d) => (d === oldIsoDate ? newIsoDate : d));
  const sortedDates = sortDatesChronologically(replaced);
  const allowedSet = new Set(sortedDates);

  const nextVehicles = vehicles.map((v) => {
    const nextEntries: Record<string, string> = {};
    for (const [k, val] of Object.entries(v.entries)) {
      const targetKey = k === oldIsoDate ? newIsoDate : k;
      if (allowedSet.has(targetKey) && val.trim().length > 0) {
        nextEntries[targetKey] = val;
      }
    }
    return { ...v, entries: nextEntries };
  });

  return { dates: sortedDates, vehicles: nextVehicles };
}

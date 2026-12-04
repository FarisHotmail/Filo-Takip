import type { ShiftCategory, VehicleRecord } from '../types/tracking';

export function classifyShift(rawText: string | undefined): ShiftCategory {
  const text = (rawText ?? '').trim();
  if (!text) return 'empty';

  const upper = text.toLocaleUpperCase('tr-TR');
  if (upper.includes('SABAH')) return 'sabah';
  if (upper.includes('AKŞAM') || upper.includes('AKSAM')) return 'aksam';
  if (upper.includes('GECE')) return 'gece';
  return 'note';
}

export function getShiftLabel(category: ShiftCategory): string {
  switch (category) {
    case 'sabah':
      return 'Sabah';
    case 'aksam':
      return 'Akşam';
    case 'gece':
      return 'Gece';
    case 'note':
      return 'Özel';
    default:
      return '';
  }
}

export function computeColumnTotals(
  dates: string[],
  vehicles: VehicleRecord[]
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const d of dates) {
    totals[d] = 0;
  }
  for (const v of vehicles) {
    for (const d of dates) {
      if ((v.entries[d] ?? '').trim().length > 0) {
        totals[d] = (totals[d] ?? 0) + 1;
      }
    }
  }
  return totals;
}

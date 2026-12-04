import { Pencil, Trash2 } from 'lucide-react';
import type { ShiftCategory, VehicleRecord } from '../types/tracking';
import { formatIsoToDisplay } from '../utils/dateRules';
import { classifyShift } from '../utils/shiftClassifier';

interface TrackingCardListProps {
  dates: string[];
  vehicles: VehicleRecord[];
  onEditCell: (vehicle: VehicleRecord, isoDate: string) => void;
  onEditAvailability: (vehicle: VehicleRecord) => void;
  onEditNote: (vehicle: VehicleRecord) => void;
  onEditRow: (vehicle: VehicleRecord) => void;
  onDeleteRow: (vehicle: VehicleRecord) => void;
}

function getShiftCardColors(category: ShiftCategory): {
  backgroundColor: string;
  color: string;
  borderColor: string;
} {
  switch (category) {
    case 'sabah':
      return {
        backgroundColor: 'var(--shift-sabah-bg)',
        color: 'var(--shift-sabah-text)',
        borderColor: 'var(--shift-sabah-border)',
      };
    case 'aksam':
      return {
        backgroundColor: 'var(--shift-aksam-bg)',
        color: 'var(--shift-aksam-text)',
        borderColor: 'var(--shift-aksam-border)',
      };
    case 'gece':
      return {
        backgroundColor: 'var(--shift-gece-bg)',
        color: 'var(--shift-gece-text)',
        borderColor: 'var(--shift-gece-border)',
      };
    case 'note':
      return {
        backgroundColor: 'var(--shift-note-bg)',
        color: 'var(--shift-note-text)',
        borderColor: 'var(--shift-note-border)',
      };
    default:
      return {
        backgroundColor: 'var(--bg-elevated)',
        color: 'var(--text-muted)',
        borderColor: 'var(--border-subtle)',
      };
  }
}

export function TrackingCardList({
  dates,
  vehicles,
  onEditCell,
  onEditAvailability,
  onEditNote,
  onEditRow,
  onDeleteRow,
}: TrackingCardListProps) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
      data-testid="tracking-cards"
    >
      {vehicles.map((vehicle) => {
        const availabilityVal = (vehicle.musaitlik ?? '').trim();
        const availabilityColors = getShiftCardColors(classifyShift(availabilityVal));
        const noteVal = (vehicle.not ?? '').trim();

        return (
          <article
            key={vehicle.plaka}
            className="border rounded-[4px] overflow-hidden flex flex-col"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {/* Card Header: PLAKA + SÜRÜCÜ + Row Actions */}
            <div
              className="px-[6px] py-[4px] border-b flex items-center justify-between gap-2"
              style={{
                backgroundColor: 'var(--bg-header)',
                borderColor: 'var(--border-strong)',
                color: 'var(--bg-header-text)',
              }}
            >
              <div className="min-w-0">
                <div className="font-mono-tabular text-xs font-bold tracking-wide">
                  {vehicle.plaka}
                </div>
                <div className="text-[10px] opacity-85 truncate">
                  {vehicle.surucu || 'Sürücü atanmadı'}
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onEditRow(vehicle)}
                  aria-label={`${vehicle.plaka} kartını düzenle`}
                  className="p-[2px] rounded-[2px] border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRow(vehicle)}
                  aria-label={`${vehicle.plaka} kartını sil`}
                  className="p-[2px] rounded-[2px] border border-red-400/40 text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Card Body: Dates + MÜSAİTLİK + NOT listed as rows */}
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {dates.map((isoDate) => {
                const val = (vehicle.entries[isoDate] ?? '').trim();
                const category = classifyShift(val);
                const cellTheme = getShiftCardColors(category);

                return (
                  <button
                    key={`${vehicle.plaka}-${isoDate}`}
                    type="button"
                    onClick={() => onEditCell(vehicle, isoDate)}
                    aria-label={`${vehicle.plaka} ${formatIsoToDisplay(isoDate)} kaydını düzenle`}
                    className="w-full px-[6px] py-[3px] flex items-center justify-between gap-3 text-left transition-opacity hover:opacity-90 cursor-pointer border-b"
                    style={{
                      backgroundColor: cellTheme.backgroundColor,
                      color: cellTheme.color,
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <span className="font-mono-tabular text-[11px] font-semibold shrink-0 opacity-90">
                      {formatIsoToDisplay(isoDate)}
                    </span>
                    <span className="text-[11px] font-medium text-right truncate">
                      {val || <span className="opacity-40 font-normal">Boş</span>}
                    </span>
                  </button>
                );
              })}

              {/* MÜSAİTLİK Row */}
              <button
                type="button"
                onClick={() => onEditAvailability(vehicle)}
                aria-label={`${vehicle.plaka} müsaitlik durumunu düzenle`}
                className="w-full px-[6px] py-[3px] flex items-center justify-between gap-3 text-left transition-opacity hover:opacity-90 cursor-pointer border-b"
                style={{
                  backgroundColor: availabilityColors.backgroundColor,
                  color: availabilityColors.color,
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span className="text-[11px] font-semibold shrink-0 opacity-90">MÜSAİTLİK</span>
                <span className="text-[11px] font-medium text-right truncate">
                  {availabilityVal || <span className="opacity-40 font-normal">Seçilmedi</span>}
                </span>
              </button>

              {/* NOT Row */}
              <button
                type="button"
                onClick={() => onEditNote(vehicle)}
                aria-label={`${vehicle.plaka} notunu düzenle`}
                className="w-full px-[6px] py-[3px] flex items-start justify-between gap-3 text-left transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span className="text-[11px] font-semibold shrink-0">NOT</span>
                <span className="text-[11px] text-right line-clamp-2 break-words">
                  {noteVal || <span className="opacity-40">Not yok</span>}
                </span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

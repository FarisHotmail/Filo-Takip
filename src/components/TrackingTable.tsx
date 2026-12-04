import { CalendarClock, Pencil, Trash2 } from 'lucide-react';
import type { RowStatus, ShiftCategory, VehicleRecord, ViewMode } from '../types/tracking';
import { formatIsoToDisplay } from '../utils/dateRules';
import { classifyShift } from '../utils/shiftClassifier';
import { AVAILABILITY_PRESETS } from './AvailabilityEditModal';

interface TrackingTableProps {
  dates: string[];
  vehicles: VehicleRecord[];
  totals: Record<string, number>;
  viewMode: Exclude<ViewMode, 'card'>;
  isUnlocked: boolean;
  canEditAvailability: boolean;
  onEditCell: (vehicle: VehicleRecord, isoDate: string) => void;
  onSelectAvailability: (vehicle: VehicleRecord, nextValue: string) => void;
  onEditAvailabilityManual: (vehicle: VehicleRecord) => void;
  onEditNote: (vehicle: VehicleRecord) => void;
  onEditRow: (vehicle: VehicleRecord) => void;
  onDeleteRow: (vehicle: VehicleRecord) => void;
  onEditDateColumn: (isoDate: string) => void;
  onDeleteDateColumn: (isoDate: string) => void;
}

function getRowCellStyle(durum: RowStatus): { backgroundColor: string; color: string } {
  switch (durum) {
    case 'priority':
      return { backgroundColor: 'var(--row-priority-bg)', color: 'var(--row-priority-text)' };
    case 'warning':
      return { backgroundColor: 'var(--row-warning-bg)', color: 'var(--row-warning-text)' };
    case 'inactive':
      return { backgroundColor: 'var(--row-inactive-bg)', color: 'var(--row-inactive-text)' };
    default:
      return { backgroundColor: 'var(--bg-sticky)', color: 'var(--text-primary)' };
  }
}

function getShiftCellStyle(category: ShiftCategory): {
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
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-muted)',
        borderColor: 'var(--border-subtle)',
      };
  }
}

export function TrackingTable({
  dates,
  vehicles,
  totals,
  viewMode,
  isUnlocked,
  canEditAvailability,
  onEditCell,
  onSelectAvailability,
  onEditAvailabilityManual,
  onEditNote,
  onEditRow,
  onDeleteRow,
  onEditDateColumn,
  onDeleteDateColumn,
}: TrackingTableProps) {
  const cellPad =
    viewMode === 'compact'
      ? 'px-[3px] py-0 text-[10px] leading-[1.2]'
      : viewMode === 'wide'
      ? 'px-[6px] py-[1.5px] text-xs leading-[1.25]'
      : 'px-[4px] py-[1px] text-[11px] leading-[1.25]';

  const headerPad =
    viewMode === 'compact'
      ? 'px-[3px] py-[1px] text-[10px] leading-[1.2]'
      : viewMode === 'wide'
      ? 'px-[6px] py-[3px] text-xs leading-[1.25]'
      : 'px-[4px] py-[2px] text-[11px] leading-[1.25]';

  const actionCellPad =
    viewMode === 'compact'
      ? 'px-[3px] py-0 leading-none'
      : viewMode === 'wide'
      ? 'px-[6px] py-[1px] leading-none'
      : 'px-[4px] py-0 leading-none';

  const actionIconSize = viewMode === 'wide' ? 'w-3 h-3' : 'w-2.5 h-2.5';

  const selectTextSize =
    viewMode === 'compact'
      ? 'text-[10px]'
      : viewMode === 'wide'
      ? 'text-xs'
      : 'text-[11px]';

  const plakaWidthClass =
    viewMode === 'compact'
      ? 'w-[67px] min-w-[67px] max-w-[67px]'
      : viewMode === 'wide'
      ? 'w-[78px] min-w-[78px] max-w-[78px]'
      : 'w-[72px] min-w-[72px] max-w-[72px]';

  const driverColClass =
    viewMode === 'compact'
      ? 'md:left-[67px] w-[128px] min-w-[128px] max-w-[165px]'
      : viewMode === 'wide'
      ? 'md:left-[78px] w-[150px] min-w-[150px] max-w-[194px]'
      : 'md:left-[72px] w-[136px] min-w-[136px] max-w-[176px]';

  return (
    <div
      className="border rounded-[4px] overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
      }}
    >
      <div className="overflow-x-auto grid-scroll">
        <table
          className="w-full border-collapse text-left"
          data-testid="tracking-table"
        >
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--bg-header)',
                color: 'var(--bg-header-text)',
              }}
            >
              {/* Fixed Sticky PLAKA Column */}
              <th
                scope="col"
                className={`sticky left-0 z-30 font-mono-tabular font-semibold tracking-wide border-r border-b whitespace-nowrap ${plakaWidthClass} ${headerPad}`}
                style={{
                  backgroundColor: 'var(--bg-header)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                PLAKA
              </th>

              {/* Fixed SÜRÜCÜ Column */}
              <th
                scope="col"
                className={`md:sticky z-20 font-semibold tracking-wide border-r border-b whitespace-nowrap ${driverColClass} ${headerPad}`}
                style={{
                  backgroundColor: 'var(--bg-header)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                SÜRÜCÜ
              </th>

              {/* Up to 4 Chronological Date Columns */}
              {dates.map((isoDate) => (
                <th
                  key={isoDate}
                  scope="col"
                  className={`font-medium border-r border-b min-w-[190px] whitespace-nowrap ${headerPad}`}
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular font-semibold">
                      {formatIsoToDisplay(isoDate)}{' '}
                      <span className="font-normal opacity-85">
                        (Toplam : {totals[isoDate] ?? 0})
                      </span>
                    </span>
                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditDateColumn(isoDate)}
                        aria-label={`${formatIsoToDisplay(isoDate)} tarihini düzenle`}
                        title="Tarih başlığını değiştir"
                        className="p-[1px] rounded-[2px] opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <CalendarClock className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDateColumn(isoDate)}
                        aria-label={`${formatIsoToDisplay(isoDate)} sütununu sil`}
                        title="Tarih sütununu sil"
                        className="p-[1px] rounded-[2px] opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </th>
              ))}

              {/* MÜSAİTLİK Column (after last date column) */}
              <th
                scope="col"
                className={`font-semibold tracking-wide border-r border-b min-w-[156px] whitespace-nowrap ${headerPad}`}
                style={{ borderColor: 'var(--border-strong)' }}
              >
                MÜSAİTLİK
              </th>

              {/* NOT Column (between MÜSAİTLİK and İŞLEM) */}
              <th
                scope="col"
                className={`font-semibold tracking-wide border-r border-b min-w-[180px] whitespace-nowrap ${headerPad}`}
                style={{ borderColor: 'var(--border-strong)' }}
              >
                NOT
              </th>

              {/* Row Actions Column */}
              <th
                scope="col"
                className={`font-semibold border-b w-[84px] text-center whitespace-nowrap ${headerPad}`}
                style={{ borderColor: 'var(--border-strong)' }}
              >
                İŞLEM
              </th>
            </tr>
          </thead>

          <tbody>
            {vehicles.map((vehicle) => {
              const rowStyle = getRowCellStyle(vehicle.durum);
              const availabilityVal = (vehicle.musaitlik ?? '').trim();
              const availabilityTheme = getShiftCellStyle(classifyShift(availabilityVal));
              const isPresetAvailability = (AVAILABILITY_PRESETS as readonly string[]).includes(
                availabilityVal
              );
              const noteVal = (vehicle.not ?? '').trim();

              return (
                <tr
                  key={vehicle.plaka}
                  className="group transition-colors"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {/* Sticky PLAKA Cell */}
                  <th
                    scope="row"
                    className={`sticky left-0 z-20 font-mono-tabular font-semibold border-r border-b truncate whitespace-nowrap ${plakaWidthClass} ${cellPad}`}
                    style={{
                      backgroundColor: rowStyle.backgroundColor,
                      color: rowStyle.color,
                      borderColor: 'var(--border-subtle)',
                    }}
                    title={vehicle.plaka}
                  >
                    {vehicle.plaka}
                  </th>

                  {/* SÜRÜCÜ Cell */}
                  <td
                    className={`md:sticky z-10 font-medium border-r border-b truncate whitespace-nowrap ${driverColClass} ${cellPad}`}
                    style={{
                      backgroundColor: rowStyle.backgroundColor,
                      color: rowStyle.color,
                      borderColor: 'var(--border-subtle)',
                    }}
                    title={vehicle.surucu || 'Sürücü atanmadı'}
                  >
                    {vehicle.surucu || (
                      <span className="opacity-45 font-normal">—</span>
                    )}
                  </td>

                  {/* Date Entry Cells */}
                  {dates.map((isoDate) => {
                    const val = (vehicle.entries[isoDate] ?? '').trim();
                    const category = classifyShift(val);
                    const cellTheme = getShiftCellStyle(category);

                    return (
                      <td
                        key={`${vehicle.plaka}-${isoDate}`}
                        className="border-r border-b p-0 align-middle"
                        style={{
                          backgroundColor: cellTheme.backgroundColor,
                          color: cellTheme.color,
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onEditCell(vehicle, isoDate)}
                          aria-label={`${vehicle.plaka} ${formatIsoToDisplay(isoDate)} kaydını düzenle`}
                          className={`w-full h-full text-left font-medium transition-opacity hover:opacity-85 cursor-pointer block ${cellPad}`}
                          title={
                            isUnlocked
                              ? 'Düzenlemek için tıklayın'
                              : 'Düzenlemek için kilidi açın'
                          }
                        >
                          {val ? (
                            <span className="block truncate max-w-[320px]">{val}</span>
                          ) : (
                            <span className="block select-none">&nbsp;</span>
                          )}
                        </button>
                      </td>
                    );
                  })}

                  {/* MÜSAİTLİK Cell */}
                  <td
                    className="border-r border-b p-0 align-middle"
                    style={{
                      backgroundColor: availabilityTheme.backgroundColor,
                      color: availabilityTheme.color,
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {canEditAvailability ? (
                      <div className="flex items-center justify-between gap-1 px-[2px] py-0">
                        <select
                          aria-label={`${vehicle.plaka} müsaitlik seçimi`}
                          value={
                            availabilityVal === ''
                              ? ''
                              : isPresetAvailability
                              ? availabilityVal
                              : '__CUSTOM_VALUE__'
                          }
                          onChange={(e) => {
                            const next = e.target.value;
                            if (next === '__MANUAL__') {
                              onEditAvailabilityManual(vehicle);
                            } else if (next !== '__CUSTOM_VALUE__') {
                              onSelectAvailability(vehicle, next);
                            }
                          }}
                          className={`w-full min-w-[110px] bg-transparent ${selectTextSize} leading-tight font-medium outline-none cursor-pointer py-0`}
                          style={{ color: availabilityTheme.color }}
                        >
                          <option
                            value=""
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            — Seçin —
                          </option>
                          {AVAILABILITY_PRESETS.map((preset) => (
                            <option
                              key={preset}
                              value={preset}
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {preset}
                            </option>
                          ))}
                          {!isPresetAvailability && availabilityVal !== '' && (
                            <option
                              value="__CUSTOM_VALUE__"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {availabilityVal}
                            </option>
                          )}
                          <option
                            value="__MANUAL__"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            Elle Yaz...
                          </option>
                        </select>
                        <button
                          type="button"
                          onClick={() => onEditAvailabilityManual(vehicle)}
                          aria-label={`${vehicle.plaka} müsaitlik elle yaz`}
                          title="Elle yaz"
                          className="p-[1px] rounded-[2px] opacity-65 hover:opacity-100 cursor-pointer shrink-0"
                        >
                          <Pencil className="w-2.5 h-2.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEditAvailabilityManual(vehicle)}
                        aria-label={`${vehicle.plaka} müsaitlik durumunu düzenle`}
                        className={`w-full h-full text-left font-medium transition-opacity hover:opacity-85 cursor-pointer block ${cellPad}`}
                        title={
                          isUnlocked
                            ? 'MÜSAİTLİK değişikliği yalnızca ENLOG parolası ile yapılabilir'
                            : 'Düzenlemek için ENLOG parolası ile kilidi açın'
                        }
                      >
                        {availabilityVal ? (
                          <span className="block truncate max-w-[180px]">{availabilityVal}</span>
                        ) : (
                          <span className="block select-none">&nbsp;</span>
                        )}
                      </button>
                    )}
                  </td>

                  {/* NOT Cell */}
                  <td
                    className="border-r border-b p-0 align-middle"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-secondary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onEditNote(vehicle)}
                      aria-label={`${vehicle.plaka} notunu düzenle`}
                      className={`w-full h-full text-left transition-opacity hover:opacity-85 cursor-pointer block ${cellPad}`}
                      title={noteVal || (isUnlocked ? 'Not eklemek için tıklayın' : 'Düzenlemek için kilidi açın')}
                    >
                      {noteVal ? (
                        <span className="block truncate max-w-[220px]">{noteVal}</span>
                      ) : (
                        <span className="block select-none">&nbsp;</span>
                      )}
                    </button>
                  </td>

                  {/* Row Actions */}
                  <td
                    className={`border-b text-center whitespace-nowrap ${actionCellPad}`}
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditRow(vehicle)}
                        aria-label={`${vehicle.plaka} satırını düzenle`}
                        title="Satırı düzenle"
                        className="p-[1px] rounded-[2px] border transition-colors cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <Pencil className={actionIconSize} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRow(vehicle)}
                        aria-label={`${vehicle.plaka} satırını sil`}
                        title="Satırı sil"
                        className="p-[1px] rounded-[2px] border transition-colors cursor-pointer"
                        style={{
                          backgroundColor: 'var(--danger-bg)',
                          borderColor: 'var(--danger-border)',
                          color: 'var(--danger-text)',
                        }}
                      >
                        <Trash2 className={actionIconSize} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

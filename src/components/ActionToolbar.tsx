import { CalendarPlus, Download, FileSpreadsheet, History, Plus } from 'lucide-react';
import { MAX_DATE_COLUMNS } from '../utils/dateRules';

interface ActionToolbarProps {
  vehicleCount: number;
  dateCount: number;
  isUnlocked: boolean;
  onAddVehicle: () => void;
  onAddDateColumn: () => void;
  onOpenImport: () => void;
  onDownloadTemplate: () => void;
  onOpenActivityLog: () => void;
}

export function ActionToolbar({
  vehicleCount,
  dateCount,
  isUnlocked,
  onAddVehicle,
  onAddDateColumn,
  onOpenImport,
  onDownloadTemplate,
  onOpenActivityLog,
}: ActionToolbarProps) {
  return (
    <section
      aria-label="Tablo İşlemleri"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-[5px] sm:px-[6px] py-[4px] border rounded-[4px]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Quiet unboxed metadata summary */}
      <div
        className="flex flex-wrap items-center gap-2 text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        <span className="font-mono-tabular font-medium" style={{ color: 'var(--text-primary)' }}>
          {vehicleCount} Araç
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono-tabular">
          {dateCount} / {MAX_DATE_COLUMNS} Tarih Sütunu
        </span>
        <span aria-hidden="true">·</span>
        <span>{isUnlocked ? 'Düzenleme Yetkisi Aktif' : 'Salt Okunur Görünüm'}</span>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onAddVehicle}
          className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-fg)',
          }}
        >
          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Araç Ekle</span>
        </button>

        <button
          type="button"
          onClick={onAddDateColumn}
          className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <CalendarPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Tarih Sütunu Ekle</span>
        </button>

        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>İçe Aktar / Yapıştır</span>
        </button>

        <button
          type="button"
          onClick={onDownloadTemplate}
          className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Örnek Şablon İndir (.xlsx)</span>
        </button>

        <button
          type="button"
          onClick={onOpenActivityLog}
          className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Son İşlemler</span>
        </button>
      </div>
    </section>
  );
}

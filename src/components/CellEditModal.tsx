import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { VehicleRecord } from '../types/tracking';
import { formatIsoToDisplay } from '../utils/dateRules';

interface CellEditModalProps {
  open: boolean;
  vehicle: VehicleRecord | null;
  isoDate: string | null;
  onSave: (vehicle: VehicleRecord, isoDate: string, value: string) => Promise<void>;
  onClose: () => void;
}

export function CellEditModal({
  open,
  vehicle,
  isoDate,
  onSave,
  onClose,
}: CellEditModalProps) {
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && vehicle && isoDate) {
      setValue(vehicle.entries[isoDate] ?? '');
      setSaving(false);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open, vehicle, isoDate]);

  if (!open || !vehicle || !isoDate) return null;

  const appendShift = (shiftWord: 'SABAH' | 'AKŞAM' | 'GECE') => {
    const clean = value
      .replace(/\b(SABAH|AKŞAM|AKSAM|GECE)\b/gi, '')
      .trim();
    setValue(clean ? `${clean} ${shiftWord}` : shiftWord);
    inputRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(vehicle, isoDate, value.trim().toLocaleUpperCase('tr-TR').slice(0, 160));
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[6px] bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cell-edit-title"
    >
      <div
        className="w-full max-w-md border rounded-[4px] shadow-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="px-[6px] py-[5px] border-b flex items-center justify-between"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="min-w-0">
            <h2
              id="cell-edit-title"
              className="text-xs font-semibold truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="font-mono-tabular">{vehicle.plaka}</span> ·{' '}
              <span className="font-mono-tabular">{formatIsoToDisplay(isoDate)}</span>
            </h2>
            <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
              {vehicle.surucu || 'Sürücü atanmadı'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Hücre düzenlemeyi kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-[6px] space-y-3.5">
          <div>
            <label
              htmlFor="cell-route-input"
              className="block text-[11px] font-medium mb-[2px]"
              style={{ color: 'var(--text-primary)' }}
            >
              Sefer / Rota Metni
            </label>
            <input
              ref={inputRef}
              id="cell-route-input"
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Örn: KAYSERİ SABAH veya boş bırakın"
              maxLength={160}
              className="w-full px-[5px] py-[3px] text-[11px] border rounded-[2px] outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Vardiya Ekle:
            </span>
            <button
              type="button"
              onClick={() => appendShift('SABAH')}
              className="px-[3px] py-[2px] text-[10px] font-medium border rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--shift-sabah-bg)',
                borderColor: 'var(--shift-sabah-border)',
                color: 'var(--shift-sabah-text)',
              }}
            >
              SABAH
            </button>
            <button
              type="button"
              onClick={() => appendShift('AKŞAM')}
              className="px-[3px] py-[2px] text-[10px] font-medium border rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--shift-aksam-bg)',
                borderColor: 'var(--shift-aksam-border)',
                color: 'var(--shift-aksam-text)',
              }}
            >
              AKŞAM
            </button>
            <button
              type="button"
              onClick={() => appendShift('GECE')}
              className="px-[3px] py-[2px] text-[10px] font-medium border rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--shift-gece-bg)',
                borderColor: 'var(--shift-gece-border)',
                color: 'var(--shift-gece-text)',
              }}
            >
              GECE
            </button>
            <button
              type="button"
              onClick={() => setValue('')}
              className="px-[3px] py-[2px] text-[10px] font-medium border rounded-[2px] cursor-pointer ml-auto"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              Temizle
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-[2px]">
            <button
              type="button"
              onClick={onClose}
              className="px-[5px] py-[2px] text-[11px] font-medium border rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-[6px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              {saving ? 'Kaydediliyor...' : 'Güncelle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

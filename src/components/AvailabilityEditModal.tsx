import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { VehicleRecord } from '../types/tracking';

export const AVAILABILITY_PRESETS = [
  'AKŞAM',
  'GECE',
  'SABAH',
  'AKŞAM-GECE-SABAH',
  'GECE-SABAH',
  'PAZAR',
  'PAZARTESİ',
  'AKŞAM-PAZAR-PAZARTESİ',
  'PAZAR-PAZARTESİ',
  'YOLDA',
  'ARIZALI',
  'BAKIMDA',
  'MUAYENEDE',
  'RAPORLU',
  'İZİNLİ',
] as const;

interface AvailabilityEditModalProps {
  open: boolean;
  vehicle: VehicleRecord | null;
  onSave: (vehicle: VehicleRecord, value: string) => Promise<void>;
  onClose: () => void;
}

export function AvailabilityEditModal({
  open,
  vehicle,
  onSave,
  onClose,
}: AvailabilityEditModalProps) {
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && vehicle) {
      setValue(vehicle.musaitlik ?? '');
      setSaving(false);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open, vehicle]);

  if (!open || !vehicle) return null;

  const isPreset = (AVAILABILITY_PRESETS as readonly string[]).includes(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(vehicle, value.trim().toLocaleUpperCase('tr-TR').slice(0, 80));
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
      aria-labelledby="availability-modal-title"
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
              id="availability-modal-title"
              className="text-xs font-semibold truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="font-mono-tabular">{vehicle.plaka}</span> · MÜSAİTLİK
            </h2>
            <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
              {vehicle.surucu || 'Sürücü atanmadı'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Müsaitlik penceresini kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-[6px] space-y-3.5">
          <div>
            <label
              htmlFor="availability-preset-select"
              className="block text-[11px] font-medium mb-[2px]"
              style={{ color: 'var(--text-primary)' }}
            >
              Hazır Müsaitlik Seçimi
            </label>
            <select
              id="availability-preset-select"
              value={isPreset ? value : value === '' ? '' : '__CUSTOM__'}
              onChange={(e) => {
                const selected = e.target.value;
                if (selected !== '__CUSTOM__') {
                  setValue(selected);
                } else {
                  inputRef.current?.focus();
                }
              }}
              className="w-full px-[4px] py-[3px] text-[11px] border rounded-[2px] outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="">Seçiniz / Boş</option>
              {AVAILABILITY_PRESETS.map((preset) => (
                <option key={preset} value={preset}>
                  {preset}
                </option>
              ))}
              {!isPreset && value !== '' && (
                <option value="__CUSTOM__">Özel Metin</option>
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="availability-manual-input"
              className="block text-[11px] font-medium mb-[2px]"
              style={{ color: 'var(--text-primary)' }}
            >
              Veya Elle Yazın
            </label>
            <input
              ref={inputRef}
              id="availability-manual-input"
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Örn: AKŞAM, GECE, SABAH veya özel durum"
              maxLength={80}
              className="w-full px-[5px] py-[3px] text-[11px] border rounded-[2px] outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="flex items-center justify-between pt-[2px]">
            <button
              type="button"
              onClick={() => setValue('')}
              className="px-[4px] py-[2px] text-[11px] font-medium border rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              Temizle
            </button>

            <div className="flex items-center gap-2">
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
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

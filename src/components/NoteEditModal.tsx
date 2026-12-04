import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { VehicleRecord } from '../types/tracking';

const MAX_NOTE_LENGTH = 500;

interface NoteEditModalProps {
  open: boolean;
  vehicle: VehicleRecord | null;
  onSave: (vehicle: VehicleRecord, noteValue: string) => Promise<void>;
  onClose: () => void;
}

export function NoteEditModal({
  open,
  vehicle,
  onSave,
  onClose,
}: NoteEditModalProps) {
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open && vehicle) {
      setValue((vehicle.not ?? '').slice(0, MAX_NOTE_LENGTH));
      setSaving(false);
      setTimeout(() => textareaRef.current?.focus(), 40);
    }
  }, [open, vehicle]);

  if (!open || !vehicle) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(vehicle, value.trim().slice(0, MAX_NOTE_LENGTH));
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
    >
      <div
        className="w-full max-w-md border rounded-[4px] shadow-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="px-4 py-3 border-b flex items-center justify-between"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="min-w-0">
            <h2
              id="note-modal-title"
              className="text-sm font-semibold truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="font-mono-tabular">{vehicle.plaka}</span> · NOT
            </h2>
            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
              {vehicle.surucu || 'Sürücü atanmadı'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Not penceresini kapat"
            className="p-1 rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="vehicle-note-textarea"
                className="block text-xs font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Araç / Sürücü Notu
              </label>
              <span
                className="font-mono-tabular text-[11px]"
                style={{
                  color: value.length >= MAX_NOTE_LENGTH ? 'var(--warning)' : 'var(--text-muted)',
                }}
              >
                {value.length} / {MAX_NOTE_LENGTH}
              </span>
            </div>
            <textarea
              ref={textareaRef}
              id="vehicle-note-textarea"
              value={value}
              onChange={(e) => setValue(e.target.value.slice(0, MAX_NOTE_LENGTH))}
              maxLength={MAX_NOTE_LENGTH}
              rows={5}
              placeholder="Araç veya sürücü hakkında not girin (en fazla 500 karakter)"
              className="w-full px-3 py-2 text-xs border rounded-[2px] outline-none resize-y"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setValue('')}
              className="px-2.5 py-1.5 text-xs font-medium border rounded-[2px] cursor-pointer"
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
                className="px-3 py-1.5 text-xs font-medium border rounded-[2px] cursor-pointer"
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
                className="px-3.5 py-1.5 text-xs font-medium rounded-[2px] cursor-pointer disabled:opacity-50"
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

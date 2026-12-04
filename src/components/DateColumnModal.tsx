import { useEffect, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { formatIsoToDisplay, normalizeDateToIso } from '../utils/dateRules';

interface DateColumnModalProps {
  open: boolean;
  mode: 'add' | 'rename';
  initialIsoDate: string | null;
  existingDates: string[];
  onSubmitDate: (targetIsoDate: string) => void;
  onClose: () => void;
}

export function DateColumnModal({
  open,
  mode,
  initialIsoDate,
  existingDates,
  onSubmitDate,
  onClose,
}: DateColumnModalProps) {
  const [dateInput, setDateInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (mode === 'rename' && initialIsoDate) {
      setDateInput(initialIsoDate);
    } else {
      // Suggest next day after latest date
      const latest = existingDates[existingDates.length - 1];
      if (latest) {
        const dt = new Date(`${latest}T00:00:00Z`);
        dt.setUTCDate(dt.getUTCDate() + 1);
        setDateInput(dt.toISOString().slice(0, 10));
      } else {
        setDateInput(new Date().toISOString().slice(0, 10));
      }
    }
    setError('');
  }, [open, mode, initialIsoDate, existingDates]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeDateToIso(dateInput);
    if (!normalized) {
      setError('Geçerli bir tarih seçin (YYYY-MM-DD veya GG.AA.YYYY).');
      return;
    }

    if (mode === 'add' && existingDates.includes(normalized)) {
      setError(`${formatIsoToDisplay(normalized)} tarihi tabloda zaten mevcut.`);
      return;
    }

    if (
      mode === 'rename' &&
      normalized !== initialIsoDate &&
      existingDates.includes(normalized)
    ) {
      setError(`${formatIsoToDisplay(normalized)} tarihi başka bir sütunda zaten tanımlı.`);
      return;
    }

    onSubmitDate(normalized);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[6px] bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="date-col-modal-title"
    >
      <div
        className="w-full max-w-sm border rounded-[4px] shadow-xl overflow-hidden"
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
          <div className="flex items-center gap-2">
            <Calendar
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
            <h2
              id="date-col-modal-title"
              className="text-xs font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {mode === 'add' ? 'Yeni Tarih Sütunu Ekle' : 'Tarih Sütununu Düzenle'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tarih penceresini kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-[6px] space-y-3.5">
          <div>
            <label
              htmlFor="date-column-input"
              className="block text-[11px] font-medium mb-[2px]"
              style={{ color: 'var(--text-primary)' }}
            >
              Tarih (Arka planda YYYY-MM-DD, tabloda GG.AA.YYYY)
            </label>
            <input
              id="date-column-input"
              type="date"
              value={dateInput}
              onChange={(e) => {
                setDateInput(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-[5px] py-[3px] text-[11px] font-mono-tabular border rounded-[2px] outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: error ? 'var(--danger)' : 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
            {error && (
              <p
                role="alert"
                className="mt-[2px] text-[10px] font-medium"
                style={{ color: 'var(--danger)' }}
              >
                {error}
              </p>
            )}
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
              className="px-[6px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              {mode === 'add' ? 'Devam Et' : 'Tarihi Güncelle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

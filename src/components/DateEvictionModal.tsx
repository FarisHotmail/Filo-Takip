import { AlertTriangle, X } from 'lucide-react';
import type { DateEvictionPlan } from '../types/tracking';
import { formatIsoToDisplay } from '../utils/dateRules';

interface DateEvictionModalProps {
  open: boolean;
  plan: DateEvictionPlan | null;
  incomingDates: string[];
  onConfirm: () => void;
  onCancel: () => void;
}

export function DateEvictionModal({
  open,
  plan,
  incomingDates,
  onConfirm,
  onCancel,
}: DateEvictionModalProps) {
  if (!open || !plan || !plan.requiresConfirmation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[6px] bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eviction-modal-title"
    >
      <div
        className="w-full max-w-md border rounded-[4px] shadow-xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--danger-border)',
        }}
      >
        <div
          className="px-[6px] py-[5px] border-b flex items-center justify-between"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2 id="eviction-modal-title" className="text-xs font-semibold">
              4 Tarih Sütunu Sınırı — Kalıcı Silme Onayı
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Onay penceresini kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-[6px] space-y-3.5 text-[11px]">
          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Tabloda aynı anda en fazla <strong className="font-semibold">4 tarih sütunu</strong>{' '}
            bulunabilir. Yeni tarih (
            <span className="font-mono-tabular font-semibold" style={{ color: 'var(--text-primary)' }}>
              {incomingDates.map((d) => formatIsoToDisplay(d)).join(', ')}
            </span>
            ) eklendiğinde aşağıdaki en eski tarih sütunu ve altındaki tüm veriler{' '}
            <strong style={{ color: 'var(--danger)' }}>kalıcı olarak silinecektir</strong>:
          </p>

          <div
            className="border rounded-[2px] divide-y"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--danger-border)',
            }}
          >
            {plan.evictedDates.map((item) => (
              <div
                key={item.isoDate}
                className="px-[5px] py-[3px] flex items-center justify-between"
              >
                <span
                  className="font-mono-tabular text-xs font-bold"
                  style={{ color: 'var(--danger)' }}
                >
                  {item.displayDate}
                </span>
                <span
                  className="font-mono-tabular text-[10px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.nonEmptyCount} dolu sefer kaydı silinecek
                </span>
              </div>
            ))}
          </div>

          <div
            className="px-[5px] py-[3px] border rounded-[2px]"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            Yeni kronolojik sıralama:{' '}
            <span
              className="font-mono-tabular font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              {plan.finalDates.map((d) => formatIsoToDisplay(d)).join(' · ')}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-[2px]">
            <button
              type="button"
              onClick={onCancel}
              className="px-[5px] py-[2px] text-[11px] font-medium border rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              İptal Et
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-[6px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--danger)',
                color: '#ffffff',
              }}
            >
              Onayla ve Eski Tarihi Sil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

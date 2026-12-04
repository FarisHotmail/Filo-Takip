import { History, Trash2, X } from 'lucide-react';
import { ACTIVITY_LOG_LIMIT } from '../services/firebaseBoard';
import type { ActivityAction, ActivityLogRecord } from '../types/tracking';

interface ActivityLogModalProps {
  open: boolean;
  logs: ActivityLogRecord[];
  onClearAll: () => void;
  onClose: () => void;
}

const ACTION_LABELS: Record<ActivityAction, string> = {
  create_row: 'Araç Eklendi',
  update_row: 'Satır Güncellendi',
  delete_row: 'Araç Silindi',
  update_cell: 'Sefer Hücresi',
  update_availability: 'Müsaitlik',
  update_note: 'Not Güncellendi',
  add_date: 'Tarih Eklendi',
  rename_date: 'Tarih Değişti',
  delete_date: 'Tarih Silindi',
  bulk_import: 'Toplu İçe Aktarma',
};

function formatLogTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, '0');
  const min = String(dt.getMinutes()).padStart(2, '0');
  const ss = String(dt.getSeconds()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} ${hh}:${min}:${ss}`;
}

export function ActivityLogModal({ open, logs, onClearAll, onClose }: ActivityLogModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[6px] bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-log-title"
    >
      <div
        className="w-full max-w-xl border rounded-[4px] shadow-xl overflow-hidden max-h-[82vh] flex flex-col"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="px-[6px] py-[5px] border-b flex items-center justify-between shrink-0"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2">
            <History
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
            <h2
              id="activity-log-title"
              className="text-xs font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Son İşlemler
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Son işlemler penceresini kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {logs.length === 0 ? (
            <div className="p-[13px] text-center text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Henüz kaydedilmiş bir veri değişikliği bulunmuyor.
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="px-[6px] py-[4px] flex flex-col gap-1 border-b last:border-b-0"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="font-mono-tabular font-semibold px-[2px] py-[1px] text-[10px] rounded-[2px] border shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--accent)',
                      }}
                    >
                      {log.actor}
                    </span>
                    <span
                      className="font-mono-tabular font-semibold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {log.target}
                    </span>
                    <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                      ·
                    </span>
                    <span className="text-[10px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {ACTION_LABELS[log.action] ?? log.action}
                    </span>
                  </div>
                  <span
                    className="font-mono-tabular text-[10px] shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {formatLogTimestamp(log.createdAt)}
                  </span>
                </div>
                {log.detail && (
                  <p
                    className="text-[10px] leading-snug break-words"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {log.detail}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        <div
          className="px-[6px] py-[4px] border-t flex items-center justify-between gap-2 text-[10px] shrink-0"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <span className="font-mono-tabular">
            Son {logs.length} / {ACTIVITY_LOG_LIMIT} işlem kronolojik listelenir
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClearAll}
              disabled={logs.length === 0}
              data-testid="clear-activity-logs-btn"
              className="inline-flex items-center gap-1 px-[5px] py-[2px] text-[11px] font-medium border rounded-[2px] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-text)',
              }}
            >
              <Trash2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Tüm İşlemleri Sil</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-[5px] py-[2px] text-[11px] font-medium border rounded-[2px] cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              Kapat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import type { EditActor } from '../types/tracking';
import { resolveEditActor } from '../utils/authLock';

interface PinModalProps {
  open: boolean;
  requiredActor?: EditActor | null;
  onSuccess: (actor: EditActor) => void;
  onCancel: () => void;
}

export function PinModal({ open, requiredActor = null, onSuccess, onCancel }: PinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setPin('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const actor = resolveEditActor(pin);
    if (!actor) {
      setError('Geçersiz parola. Lütfen yetkili düzenleme parolasını girin.');
      return;
    }
    if (requiredActor && actor !== requiredActor) {
      setError(`Bu işlem yalnızca ${requiredActor} parolası ile yapılabilir.`);
      return;
    }
    setError('');
    onSuccess(actor);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-[6px] bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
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
            <KeyRound
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
            <h2
              id="pin-modal-title"
              className="text-xs font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Düzenleme Kilidi Doğrulaması
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Kilit penceresini kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-[6px] space-y-3.5">
          <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {requiredActor
              ? `MÜSAİTLİK sütununda değişiklik yapmak için yalnızca "${requiredActor}" parolası gereklidir.`
              : 'Kazara veri değişikliğini önlemek için tablo salt-okunur moddadır. Ekleme, silme, güncelleme veya içe aktarma için yetkili parolayı girin.'}
          </p>

          <div>
            <label
              htmlFor="edit-pin-input"
              className="block text-[11px] font-medium mb-[2px]"
              style={{ color: 'var(--text-primary)' }}
            >
              Düzenleme Parolası
            </label>
            <input
              ref={inputRef}
              id="edit-pin-input"
              type="password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="Parolayı girin"
              autoComplete="off"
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
              onClick={onCancel}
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
              Kilidi Aç
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

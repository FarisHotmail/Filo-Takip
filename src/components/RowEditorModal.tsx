import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { RowStatus, VehicleRecord } from '../types/tracking';
import { formatIsoToDisplay } from '../utils/dateRules';
import { isValidPlate, normalizePlate } from '../utils/importExport';
import { AVAILABILITY_PRESETS } from './AvailabilityEditModal';

const MAX_NOTE_LENGTH = 500;

interface RowEditorModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialVehicle: VehicleRecord | null;
  dates: string[];
  existingPlates: string[];
  canEditAvailability: boolean;
  onSave: (vehicle: VehicleRecord, previousPlaka?: string) => Promise<void>;
  onClose: () => void;
}

const STATUS_LABELS: Array<{ value: RowStatus; label: string }> = [
  { value: 'normal', label: 'Standart' },
  { value: 'priority', label: 'Öncelikli / Sarı' },
  { value: 'warning', label: 'Uyarı / Kırmızı' },
  { value: 'inactive', label: 'Bölge Grubu / Yeşil' },
];

export function RowEditorModal({
  open,
  mode,
  initialVehicle,
  dates,
  existingPlates,
  canEditAvailability,
  onSave,
  onClose,
}: RowEditorModalProps) {
  const [plaka, setPlaka] = useState('');
  const [surucu, setSurucu] = useState('');
  const [durum, setDurum] = useState<RowStatus>('normal');
  const [entries, setEntries] = useState<Record<string, string>>({});
  const [musaitlik, setMusaitlik] = useState('');
  const [not, setNot] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialVehicle) {
      setPlaka(initialVehicle.plaka);
      setSurucu(initialVehicle.surucu);
      setDurum(initialVehicle.durum);
      setEntries({ ...initialVehicle.entries });
      setMusaitlik(initialVehicle.musaitlik ?? '');
      setNot((initialVehicle.not ?? '').slice(0, MAX_NOTE_LENGTH));
    } else {
      setPlaka('');
      setSurucu('');
      setDurum('normal');
      setEntries({});
      setMusaitlik('');
      setNot('');
    }
    setError('');
    setSubmitting(false);
  }, [open, mode, initialVehicle]);

  if (!open) return null;

  const isPresetAvailability = (AVAILABILITY_PRESETS as readonly string[]).includes(musaitlik);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPlate = normalizePlate(plaka);
    if (!isValidPlate(cleanPlate)) {
      setError('Geçerli bir plaka girin (2-16 karakter, sadece harf ve rakam, örn: 35BAB828).');
      return;
    }

    const previousPlaka = mode === 'edit' ? initialVehicle?.plaka : undefined;
    if (cleanPlate !== previousPlaka && existingPlates.includes(cleanPlate)) {
      setError(`${cleanPlate} plakası tabloda zaten mevcut.`);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const cleanedEntries: Record<string, string> = {};
      for (const d of dates) {
        const val = (entries[d] ?? '').trim().slice(0, 160);
        if (val.length > 0) cleanedEntries[d] = val;
      }

      const safeMusaitlik = canEditAvailability
        ? musaitlik.trim().toLocaleUpperCase('tr-TR').slice(0, 80)
        : (initialVehicle?.musaitlik ?? '').trim().toLocaleUpperCase('tr-TR').slice(0, 80);

      const payload: VehicleRecord = {
        plaka: cleanPlate,
        surucu: surucu.trim().toLocaleUpperCase('tr-TR').slice(0, 80),
        durum,
        order: initialVehicle?.order ?? existingPlates.length,
        entries: cleanedEntries,
        musaitlik: safeMusaitlik,
        not: not.trim().slice(0, MAX_NOTE_LENGTH),
        updatedAt: new Date().toISOString(),
      };
      await onSave(payload, previousPlaka);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kayıt sırasında bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[6px] bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="row-editor-title"
    >
      <div
        className="w-full max-w-lg border rounded-[4px] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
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
          <h2
            id="row-editor-title"
            className="text-xs font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {mode === 'create' ? 'Yeni Araç / Satır Ekle' : `${initialVehicle?.plaka} Satırını Düzenle`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Satır düzenleme penceresini kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-[6px] space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="row-plaka"
                className="block text-[11px] font-medium mb-[2px]"
                style={{ color: 'var(--text-primary)' }}
              >
                PLAKA *
              </label>
              <input
                id="row-plaka"
                type="text"
                value={plaka}
                onChange={(e) => setPlaka(e.target.value.toUpperCase())}
                placeholder="35BAB828"
                maxLength={16}
                className="w-full px-[4px] py-[2px] text-[11px] font-mono-tabular uppercase border rounded-[2px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="row-durum"
                className="block text-[11px] font-medium mb-[2px]"
                style={{ color: 'var(--text-primary)' }}
              >
                Satır Vurgusu
              </label>
              <select
                id="row-durum"
                value={durum}
                onChange={(e) => setDurum(e.target.value as RowStatus)}
                className="w-full px-[4px] py-[2px] text-[11px] border rounded-[2px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {STATUS_LABELS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="row-surucu"
              className="block text-[11px] font-medium mb-[2px]"
              style={{ color: 'var(--text-primary)' }}
            >
              SÜRÜCÜ
            </label>
            <input
              id="row-surucu"
              type="text"
              value={surucu}
              onChange={(e) => setSurucu(e.target.value)}
              placeholder="Örn: YUSUF KÖROĞLU"
              maxLength={80}
              className="w-full px-[4px] py-[2px] text-[11px] border rounded-[2px] outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {dates.length > 0 && (
            <div className="space-y-2.5 pt-[2px]">
              <div
                className="text-[11px] font-semibold border-b pb-[2px]"
                style={{
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                Tarih Sütunu Sefer Kayıtları
              </div>
              {dates.map((isoDate) => (
                <div key={isoDate}>
                  <label
                    htmlFor={`row-entry-${isoDate}`}
                    className="block text-[11px] font-mono-tabular font-medium mb-[2px]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {formatIsoToDisplay(isoDate)}
                  </label>
                  <input
                    id={`row-entry-${isoDate}`}
                    type="text"
                    value={entries[isoDate] ?? ''}
                    onChange={(e) =>
                      setEntries((prev) => ({
                        ...prev,
                        [isoDate]: e.target.value,
                      }))
                    }
                    placeholder="Örn: VAN GECE / KAYSERİ SABAH"
                    maxLength={160}
                    className="w-full px-[4px] py-[2px] text-[11px] border rounded-[2px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* MÜSAİTLİK */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-[2px]">
            <div>
              <label
                htmlFor="row-musaitlik-select"
                className="block text-[11px] font-medium mb-[2px]"
                style={{ color: 'var(--text-primary)' }}
              >
                MÜSAİTLİK (Seçim){!canEditAvailability ? ' · Yalnızca ENLOG' : ''}
              </label>
              <select
                id="row-musaitlik-select"
                disabled={!canEditAvailability}
                value={isPresetAvailability ? musaitlik : musaitlik === '' ? '' : '__CUSTOM__'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val !== '__CUSTOM__') setMusaitlik(val);
                }}
                className="w-full px-[4px] py-[2px] text-[11px] border rounded-[2px] outline-none disabled:opacity-55 disabled:cursor-not-allowed"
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
                {!isPresetAvailability && musaitlik !== '' && (
                  <option value="__CUSTOM__">Özel Değer</option>
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="row-musaitlik-input"
                className="block text-[11px] font-medium mb-[2px]"
                style={{ color: 'var(--text-primary)' }}
              >
                MÜSAİTLİK (Elle Giriş){!canEditAvailability ? ' · Yalnızca ENLOG' : ''}
              </label>
              <input
                id="row-musaitlik-input"
                type="text"
                disabled={!canEditAvailability}
                value={musaitlik}
                onChange={(e) => setMusaitlik(e.target.value)}
                placeholder={
                  canEditAvailability
                    ? 'Örn: AKŞAM, GECE, SABAH'
                    : 'Yalnızca ENLOG parolası ile değiştirilebilir'
                }
                maxLength={80}
                className="w-full px-[4px] py-[2px] text-[11px] border rounded-[2px] outline-none disabled:opacity-55 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {/* NOT (max 500) */}
          <div>
            <div className="flex items-center justify-between mb-[2px]">
              <label
                htmlFor="row-not"
                className="block text-[11px] font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                NOT
              </label>
              <span
                className="font-mono-tabular text-[10px]"
                style={{ color: 'var(--text-muted)' }}
              >
                {not.length} / {MAX_NOTE_LENGTH}
              </span>
            </div>
            <textarea
              id="row-not"
              value={not}
              onChange={(e) => setNot(e.target.value.slice(0, MAX_NOTE_LENGTH))}
              maxLength={MAX_NOTE_LENGTH}
              rows={3}
              placeholder="Araç veya sürücü hakkında not (en fazla 500 karakter)"
              className="w-full px-[4px] py-[2px] text-[11px] border rounded-[2px] outline-none resize-y"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-[10px] font-medium px-[4px] py-[2px] border rounded-[2px]"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-text)',
              }}
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-[3px]">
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
              disabled={submitting}
              className="px-[6px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              {submitting ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

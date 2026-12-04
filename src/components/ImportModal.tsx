import { useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardPaste,
  FileUp,
  X,
} from 'lucide-react';
import type { ImportPreviewResult, VehicleRecord } from '../types/tracking';
import { formatIsoToDisplay } from '../utils/dateRules';
import {
  buildImportPreview,
  decodeBufferWithTurkishDetection,
  parseDelimitedText,
  parseXlsxBuffer,
} from '../utils/importExport';

interface ImportModalProps {
  open: boolean;
  existingDates: string[];
  existingVehicles: VehicleRecord[];
  onCommitPreview: (preview: ImportPreviewResult) => Promise<void>;
  onClose: () => void;
}

export function ImportModal({
  open,
  existingDates,
  existingVehicles,
  onCommitPreview,
  onClose,
}: ImportModalProps) {
  const [inputMode, setInputMode] = useState<'paste' | 'file'>('paste');
  const [pasteText, setPasteText] = useState('');
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null);
  const [parseError, setParseError] = useState('');
  const [committing, setCommitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const resetAndClose = () => {
    setPreview(null);
    setParseError('');
    setCommitting(false);
    onClose();
  };

  const handleAnalyzePaste = () => {
    setParseError('');
    const trimmed = pasteText.trim();
    if (!trimmed) {
      setParseError('Lütfen Excel veya metin dosyasından kopyaladığınız tabloyu yapıştırın.');
      return;
    }
    const { rows, delimiter } = parseDelimitedText(trimmed);
    const result = buildImportPreview(rows, existingDates, existingVehicles, {
      sourceLabel: 'Yapıştırılan Veri',
      encoding: 'utf-8',
      delimiter,
    });
    setPreview(result);
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setParseError('');
    try {
      const buffer = await file.arrayBuffer();
      const lowerName = file.name.toLowerCase();

      if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
        const rows = parseXlsxBuffer(buffer);
        const result = buildImportPreview(rows, existingDates, existingVehicles, {
          sourceLabel: file.name,
          encoding: 'xlsx',
          delimiter: 'xlsx',
        });
        setPreview(result);
      } else if (lowerName.endsWith('.csv') || lowerName.endsWith('.txt')) {
        const { text, encoding } = decodeBufferWithTurkishDetection(buffer);
        const { rows, delimiter } = parseDelimitedText(text);
        const result = buildImportPreview(rows, existingDates, existingVehicles, {
          sourceLabel: file.name,
          encoding,
          delimiter,
        });
        setPreview(result);
      } else {
        setParseError('Desteklenmeyen dosya türü. Lütfen .xlsx, .xls, .csv veya .txt dosyası seçin.');
      }
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : 'Dosya okunurken beklenmeyen bir hata oluştu.'
      );
    }
  };

  const handleCommit = async () => {
    if (!preview || !preview.canCommit) return;
    setCommitting(true);
    try {
      await onCommitPreview(preview);
      resetAndClose();
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Veritabanına yazılırken hata oluştu.');
      setCommitting(false);
    }
  };

  const delimiterLabel = (delim: ImportPreviewResult['delimiter']) => {
    if (delim === '\t') return 'Sekme (TSV)';
    if (delim === ';') return 'Noktalı Virgül (;)';
    if (delim === ',') return 'Virgül (,)';
    return 'Excel Çalışma Kitabı';
  };

  const encodingLabel = (enc: ImportPreviewResult['encoding']) => {
    if (enc === 'windows-1254') return 'Windows-1254 (Türkçe)';
    if (enc === 'utf-8') return 'UTF-8';
    return 'XLSX';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-[6px] bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div
        className="w-full max-w-4xl border rounded-[4px] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Header */}
        <div
          className="px-[6px] py-[5px] border-b flex items-center justify-between shrink-0"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <h2
            id="import-modal-title"
            className="text-xs font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {preview ? 'İçe Aktarma Önizleme Ekranı' : 'Toplu Veri İçe Aktar / Yapıştır'}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="İçe aktarma penceresini kapat"
            className="p-[2px] rounded-[2px] hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {!preview ? (
          <div className="p-[6px] space-y-4 overflow-y-auto">
            {/* Input Method Selector */}
            <div
              className="inline-flex p-[1px] border rounded-[2px]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'paste'}
                onClick={() => {
                  setInputMode('paste');
                  setParseError('');
                }}
                className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer"
                style={{
                  backgroundColor: inputMode === 'paste' ? 'var(--accent)' : 'transparent',
                  color: inputMode === 'paste' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                }}
              >
                <ClipboardPaste className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Kopyala-Yapıştır (Excel / TSV)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'file'}
                onClick={() => {
                  setInputMode('file');
                  setParseError('');
                }}
                className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer"
                style={{
                  backgroundColor: inputMode === 'file' ? 'var(--accent)' : 'transparent',
                  color: inputMode === 'file' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                }}
              >
                <FileUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Dosya Yükle (.xlsx, .xls, .csv, .txt)</span>
              </button>
            </div>

            {inputMode === 'paste' ? (
              <div className="space-y-2">
                <label
                  htmlFor="paste-import-textarea"
                  className="block text-[11px] font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Excel, CSV veya TXT içeriğini buraya yapıştırın (İlk satır başlık: PLAKA, SÜRÜCÜ, tarihler)
                </label>
                <textarea
                  id="paste-import-textarea"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  rows={9}
                  placeholder={
                    'PLAKA\tSÜRÜCÜ\t01.12.2026\t02.12.2026\n35BAB828\tYUSUF KÖROĞLU\tVAN GECE\t\n35AYE303\tÖKKEŞ DÖNMEZ\tNEVŞEHİR SABAH\tKAYSERİ SABAH'
                  }
                  className="w-full p-[5px] text-[11px] font-mono-tabular border rounded-[2px] outline-none resize-y"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAnalyzePaste}
                    className="px-[6px] py-[3px] text-[11px] font-medium rounded-[2px] cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    Önizlemeyi Oluştur
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="border border-dashed rounded-[4px] p-[13px] text-center space-y-3"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedFile = e.dataTransfer.files?.[0] ?? null;
                  void handleFileChange(droppedFile);
                }}
              >
                <FileUp
                  className="w-8 h-8 mx-auto"
                  style={{ color: 'var(--text-muted)' }}
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    Dosyayı buraya sürükleyin veya bilgisayarınızdan seçin
                  </p>
                  <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    Desteklenen formatlar: .xlsx, .xls, .csv, .txt (UTF-8 / Windows-1254 Türkçe ve , / ; / Tab otomatik algılanır)
                  </p>
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    id="file-import-input"
                    type="file"
                    accept=".xlsx,.xls,.csv,.txt"
                    onChange={(e) => void handleFileChange(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-[6px] py-[3px] text-[11px] font-medium rounded-[2px] cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    Dosya Seç
                  </button>
                </div>
              </div>
            )}

            {parseError && (
              <p
                role="alert"
                className="text-[11px] font-medium px-[5px] py-[3px] border rounded-[2px]"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                {parseError}
              </p>
            )}
          </div>
        ) : (
          /* PREVIEW SCREEN BEFORE DATABASE WRITE */
          <div className="p-[6px] space-y-4 overflow-y-auto">
            {/* Summary Metrics Strip */}
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-[5px] border rounded-[4px]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  Kaynak · Kodlama
                </div>
                <div className="text-[11px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {preview.sourceLabel} · {encodingLabel(preview.encoding)}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {delimiterLabel(preview.delimiter)}
                </div>
              </div>
              <div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  Eklenecek Kayıt
                </div>
                <div
                  className="text-sm font-mono-tabular font-bold"
                  style={{ color: 'var(--success-text)' }}
                >
                  +{preview.toAddCount}
                </div>
              </div>
              <div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  Güncellenecek Kayıt
                </div>
                <div
                  className="text-sm font-mono-tabular font-bold"
                  style={{ color: 'var(--accent)' }}
                >
                  {preview.toUpdateCount}
                </div>
              </div>
              <div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  Değişmeyen / Atlanan
                </div>
                <div
                  className="text-sm font-mono-tabular font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {preview.unchangedCount} / {preview.skippedCount}
                </div>
              </div>
            </div>

            {/* Issues / Template Mismatches */}
            {preview.issues.length > 0 && (
              <div
                className="border rounded-[4px] p-[5px] space-y-1.5 max-h-36 overflow-y-auto"
                style={{
                  backgroundColor: preview.canCommit ? 'var(--warning-bg)' : 'var(--danger-bg)',
                  borderColor: preview.canCommit ? 'var(--warning-border)' : 'var(--danger-border)',
                  color: preview.canCommit ? 'var(--warning-text)' : 'var(--danger-text)',
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  {preview.canCommit ? (
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>Şablon ve Veri Kontrolleri ({preview.issues.length})</span>
                </div>
                <ul className="list-disc list-inside pl-[8px] space-y-0.5 text-[10px]">
                  {preview.issues.map((issue, i) => (
                    <li key={i}>{issue.message}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Preview Table */}
            {preview.rows.length > 0 && (
              <div
                className="border rounded-[4px] overflow-auto max-h-64 grid-scroll"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <table className="w-full border-collapse text-left text-[11px]">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: 'var(--bg-header)',
                        color: 'var(--bg-header-text)',
                      }}
                    >
                      <th className="px-[4px] py-[2px] border-r border-b whitespace-nowrap">DURUM</th>
                      <th className="px-[4px] py-[2px] border-r border-b font-mono-tabular whitespace-nowrap">
                        PLAKA
                      </th>
                      <th className="px-[4px] py-[2px] border-r border-b whitespace-nowrap">SÜRÜCÜ</th>
                      {preview.detectedDates.map((d) => (
                        <th
                          key={d}
                          className="px-[4px] py-[2px] border-r border-b font-mono-tabular whitespace-nowrap"
                        >
                          {formatIsoToDisplay(d)}
                        </th>
                      ))}
                      <th className="px-[4px] py-[2px] border-r border-b whitespace-nowrap">MÜSAİTLİK</th>
                      <th className="px-[4px] py-[2px] border-b whitespace-nowrap">NOT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.rows.slice(0, 50).map((row) => (
                      <tr
                        key={row.plaka}
                        className="border-b"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <td className="px-[4px] py-[2px] border-r whitespace-nowrap">
                          <span
                            className="inline-block px-[2px] py-[1px] text-[10px] font-medium rounded-[2px]"
                            style={
                              row.action === 'add'
                                ? {
                                    backgroundColor: 'var(--success-bg)',
                                    color: 'var(--success-text)',
                                  }
                                : row.action === 'update'
                                ? {
                                    backgroundColor: 'var(--warning-bg)',
                                    color: 'var(--warning-text)',
                                  }
                                : {
                                    backgroundColor: 'var(--bg-elevated)',
                                    color: 'var(--text-muted)',
                                  }
                            }
                          >
                            {row.action === 'add'
                              ? 'YENİ'
                              : row.action === 'update'
                              ? 'GÜNCELLE'
                              : 'AYNI'}
                          </span>
                        </td>
                        <td className="px-[4px] py-[2px] border-r font-mono-tabular font-semibold whitespace-nowrap">
                          {row.plaka}
                        </td>
                        <td className="px-[4px] py-[2px] border-r whitespace-nowrap">
                          {row.surucu || '—'}
                        </td>
                        {preview.detectedDates.map((d) => (
                          <td
                            key={`${row.plaka}-${d}`}
                            className="px-[4px] py-[2px] border-r whitespace-nowrap max-w-[200px] truncate"
                          >
                            {row.entries[d] || '—'}
                          </td>
                        ))}
                        <td className="px-[4px] py-[2px] border-r whitespace-nowrap max-w-[140px] truncate">
                          {row.musaitlik || '—'}
                        </td>
                        <td className="px-[4px] py-[2px] whitespace-nowrap max-w-[180px] truncate">
                          {row.not || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.rows.length > 50 && (
                  <div
                    className="px-[5px] py-[2px] text-[10px]"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    İlk 50 satır gösteriliyor (toplam {preview.rows.length} satır).
                  </div>
                )}
              </div>
            )}

            {parseError && (
              <p
                role="alert"
                className="text-[11px] font-medium px-[5px] py-[3px] border rounded-[2px]"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                {parseError}
              </p>
            )}

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-[2px]">
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setParseError('');
                }}
                className="inline-flex items-center gap-1.5 px-[5px] py-[2px] text-[11px] font-medium border rounded-[2px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Geri Dön</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetAndClose}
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
                  type="button"
                  disabled={!preview.canCommit || committing}
                  onClick={() => void handleCommit()}
                  className="inline-flex items-center gap-1.5 px-[6px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{committing ? 'Aktarılıyor...' : 'Veritabanına Aktar'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { Check, ChevronDown, Palette, RotateCcw, Search, Sun, Moon, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_THEMES,
  DEFAULT_THEME_ID,
  isValidHexColor,
  THEME_MAP,
  type ThemeOption,
} from '../data/themes';
import type { ThemeId } from '../types/tracking';

interface ThemeCustomizerProps {
  theme: ThemeId;
  customPrimary: string | null;
  onThemeChange: (theme: ThemeId) => void;
  onCustomPrimaryChange: (hex: string | null) => void;
  onResetDefault: () => void;
}

type GroupFilter = 'all' | 'daisyui' | 'custom';
type ToneFilter = 'all' | 'light' | 'dark';

const ACCENT_PRESETS = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#e11d48', '#8b5cf6'] as const;

export function ThemeCustomizer({
  theme,
  customPrimary,
  onThemeChange,
  onCustomPrimaryChange,
  onResetDefault,
}: ThemeCustomizerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [toneFilter, setToneFilter] = useState<ToneFilter>('all');
  const [hexDraft, setHexDraft] = useState(customPrimary ?? '#2563eb');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeTheme = THEME_MAP[theme] ?? THEME_MAP[DEFAULT_THEME_ID];

  useEffect(() => {
    if (customPrimary) {
      setHexDraft(customPrimary);
    }
  }, [customPrimary]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const filteredThemes = useMemo<ThemeOption[]>(() => {
    const q = query.trim().toLowerCase();
    return ALL_THEMES.filter((item) => {
      if (groupFilter !== 'all' && item.group !== groupFilter) return false;
      if (toneFilter === 'light' && item.isDark) return false;
      if (toneFilter === 'dark' && !item.isDark) return false;
      if (q && !item.label.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [query, groupFilter, toneFilter]);

  const handleHexInputChange = (raw: string) => {
    setHexDraft(raw);
    const normalized = raw.trim().startsWith('#') ? raw.trim() : `#${raw.trim()}`;
    if (isValidHexColor(normalized)) {
      onCustomPrimaryChange(normalized.toLowerCase());
    }
  };

  const isDefaultState = theme === DEFAULT_THEME_ID && customPrimary === null;

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Compact Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Tema ve Renk Seçici"
        data-testid="theme-customizer-trigger"
        className="inline-flex items-center gap-1.5 px-[4px] py-[2px] text-[11px] font-medium rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: open ? 'var(--accent)' : 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
        <span className="max-w-[92px] sm:max-w-[120px] truncate">{activeTheme.label}</span>
        <span className="inline-flex items-center gap-[2px] shrink-0" aria-hidden="true">
          <span
            className="w-[7px] h-[7px] rounded-full border border-black/15"
            style={{ backgroundColor: customPrimary ?? activeTheme.swatches.primary }}
          />
          <span
            className="w-[7px] h-[7px] rounded-full border border-black/15"
            style={{ backgroundColor: activeTheme.swatches.secondary }}
          />
          <span
            className="w-[7px] h-[7px] rounded-full border border-black/15"
            style={{ backgroundColor: activeTheme.swatches.accent }}
          />
        </span>
        <ChevronDown
          className={`w-3 h-3 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-muted)' }}
          aria-hidden="true"
        />
      </button>

      {/* Theme Customizer Popover Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Tema ve Renk Seçici"
          data-testid="theme-customizer-panel"
          className="fixed sm:absolute inset-x-[8px] sm:inset-x-auto sm:right-0 top-[94px] sm:top-[calc(100%+4px)] w-auto sm:w-[376px] max-w-[calc(100vw-16px)] z-50 border rounded-[4px] shadow-xl overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between gap-2 px-[8px] py-[5px] border-b"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold leading-tight flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>Tema ve Renk Seçici</span>
              </div>
              <div className="text-[10px] mt-[1px] truncate" style={{ color: 'var(--text-muted)' }}>
                Aktif: <span style={{ color: 'var(--text-primary)' }}>{activeTheme.label}</span>
                {' · '}
                {activeTheme.isDark ? 'Koyu Mod' : 'Açık Mod'}
                {' · '}
                {ALL_THEMES.length} Tema
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tema seçiciyi kapat"
              className="p-[2px] rounded-[2px] border cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Search & Filters */}
          <div
            className="px-[8px] py-[5px] border-b space-y-[4px]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="relative flex items-center">
              <Search
                className="w-3 h-3 absolute left-[6px] pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tema ara (dracula, nord, tema-1...)"
                aria-label="Tema ara"
                className="w-full pl-[22px] pr-[22px] py-[3px] text-[11px] rounded-[2px] border outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Aramayı temizle"
                  className="absolute right-[4px] p-[1px] cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1.5">
              {/* Group tabs */}
              <div className="inline-flex items-center gap-[2px]" role="group" aria-label="Tema Grubu">
                {(
                  [
                    { id: 'all', label: `Tümü (${ALL_THEMES.length})` },
                    { id: 'daisyui', label: 'DaisyUI (35)' },
                    { id: 'custom', label: 'Özel (14)' },
                  ] as const
                ).map((tab) => {
                  const active = groupFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGroupFilter(tab.id)}
                      className="px-[4px] py-[2px] text-[10px] font-medium rounded-[2px] border cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--bg-elevated)',
                        borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                        color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Light / Dark filter */}
              <div className="inline-flex items-center gap-[2px]" role="group" aria-label="Aydınlık veya Karanlık Filtre">
                <button
                  type="button"
                  onClick={() => setToneFilter('all')}
                  className="px-[4px] py-[2px] text-[10px] font-medium rounded-[2px] border cursor-pointer"
                  style={{
                    backgroundColor: toneFilter === 'all' ? 'var(--accent)' : 'var(--bg-elevated)',
                    borderColor: toneFilter === 'all' ? 'var(--accent)' : 'var(--border-subtle)',
                    color: toneFilter === 'all' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  Hepsi
                </button>
                <button
                  type="button"
                  onClick={() => setToneFilter('light')}
                  title="Açık temalar"
                  className="inline-flex items-center gap-[2px] px-[4px] py-[2px] text-[10px] font-medium rounded-[2px] border cursor-pointer"
                  style={{
                    backgroundColor: toneFilter === 'light' ? 'var(--accent)' : 'var(--bg-elevated)',
                    borderColor: toneFilter === 'light' ? 'var(--accent)' : 'var(--border-subtle)',
                    color: toneFilter === 'light' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  <Sun className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>Açık</span>
                </button>
                <button
                  type="button"
                  onClick={() => setToneFilter('dark')}
                  title="Koyu temalar"
                  className="inline-flex items-center gap-[2px] px-[4px] py-[2px] text-[10px] font-medium rounded-[2px] border cursor-pointer"
                  style={{
                    backgroundColor: toneFilter === 'dark' ? 'var(--accent)' : 'var(--bg-elevated)',
                    borderColor: toneFilter === 'dark' ? 'var(--accent)' : 'var(--border-subtle)',
                    color: toneFilter === 'dark' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  <Moon className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>Koyu</span>
                </button>
              </div>
            </div>
          </div>

          {/* Theme List Grid */}
          <div className="max-h-[248px] overflow-y-auto grid-scroll p-[6px]">
            {filteredThemes.length === 0 ? (
              <div
                className="py-[16px] text-center text-[11px]"
                style={{ color: 'var(--text-muted)' }}
              >
                Arama kriterine uygun tema bulunamadı.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-[4px]">
                {filteredThemes.map((item) => {
                  const isSelected = item.id === theme;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onThemeChange(item.id)}
                      aria-pressed={isSelected}
                      data-theme-option={item.id}
                      className="flex flex-col gap-[3px] px-[5px] py-[4px] rounded-[4px] border text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                        boxShadow: isSelected ? 'inset 0 0 0 1px var(--accent)' : 'none',
                      }}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span
                          className="text-[11px] font-medium truncate"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.label}
                        </span>
                        <span className="inline-flex items-center gap-[2px] shrink-0">
                          <span
                            className="text-[9px] uppercase tracking-tight"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {item.isDark ? 'Koyu' : 'Açık'}
                          </span>
                          {isSelected && (
                            <Check
                              className="w-3 h-3 shrink-0"
                              style={{ color: 'var(--accent)' }}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </div>

                      {/* Visual Swatch Bar (Surface + Primary, Secondary, Accent, Neutral) */}
                      <div
                        className="w-full flex items-center justify-between px-[4px] py-[3px] rounded-[2px] border"
                        style={{
                          backgroundColor: item.swatches.surface,
                          borderColor: item.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)',
                        }}
                      >
                        <div className="flex items-center gap-[3px]">
                          <span
                            title="Primary"
                            className="w-[10px] h-[10px] rounded-full border border-black/15"
                            style={{ backgroundColor: item.swatches.primary }}
                          />
                          <span
                            title="Secondary"
                            className="w-[10px] h-[10px] rounded-full border border-black/15"
                            style={{ backgroundColor: item.swatches.secondary }}
                          />
                          <span
                            title="Accent"
                            className="w-[10px] h-[10px] rounded-full border border-black/15"
                            style={{ backgroundColor: item.swatches.accent }}
                          />
                          <span
                            title="Neutral"
                            className="w-[10px] h-[10px] rounded-full border border-black/15"
                            style={{ backgroundColor: item.swatches.neutral }}
                          />
                        </div>
                        <span
                          className="text-[9px] font-mono-tabular opacity-75"
                          style={{ color: item.isDark ? '#e5e7eb' : '#18181b' }}
                        >
                          Aa
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Custom Primary Accent Override + Reset */}
          <div
            className="px-[8px] py-[6px] border-t space-y-[5px]"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="custom-primary-color"
                className="text-[11px] font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Özel Vurgu Rengi (--color-primary / --p)
              </label>
              {customPrimary && (
                <button
                  type="button"
                  onClick={() => onCustomPrimaryChange(null)}
                  className="text-[10px] underline cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Rengi Kaldır
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <input
                  id="custom-primary-color"
                  type="color"
                  value={isValidHexColor(customPrimary) ? customPrimary : hexDraft}
                  onChange={(e) => {
                    const next = e.target.value.toLowerCase();
                    setHexDraft(next);
                    onCustomPrimaryChange(next);
                  }}
                  aria-label="Özel vurgu rengi seç"
                  className="w-[24px] h-[22px] p-0 border rounded-[2px] cursor-pointer bg-transparent shrink-0"
                  style={{ borderColor: 'var(--border-strong)' }}
                />
                <input
                  type="text"
                  value={customPrimary ?? hexDraft}
                  onChange={(e) => handleHexInputChange(e.target.value)}
                  maxLength={7}
                  aria-label="Özel vurgu rengi hex kodu"
                  className="w-[66px] px-[4px] py-[2px] text-[11px] font-mono-tabular rounded-[2px] border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {/* Quick Accent Presets */}
              <div className="flex items-center gap-[3px]" aria-label="Hızlı vurgu renkleri">
                {ACCENT_PRESETS.map((hex) => {
                  const selected = customPrimary === hex;
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        setHexDraft(hex);
                        onCustomPrimaryChange(hex);
                      }}
                      title={hex}
                      aria-label={`Vurgu rengini ${hex} yap`}
                      className="w-[14px] h-[14px] rounded-[2px] border cursor-pointer transition-transform hover:scale-110"
                      style={{
                        backgroundColor: hex,
                        borderColor: selected ? 'var(--text-primary)' : 'rgba(0,0,0,0.2)',
                        boxShadow: selected ? '0 0 0 1px var(--bg-surface)' : 'none',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-[2px]">
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {customPrimary
                  ? `Özel vurgu aktif: ${customPrimary.toUpperCase()}`
                  : 'Tema varsayılan vurgu rengi aktif'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  setHexDraft('#2563eb');
                  setQuery('');
                  setGroupFilter('all');
                  setToneFilter('all');
                }}
                disabled={isDefaultState}
                className="inline-flex items-center gap-1 px-[5px] py-[2px] text-[11px] font-medium rounded-[2px] border transition-opacity cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Varsayılana Sıfırla</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import {
  Cloud,
  CloudOff,
  Lock,
  LockOpen,
  RefreshCw,
  AlertTriangle,
  Palette,
  LayoutGrid,
} from 'lucide-react';
import type { EditActor, SyncState, ThemeId, ViewMode } from '../types/tracking';

interface TopBarProps {
  syncState: SyncState;
  isUnlocked: boolean;
  editActor: EditActor | null;
  theme: ThemeId;
  viewMode: ViewMode;
  onThemeChange: (theme: ThemeId) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onToggleLock: () => void;
}

const THEME_OPTIONS: Array<{ id: ThemeId; label: string }> = [
  { id: 'zinc-light', label: 'Zinc Light' },
  { id: 'carbon-dark', label: 'Carbon Dark' },
  { id: 'logistics-navy', label: 'Logistics Navy' },
  { id: 'emerald-ops', label: 'Emerald Ops' },
  { id: 'tema-1', label: 'Tema-1' },
  { id: 'tema-2', label: 'Tema-2' },
  { id: 'tema-3', label: 'Tema-3' },
  { id: 'tema-4', label: 'Tema-4' },
  { id: 'tema-5', label: 'Tema-5' },
  { id: 'tema-6', label: 'Tema-6' },
  { id: 'tema-7', label: 'Tema-7' },
  { id: 'tema-8', label: 'Tema-8' },
  { id: 'tema-9', label: 'Tema-9' },
  { id: 'tema-10', label: 'Tema-10' },
];

const VIEW_MODES: Array<{ id: ViewMode; label: string }> = [
  { id: 'compact', label: 'Kompakt' },
  { id: 'standard', label: 'Standart' },
  { id: 'wide', label: 'Geniş' },
  { id: 'card', label: 'Kart' },
];

export function TopBar({
  syncState,
  isUnlocked,
  editActor,
  theme,
  viewMode,
  onThemeChange,
  onViewModeChange,
  onToggleLock,
}: TopBarProps) {
  const renderSyncBadge = () => {
    if (syncState === 'synced') {
      return (
        <span
          className="inline-flex items-center gap-1.5 px-[3px] py-[2px] text-[10px] font-medium rounded-[2px] border whitespace-nowrap shrink-0"
          style={{
            backgroundColor: 'var(--success-bg)',
            borderColor: 'var(--success-border)',
            color: 'var(--success-text)',
          }}
          title="Firebase Firestore ile gerçek zamanlı senkronize"
        >
          <Cloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Senkronize</span>
        </span>
      );
    }
    if (syncState === 'syncing') {
      return (
        <span
          className="inline-flex items-center gap-1.5 px-[3px] py-[2px] text-[10px] font-medium rounded-[2px] border whitespace-nowrap shrink-0"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-secondary)',
          }}
        >
          <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
          <span>Eşitleniyor</span>
        </span>
      );
    }
    if (syncState === 'offline-cache') {
      return (
        <span
          className="inline-flex items-center gap-1.5 px-[3px] py-[2px] text-[10px] font-medium rounded-[2px] border whitespace-nowrap shrink-0"
          style={{
            backgroundColor: 'var(--warning-bg)',
            borderColor: 'var(--warning-border)',
            color: 'var(--warning-text)',
          }}
          title="Çevrimdışı önbellekten görüntüleniyor"
        >
          <CloudOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Çevrimdışı Önbellek</span>
        </span>
      );
    }
    return (
      <span
        className="inline-flex items-center gap-1.5 px-[3px] py-[2px] text-[10px] font-medium rounded-[2px] border whitespace-nowrap shrink-0"
        style={{
          backgroundColor: 'var(--danger-bg)',
          borderColor: 'var(--danger-border)',
          color: 'var(--danger-text)',
        }}
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Bağlantı Hatası</span>
      </span>
    );
  };

  return (
    <header
      className="sm:sticky sm:top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1600px] mx-auto px-[5px] sm:px-[8px] py-[3px] sm:py-[4px] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand + Sync Status Badge */}
        <div className="flex items-center gap-3 min-w-0">
          <h1
            className="text-sm sm:text-base font-semibold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--text-primary)' }}
          >
            Filo Rota Takip
          </h1>
          {renderSyncBadge()}
        </div>

        {/* Right: View Modes, Theme Palette, Edit Lock */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* View Mode Segmented Switch */}
          <div
            className="inline-flex items-center p-[1px] border rounded-[2px]"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
            role="group"
            aria-label="Görünüm Modu"
          >
            <LayoutGrid
              className="w-3.5 h-3.5 mx-[2px] hidden sm:block shrink-0"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            {VIEW_MODES.map((mode) => {
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onViewModeChange(mode.id)}
                  aria-pressed={active}
                  className="px-[3px] py-[2px] text-[11px] font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          {/* Theme Selector */}
          <div className="inline-flex items-center gap-1.5">
            <label htmlFor="theme-select" className="sr-only">
              Renk Paleti Seçimi
            </label>
            <div
              className="inline-flex items-center border rounded-[2px] px-[3px] py-[2px]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Palette
                className="w-3.5 h-3.5 mr-[2px] shrink-0"
                style={{ color: 'var(--text-muted)' }}
                aria-hidden="true"
              />
              <select
                id="theme-select"
                value={theme}
                onChange={(e) => onThemeChange(e.target.value as ThemeId)}
                className="text-[11px] font-medium bg-transparent outline-none cursor-pointer pr-[2px]"
                style={{ color: 'var(--text-primary)' }}
              >
                {THEME_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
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

          {/* Edit Lock Toggle */}
          <button
            type="button"
            onClick={onToggleLock}
            className="inline-flex items-center gap-1.5 px-[4px] py-[2px] text-[11px] font-medium rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={
              isUnlocked
                ? {
                    backgroundColor: 'var(--success-bg)',
                    borderColor: 'var(--success-border)',
                    color: 'var(--success-text)',
                  }
                : {
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }
            }
          >
            {isUnlocked ? (
              <>
                <LockOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{editActor ? `${editActor} · Kilitle` : 'Düzenleme Açık · Kilitle'}</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Kilidi Aç</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

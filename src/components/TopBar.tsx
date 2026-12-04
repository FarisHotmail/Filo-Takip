import {
  Cloud,
  CloudOff,
  Lock,
  LockOpen,
  RefreshCw,
  AlertTriangle,
  LayoutGrid,
} from 'lucide-react';
import type { EditActor, SyncState, ThemeId, ViewMode } from '../types/tracking';
import { ThemeCustomizer } from './ThemeCustomizer';

interface TopBarProps {
  syncState: SyncState;
  lastSyncedAt: Date | null;
  isUnlocked: boolean;
  editActor: EditActor | null;
  theme: ThemeId;
  customPrimary: string | null;
  viewMode: ViewMode;
  onThemeChange: (theme: ThemeId) => void;
  onCustomPrimaryChange: (hex: string | null) => void;
  onResetThemeDefault: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  onToggleLock: () => void;
}

const VIEW_MODES: Array<{ id: ViewMode; label: string }> = [
  { id: 'compact', label: 'Kompakt' },
  { id: 'standard', label: 'Standart' },
  { id: 'wide', label: 'Geniş' },
  { id: 'card', label: 'Kart' },
];

function formatSyncDateTime(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} - ${hh}:${min}:${ss}`;
}

export function TopBar({
  syncState,
  lastSyncedAt,
  isUnlocked,
  editActor,
  theme,
  customPrimary,
  viewMode,
  onThemeChange,
  onCustomPrimaryChange,
  onResetThemeDefault,
  onViewModeChange,
  onToggleLock,
}: TopBarProps) {
  const renderSyncBadge = () => {
    if (syncState === 'synced') {
      const syncTitle = lastSyncedAt
        ? `Firebase senkronizasyonu aktif. (${formatSyncDateTime(lastSyncedAt)})`
        : 'Firebase senkronizasyonu aktif.';
      return (
        <span
          className="inline-flex items-center gap-1.5 px-[3px] py-[2px] text-[10px] font-medium rounded-[2px] border whitespace-nowrap shrink-0"
          style={{
            backgroundColor: 'var(--success-bg)',
            borderColor: 'var(--success-border)',
            color: 'var(--success-text)',
          }}
          title={syncTitle}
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

          {/* Theme & Color Customizer */}
          <ThemeCustomizer
            theme={theme}
            customPrimary={customPrimary}
            onThemeChange={onThemeChange}
            onCustomPrimaryChange={onCustomPrimaryChange}
            onResetDefault={onResetThemeDefault}
          />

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

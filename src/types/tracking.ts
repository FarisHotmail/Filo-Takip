export type RowStatus = 'normal' | 'priority' | 'warning' | 'inactive';

export type CustomThemeId =
  | 'zinc-light'
  | 'carbon-dark'
  | 'logistics-navy'
  | 'emerald-ops'
  | 'tema-1'
  | 'tema-2'
  | 'tema-3'
  | 'tema-4'
  | 'tema-5'
  | 'tema-6'
  | 'tema-7'
  | 'tema-8'
  | 'tema-9'
  | 'tema-10';

export type DaisyUIThemeId =
  | 'light'
  | 'dark'
  | 'cupcake'
  | 'bumblebee'
  | 'emerald'
  | 'corporate'
  | 'synthwave'
  | 'retro'
  | 'cyberpunk'
  | 'valentine'
  | 'halloween'
  | 'garden'
  | 'forest'
  | 'aqua'
  | 'lofi'
  | 'pastel'
  | 'fantasy'
  | 'wireframe'
  | 'black'
  | 'luxury'
  | 'dracula'
  | 'cmyk'
  | 'autumn'
  | 'business'
  | 'acid'
  | 'lemonade'
  | 'night'
  | 'coffee'
  | 'winter'
  | 'dim'
  | 'nord'
  | 'sunset'
  | 'caramellatte'
  | 'abyss'
  | 'silk';

export type ThemeId = CustomThemeId | DaisyUIThemeId;

export type ViewMode = 'compact' | 'standard' | 'wide' | 'card';

export type SyncState = 'syncing' | 'synced' | 'offline-cache' | 'error';

export type ShiftCategory = 'sabah' | 'aksam' | 'gece' | 'note' | 'empty';

export type EditActor = 'ENLOG' | 'FASDAT';

export type ActivityAction =
  | 'create_row'
  | 'update_row'
  | 'delete_row'
  | 'update_cell'
  | 'update_availability'
  | 'update_note'
  | 'add_date'
  | 'rename_date'
  | 'delete_date'
  | 'bulk_import';

export interface ActivityLogRecord {
  id: string;
  actor: EditActor;
  action: ActivityAction;
  target: string;
  detail: string;
  createdAt: string;
}

export interface VehicleRecord {
  plaka: string;
  surucu: string;
  durum: RowStatus;
  order: number;
  entries: Record<string, string>;
  musaitlik: string;
  not: string;
  updatedAt: string;
}

export interface BoardMeta {
  dates: string[];
  updatedAt: string;
}

export interface EvictedDateInfo {
  isoDate: string;
  displayDate: string;
  nonEmptyCount: number;
}

export interface DateEvictionPlan {
  finalDates: string[];
  evictedDates: EvictedDateInfo[];
  totalAffectedCells: number;
  requiresConfirmation: boolean;
}

export interface ImportRowPreview {
  plaka: string;
  surucu: string;
  durum: RowStatus;
  entries: Record<string, string>;
  musaitlik: string;
  not: string;
  action: 'add' | 'update' | 'unchanged';
}

export interface ImportIssue {
  rowIndex?: number;
  columnLabel?: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ImportPreviewResult {
  sourceLabel: string;
  encoding: 'utf-8' | 'windows-1254' | 'xlsx';
  delimiter: '\t' | ';' | ',' | 'xlsx';
  detectedDates: string[];
  rows: ImportRowPreview[];
  issues: ImportIssue[];
  toAddCount: number;
  toUpdateCount: number;
  unchangedCount: number;
  skippedCount: number;
  evictionPlan: DateEvictionPlan;
  canCommit: boolean;
}

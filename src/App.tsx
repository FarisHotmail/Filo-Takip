import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActionToolbar } from './components/ActionToolbar';
import { ActivityLogModal } from './components/ActivityLogModal';
import { AvailabilityEditModal } from './components/AvailabilityEditModal';
import { CellEditModal } from './components/CellEditModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { DateColumnModal } from './components/DateColumnModal';
import { DateEvictionModal } from './components/DateEvictionModal';
import { ImportModal } from './components/ImportModal';
import { NoteEditModal } from './components/NoteEditModal';
import { PinModal } from './components/PinModal';
import { RowEditorModal } from './components/RowEditorModal';
import { TopBar } from './components/TopBar';
import { TrackingCardList } from './components/TrackingCardList';
import { TrackingTable } from './components/TrackingTable';
import {
  clearAllActivityLogs,
  commitBoardDatesAndVehicles,
  deleteVehicleRecord,
  recordActivityLog,
  subscribeActivityLogs,
  subscribeBoardData,
  testFirestoreConnection,
  upsertVehicleRecord,
} from './services/firebaseBoard';
import type {
  ActivityLogRecord,
  DateEvictionPlan,
  EditActor,
  ImportPreviewResult,
  SyncState,
  ThemeId,
  VehicleRecord,
  ViewMode,
} from './types/tracking';
import { getSessionActor, isSessionUnlocked, setSessionUnlocked } from './utils/authLock';
import {
  applyDateColumnAddition,
  formatIsoToDisplay,
  planDateColumnAddition,
  removeDateColumnFromState,
  renameDateColumnInState,
} from './utils/dateRules';
import {
  applyThemeToDocument,
  DEFAULT_THEME_ID,
  loadSavedCustomPrimary,
  loadSavedTheme,
} from './data/themes';
import { downloadTemplateXlsx } from './utils/importExport';
import { computeColumnTotals } from './utils/shiftClassifier';

const VIEW_MODE_STORAGE_KEY = 'filo_takip_view_mode_v1';
const VALID_MODES = new Set<ViewMode>(['compact', 'standard', 'wide', 'card']);

function loadSavedViewMode(): ViewMode {
  try {
    const raw = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY) as ViewMode | null;
    if (raw && VALID_MODES.has(raw)) return raw;
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined' && window.innerWidth < 640) {
    return 'card';
  }
  return 'standard';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(loadSavedTheme);
  const [customPrimary, setCustomPrimary] = useState<string | null>(loadSavedCustomPrimary);
  const [viewMode, setViewMode] = useState<ViewMode>(loadSavedViewMode);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(isSessionUnlocked);
  const [editActor, setEditActor] = useState<EditActor | null>(getSessionActor);

  const [dates, setDates] = useState<string[]>([]);
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState<SyncState>('syncing');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  // PIN gate + deferred action
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinRequiredActor, setPinRequiredActor] = useState<EditActor | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Modals
  const [activityModalOpen, setActivityModalOpen] = useState(false);

  const [rowModal, setRowModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    vehicle: VehicleRecord | null;
  }>({ open: false, mode: 'create', vehicle: null });

  const [cellModal, setCellModal] = useState<{
    open: boolean;
    vehicle: VehicleRecord | null;
    isoDate: string | null;
  }>({ open: false, vehicle: null, isoDate: null });

  const [availabilityModal, setAvailabilityModal] = useState<{
    open: boolean;
    vehicle: VehicleRecord | null;
  }>({ open: false, vehicle: null });

  const [noteModal, setNoteModal] = useState<{
    open: boolean;
    vehicle: VehicleRecord | null;
  }>({ open: false, vehicle: null });

  const [dateModal, setDateModal] = useState<{
    open: boolean;
    mode: 'add' | 'rename';
    initialIsoDate: string | null;
  }>({ open: false, mode: 'add', initialIsoDate: null });

  const [importModalOpen, setImportModalOpen] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    kind: 'row' | 'date' | 'activity_logs';
    targetId: string;
    title: string;
    description: string;
  } | null>(null);

  const [evictionConfirm, setEvictionConfirm] = useState<{
    open: boolean;
    plan: DateEvictionPlan;
    incomingDates: string[];
    onProceed: () => Promise<void>;
  } | null>(null);

  // Apply theme attribute, .dark class, and custom primary override to <html> and persist
  useEffect(() => {
    applyThemeToDocument(theme, customPrimary);
  }, [theme, customPrimary]);

  // Persist view mode
  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
    } catch {
      // Ignore
    }
  }, [viewMode]);

  // Subscribe to Firestore board data & activity logs
  useEffect(() => {
    void testFirestoreConnection();

    let gotMeta = false;
    let gotVehicles = false;
    const maybeFinishLoading = () => {
      if (gotMeta && gotVehicles) {
        setLoading(false);
      }
    };

    const unsubscribeBoard = subscribeBoardData({
      onDates: (nextDates) => {
        setDates(nextDates);
        gotMeta = true;
        maybeFinishLoading();
      },
      onVehicles: (nextVehicles) => {
        setVehicles(nextVehicles);
        gotVehicles = true;
        maybeFinishLoading();
      },
      onSyncState: (state) => {
        setSyncState(state);
        if (state === 'synced') {
          setLastSyncedAt(new Date());
        }
      },
      onError: (err) => {
        setBannerError(err.message);
        setLoading(false);
      },
    });

    const unsubscribeLogs = subscribeActivityLogs(
      (logs) => setActivityLogs(logs),
      (err) => console.warn('Activity log subscription warning:', err.message)
    );

    return () => {
      unsubscribeBoard();
      unsubscribeLogs();
    };
  }, []);

  const totals = useMemo(() => computeColumnTotals(dates, vehicles), [dates, vehicles]);

  const requireUnlock = useCallback(
    (action: () => void) => {
      if (isUnlocked) {
        action();
      } else {
        setPinRequiredActor(null);
        setPendingAction(() => action);
        setPinModalOpen(true);
      }
    },
    [isUnlocked]
  );

  const requireEnlogUnlock = useCallback(
    (action: () => void) => {
      const activeActor = editActor ?? getSessionActor();
      if (isUnlocked && activeActor === 'ENLOG') {
        action();
      } else {
        setPinRequiredActor('ENLOG');
        setPendingAction(() => action);
        setPinModalOpen(true);
      }
    },
    [isUnlocked, editActor]
  );

  const handleToggleLock = () => {
    if (isUnlocked) {
      setSessionUnlocked(false);
      setIsUnlocked(false);
      setEditActor(null);
    } else {
      setPinRequiredActor(null);
      setPendingAction(null);
      setPinModalOpen(true);
    }
  };

  const handlePinSuccess = (actor: EditActor) => {
    setSessionUnlocked(true, actor);
    setIsUnlocked(true);
    setEditActor(actor);
    setPinModalOpen(false);
    setPinRequiredActor(null);
    const deferred = pendingAction;
    setPendingAction(null);
    if (deferred) {
      deferred();
    }
  };

  const currentActor = (): EditActor => editActor ?? getSessionActor() ?? 'ENLOG';
  const canEditAvailability = isUnlocked && (editActor ?? getSessionActor()) === 'ENLOG';

  // Single Row Save
  const handleSaveRow = async (vehicle: VehicleRecord, previousPlaka?: string) => {
    await upsertVehicleRecord(vehicle, dates, previousPlaka);
    const isCreate = !previousPlaka;
    await recordActivityLog({
      actor: currentActor(),
      action: isCreate ? 'create_row' : 'update_row',
      target: previousPlaka && previousPlaka !== vehicle.plaka
        ? `${previousPlaka} → ${vehicle.plaka}`
        : vehicle.plaka,
      detail: isCreate
        ? `Yeni araç eklendi (${vehicle.surucu || 'Sürücü belirtilmedi'})`
        : `Satır bilgileri güncellendi (${vehicle.surucu || 'Sürücü yok'})`,
    });
  };

  // Single Cell Save
  const handleSaveCell = async (vehicle: VehicleRecord, isoDate: string, value: string) => {
    const prevValue = (vehicle.entries[isoDate] ?? '').trim();
    const nextEntries = { ...vehicle.entries };
    if (value.trim().length > 0) {
      nextEntries[isoDate] = value;
    } else {
      delete nextEntries[isoDate];
    }
    await upsertVehicleRecord(
      {
        ...vehicle,
        entries: nextEntries,
        updatedAt: new Date().toISOString(),
      },
      dates
    );
    await recordActivityLog({
      actor: currentActor(),
      action: 'update_cell',
      target: `${vehicle.plaka} · ${formatIsoToDisplay(isoDate)}`,
      detail: `${prevValue || 'Boş'} → ${value || 'Boş'}`,
    });
  };

  // MÜSAİTLİK Save (only ENLOG allowed)
  const handleSaveAvailability = async (vehicle: VehicleRecord, nextValue: string) => {
    if ((editActor ?? getSessionActor()) !== 'ENLOG') return;
    const clean = nextValue.trim().toLocaleUpperCase('tr-TR').slice(0, 80);
    const prev = (vehicle.musaitlik ?? '').trim();
    if (prev === clean) return;

    await upsertVehicleRecord(
      {
        ...vehicle,
        musaitlik: clean,
        updatedAt: new Date().toISOString(),
      },
      dates
    );
    await recordActivityLog({
      actor: currentActor(),
      action: 'update_availability',
      target: `${vehicle.plaka} · MÜSAİTLİK`,
      detail: `${prev || 'Boş'} → ${clean || 'Boş'}`,
    });
  };

  // NOT Save (max 500 chars)
  const handleSaveNote = async (vehicle: VehicleRecord, noteValue: string) => {
    const clean = noteValue.trim().slice(0, 500);
    const prev = (vehicle.not ?? '').trim();
    if (prev === clean) return;

    await upsertVehicleRecord(
      {
        ...vehicle,
        not: clean,
        updatedAt: new Date().toISOString(),
      },
      dates
    );
    const preview = clean.length > 80 ? `${clean.slice(0, 80)}…` : clean;
    await recordActivityLog({
      actor: currentActor(),
      action: 'update_note',
      target: `${vehicle.plaka} · NOT`,
      detail: clean ? `Not: "${preview}"` : 'Not temizlendi',
    });
  };

  // Date Column Add / Rename
  const handleSubmitDateColumn = async (targetIsoDate: string) => {
    if (dateModal.mode === 'rename' && dateModal.initialIsoDate) {
      const oldIso = dateModal.initialIsoDate;
      const { dates: nextDates, vehicles: nextVehicles } = renameDateColumnInState(
        dates,
        oldIso,
        targetIsoDate,
        vehicles
      );
      setDateModal({ open: false, mode: 'add', initialIsoDate: null });
      await commitBoardDatesAndVehicles(nextDates, nextVehicles);
      await recordActivityLog({
        actor: currentActor(),
        action: 'rename_date',
        target: `${formatIsoToDisplay(oldIso)} → ${formatIsoToDisplay(targetIsoDate)}`,
        detail: 'Tarih sütunu başlığı güncellendi',
      });
      return;
    }

    const plan = planDateColumnAddition(dates, [targetIsoDate], vehicles);
    setDateModal({ open: false, mode: 'add', initialIsoDate: null });

    const commitAdd = async () => {
      const applied = applyDateColumnAddition(dates, [targetIsoDate], vehicles);
      await commitBoardDatesAndVehicles(applied.dates, applied.vehicles);
      const evictedText =
        applied.evictedDates.length > 0
          ? ` (En eski ${applied.evictedDates.map((d) => d.displayDate).join(', ')} silindi)`
          : '';
      await recordActivityLog({
        actor: currentActor(),
        action: 'add_date',
        target: formatIsoToDisplay(targetIsoDate),
        detail: `Yeni tarih sütunu eklendi${evictedText}`,
      });
    };

    if (plan.requiresConfirmation) {
      setEvictionConfirm({
        open: true,
        plan,
        incomingDates: [targetIsoDate],
        onProceed: commitAdd,
      });
    } else {
      await commitAdd();
    }
  };

  // Bulk Import Commit
  const handleCommitImportPreview = async (preview: ImportPreviewResult) => {
    const applyMerge = async () => {
      const existingMap = new Map(vehicles.map((v) => [v.plaka, v]));
      let maxOrder = vehicles.reduce((max, v) => Math.max(max, v.order), -1);

      const allowAvailabilityImport = (editActor ?? getSessionActor()) === 'ENLOG';

      for (const row of preview.rows) {
        const existing = existingMap.get(row.plaka);
        if (existing) {
          existingMap.set(row.plaka, {
            ...existing,
            surucu: row.surucu,
            entries: row.entries,
            musaitlik: allowAvailabilityImport ? row.musaitlik : existing.musaitlik,
            not: row.not,
            updatedAt: new Date().toISOString(),
          });
        } else {
          maxOrder += 1;
          existingMap.set(row.plaka, {
            plaka: row.plaka,
            surucu: row.surucu,
            durum: row.durum,
            order: maxOrder,
            entries: row.entries,
            musaitlik: allowAvailabilityImport ? row.musaitlik : '',
            not: row.not,
            updatedAt: new Date().toISOString(),
          });
        }
      }

      const mergedVehicles = Array.from(existingMap.values()).sort((a, b) => a.order - b.order);
      const applied = applyDateColumnAddition(dates, preview.detectedDates, mergedVehicles);
      await commitBoardDatesAndVehicles(applied.dates, applied.vehicles);
      await recordActivityLog({
        actor: currentActor(),
        action: 'bulk_import',
        target: preview.sourceLabel,
        detail: `${preview.toAddCount} eklendi, ${preview.toUpdateCount} güncellendi`,
      });
    };

    if (preview.evictionPlan.requiresConfirmation) {
      setEvictionConfirm({
        open: true,
        plan: preview.evictionPlan,
        incomingDates: preview.detectedDates,
        onProceed: applyMerge,
      });
      return;
    }

    await applyMerge();
  };

  // Delete Row, Date Column, or All Activity Logs
  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.kind === 'row') {
      await deleteVehicleRecord(deleteConfirm.targetId);
      await recordActivityLog({
        actor: currentActor(),
        action: 'delete_row',
        target: deleteConfirm.targetId,
        detail: 'Araç satırı kalıcı olarak silindi',
      });
    } else if (deleteConfirm.kind === 'date') {
      const { dates: nextDates, vehicles: nextVehicles } = removeDateColumnFromState(
        dates,
        deleteConfirm.targetId,
        vehicles
      );
      await commitBoardDatesAndVehicles(nextDates, nextVehicles);
      await recordActivityLog({
        actor: currentActor(),
        action: 'delete_date',
        target: formatIsoToDisplay(deleteConfirm.targetId),
        detail: 'Tarih sütunu ve altındaki kayıtlar silindi',
      });
    } else {
      await clearAllActivityLogs();
    }
    setDeleteConfirm(null);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      <TopBar
        syncState={syncState}
        lastSyncedAt={lastSyncedAt}
        isUnlocked={isUnlocked}
        editActor={editActor}
        theme={theme}
        customPrimary={customPrimary}
        viewMode={viewMode}
        onThemeChange={setTheme}
        onCustomPrimaryChange={setCustomPrimary}
        onResetThemeDefault={() => {
          setTheme(DEFAULT_THEME_ID);
          setCustomPrimary(null);
        }}
        onViewModeChange={setViewMode}
        onToggleLock={handleToggleLock}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-[5px] sm:px-[8px] py-[6px] space-y-3">
        {bannerError && (
          <div
            role="alert"
            className="px-[6px] py-[4px] text-[11px] border rounded-[4px] flex items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            <span className="truncate">{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="underline shrink-0 cursor-pointer"
            >
              Kapat
            </button>
          </div>
        )}

        <ActionToolbar
          vehicleCount={vehicles.length}
          dateCount={dates.length}
          isUnlocked={isUnlocked}
          onAddVehicle={() =>
            requireUnlock(() =>
              setRowModal({ open: true, mode: 'create', vehicle: null })
            )
          }
          onAddDateColumn={() =>
            requireUnlock(() =>
              setDateModal({ open: true, mode: 'add', initialIsoDate: null })
            )
          }
          onOpenImport={() => requireUnlock(() => setImportModalOpen(true))}
          onDownloadTemplate={() => {
            try {
              downloadTemplateXlsx(dates, vehicles);
            } catch (err) {
              setBannerError(
                err instanceof Error ? err.message : 'Şablon dosyası indirilemedi.'
              );
            }
          }}
          onOpenActivityLog={() => setActivityModalOpen(true)}
        />

        {loading ? (
          <div
            className="border rounded-[4px] p-[6px] space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-8 rounded-[2px] animate-pulse"
                style={{ backgroundColor: 'var(--bg-muted)' }}
              />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div
            className="border rounded-[4px] p-[16px] text-center space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2 className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              Henüz Kayıtlı Araç Bulunmuyor
            </h2>
            <p className="text-[10px] max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
              Tabloya tekil araç ekleyebilir veya Excel/CSV/TXT dosyasından toplu içe aktarım
              yapabilirsiniz.
            </p>
            <div className="flex items-center justify-center gap-2 pt-[2px]">
              <button
                type="button"
                onClick={() =>
                  requireUnlock(() =>
                    setRowModal({ open: true, mode: 'create', vehicle: null })
                  )
                }
                className="px-[6px] py-[2px] text-[11px] font-medium rounded-[2px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                İlk Aracı Ekle
              </button>
              <button
                type="button"
                onClick={() => requireUnlock(() => setImportModalOpen(true))}
                className="px-[6px] py-[2px] text-[11px] font-medium border rounded-[2px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                Dosyadan İçe Aktar
              </button>
            </div>
          </div>
        ) : viewMode === 'card' ? (
          <TrackingCardList
            dates={dates}
            vehicles={vehicles}
            onEditCell={(vehicle, isoDate) =>
              requireUnlock(() => setCellModal({ open: true, vehicle, isoDate }))
            }
            onEditAvailability={(vehicle) =>
              requireEnlogUnlock(() => setAvailabilityModal({ open: true, vehicle }))
            }
            onEditNote={(vehicle) =>
              requireUnlock(() => setNoteModal({ open: true, vehicle }))
            }
            onEditRow={(vehicle) =>
              requireUnlock(() => setRowModal({ open: true, mode: 'edit', vehicle }))
            }
            onDeleteRow={(vehicle) =>
              requireUnlock(() =>
                setDeleteConfirm({
                  open: true,
                  kind: 'row',
                  targetId: vehicle.plaka,
                  title: `${vehicle.plaka} Kaydını Sil`,
                  description: `${vehicle.plaka} plakalı araç ve tüm tarih sütunlarındaki sefer kayıtları kalıcı olarak silinecek.`,
                })
              )
            }
          />
        ) : (
          <TrackingTable
            dates={dates}
            vehicles={vehicles}
            totals={totals}
            viewMode={viewMode}
            isUnlocked={isUnlocked}
            canEditAvailability={canEditAvailability}
            onEditCell={(vehicle, isoDate) =>
              requireUnlock(() => setCellModal({ open: true, vehicle, isoDate }))
            }
            onSelectAvailability={(vehicle, nextValue) =>
              requireEnlogUnlock(() => {
                void handleSaveAvailability(vehicle, nextValue);
              })
            }
            onEditAvailabilityManual={(vehicle) =>
              requireEnlogUnlock(() => setAvailabilityModal({ open: true, vehicle }))
            }
            onEditNote={(vehicle) =>
              requireUnlock(() => setNoteModal({ open: true, vehicle }))
            }
            onEditRow={(vehicle) =>
              requireUnlock(() => setRowModal({ open: true, mode: 'edit', vehicle }))
            }
            onDeleteRow={(vehicle) =>
              requireUnlock(() =>
                setDeleteConfirm({
                  open: true,
                  kind: 'row',
                  targetId: vehicle.plaka,
                  title: `${vehicle.plaka} Kaydını Sil`,
                  description: `${vehicle.plaka} plakalı araç ve tüm tarih sütunlarındaki sefer kayıtları kalıcı olarak silinecek.`,
                })
              )
            }
            onEditDateColumn={(isoDate) =>
              requireUnlock(() =>
                setDateModal({ open: true, mode: 'rename', initialIsoDate: isoDate })
              )
            }
            onDeleteDateColumn={(isoDate) =>
              requireUnlock(() =>
                setDeleteConfirm({
                  open: true,
                  kind: 'date',
                  targetId: isoDate,
                  title: `${formatIsoToDisplay(isoDate)} Tarih Sütununu Sil`,
                  description: `${formatIsoToDisplay(isoDate)} tarih sütunu ve bu tarih altındaki tüm araç sefer kayıtları kalıcı olarak silinecek.`,
                })
              )
            }
          />
        )}
      </main>

      {/* Non-sticky Footer */}
      <footer className="w-full mt-auto py-[5px] pl-[8px] text-left">
        <span className="text-[10px] italic text-[#808080]">Faris</span>
      </footer>

      {/* Modals */}
      <PinModal
        open={pinModalOpen}
        requiredActor={pinRequiredActor}
        onSuccess={handlePinSuccess}
        onCancel={() => {
          setPinModalOpen(false);
          setPinRequiredActor(null);
          setPendingAction(null);
        }}
      />

      <ActivityLogModal
        open={activityModalOpen}
        logs={activityLogs}
        onClearAll={() =>
          requireUnlock(() =>
            setDeleteConfirm({
              open: true,
              kind: 'activity_logs',
              targetId: 'all',
              title: 'Tüm Son İşlemleri Sil',
              description:
                'Son İşlemler geçmişindeki tüm kayıtlar veritabanından kalıcı olarak silinecek.',
            })
          )
        }
        onClose={() => setActivityModalOpen(false)}
      />

      <RowEditorModal
        open={rowModal.open}
        mode={rowModal.mode}
        initialVehicle={rowModal.vehicle}
        dates={dates}
        existingPlates={vehicles.map((v) => v.plaka)}
        canEditAvailability={canEditAvailability}
        onSave={handleSaveRow}
        onClose={() => setRowModal({ open: false, mode: 'create', vehicle: null })}
      />

      <CellEditModal
        open={cellModal.open}
        vehicle={cellModal.vehicle}
        isoDate={cellModal.isoDate}
        onSave={handleSaveCell}
        onClose={() => setCellModal({ open: false, vehicle: null, isoDate: null })}
      />

      <AvailabilityEditModal
        open={availabilityModal.open}
        vehicle={availabilityModal.vehicle}
        onSave={handleSaveAvailability}
        onClose={() => setAvailabilityModal({ open: false, vehicle: null })}
      />

      <NoteEditModal
        open={noteModal.open}
        vehicle={noteModal.vehicle}
        onSave={handleSaveNote}
        onClose={() => setNoteModal({ open: false, vehicle: null })}
      />

      <DateColumnModal
        open={dateModal.open}
        mode={dateModal.mode}
        initialIsoDate={dateModal.initialIsoDate}
        existingDates={dates}
        onSubmitDate={(iso) => void handleSubmitDateColumn(iso)}
        onClose={() => setDateModal({ open: false, mode: 'add', initialIsoDate: null })}
      />

      <ImportModal
        open={importModalOpen}
        existingDates={dates}
        existingVehicles={vehicles}
        onCommitPreview={handleCommitImportPreview}
        onClose={() => setImportModalOpen(false)}
      />

      <DateEvictionModal
        open={Boolean(evictionConfirm?.open)}
        plan={evictionConfirm?.plan ?? null}
        incomingDates={evictionConfirm?.incomingDates ?? []}
        onConfirm={() => {
          const run = evictionConfirm?.onProceed;
          setEvictionConfirm(null);
          if (run) void run();
        }}
        onCancel={() => setEvictionConfirm(null)}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteConfirm?.open)}
        title={deleteConfirm?.title ?? ''}
        description={deleteConfirm?.description ?? ''}
        confirmLabel="Kalıcı Olarak Sil"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm(null)}
      />
    </div>
  );
}

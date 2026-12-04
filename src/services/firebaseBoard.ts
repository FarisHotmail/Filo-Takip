import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  onSnapshot,
  orderBy,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  setDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { SEED_DATES, SEED_VEHICLES } from '../data/seedData';
import type {
  ActivityAction,
  ActivityLogRecord,
  BoardMeta,
  EditActor,
  RowStatus,
  SyncState,
  VehicleRecord,
} from '../types/tracking';
import { MAX_DATE_COLUMNS, sortDatesChronologically } from '../utils/dateRules';
import { normalizePlate } from '../utils/importExport';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let app: FirebaseApp;
let db: Firestore;
let auth: Auth;

function initFirebase(): { app: FirebaseApp; db: Firestore; auth: Auth } {
  if (!app) {
    app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    try {
      db = initializeFirestore(
        app,
        {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager(),
          }),
        },
        firebaseConfig.firestoreDatabaseId
      );
    } catch {
      db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    }
  }
  return { app, db, auth };
}

const services = initFirebase();
export const firestoreDb = services.db;
export const firebaseAuth = services.auth;

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = firebaseAuth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(firestoreDb, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore offline or configuration issue detected.');
      return false;
    }
    return navigator.onLine;
  }
}

const VALID_STATUSES = new Set<RowStatus>(['normal', 'priority', 'warning', 'inactive']);

function sanitizeVehiclePayload(
  vehicle: VehicleRecord,
  allowedDates?: string[]
): VehicleRecord {
  const plaka = normalizePlate(vehicle.plaka).slice(0, 16);
  const surucu = String(vehicle.surucu ?? '').trim().slice(0, 80);
  const durum: RowStatus = VALID_STATUSES.has(vehicle.durum) ? vehicle.durum : 'normal';
  const order = Math.max(0, Math.min(100000, Math.floor(Number(vehicle.order) || 0)));
  const musaitlik = String(vehicle.musaitlik ?? '').trim().slice(0, 80);
  const not = String(vehicle.not ?? '').trim().slice(0, 500);
  const allowedSet = allowedDates ? new Set(allowedDates.slice(0, MAX_DATE_COLUMNS)) : null;

  const entries: Record<string, string> = {};
  const entryKeys = Object.keys(vehicle.entries ?? {}).sort();
  for (const key of entryKeys) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
    if (allowedSet && !allowedSet.has(key)) continue;
    const val = String(vehicle.entries[key] ?? '').trim().slice(0, 160);
    if (val.length > 0 && Object.keys(entries).length < MAX_DATE_COLUMNS) {
      entries[key] = val;
    }
  }

  return {
    plaka,
    surucu,
    durum,
    order,
    entries,
    musaitlik,
    not,
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeBoardMetaPayload(dates: string[]): BoardMeta {
  const sorted = sortDatesChronologically(dates).slice(-MAX_DATE_COLUMNS);
  return {
    dates: sorted,
    updatedAt: new Date().toISOString(),
  };
}

let seedPromise: Promise<void> | null = null;

export async function seedInitialBoardIfEmpty(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const metaSnap = await getDocs(collection(firestoreDb, 'board_meta'));
      const vehiclesSnap = await getDocs(collection(firestoreDb, 'vehicles'));
      if (!metaSnap.empty || !vehiclesSnap.empty) {
        return;
      }

      const batch = writeBatch(firestoreDb);
      const metaPayload = sanitizeBoardMetaPayload(SEED_DATES);
      batch.set(doc(firestoreDb, 'board_meta', 'main'), metaPayload);

      for (const item of SEED_VEHICLES) {
        const clean = sanitizeVehiclePayload(item, metaPayload.dates);
        batch.set(doc(firestoreDb, 'vehicles', clean.plaka), clean);
      }

      await batch.commit();
    } catch (error) {
      console.warn('Initial seed skipped or deferred:', error);
    }
  })();
  return seedPromise;
}

export function subscribeBoardData(callbacks: {
  onDates: (dates: string[], fromCache: boolean, hasPendingWrites: boolean) => void;
  onVehicles: (vehicles: VehicleRecord[], fromCache: boolean, hasPendingWrites: boolean) => void;
  onSyncState: (state: SyncState) => void;
  onError: (err: Error) => void;
}): () => void {
  let metaLoaded = false;
  let vehiclesLoaded = false;
  let metaFromCache = false;
  let vehiclesFromCache = false;
  let metaPending = false;
  let vehiclesPending = false;

  const emitSync = () => {
    if (!navigator.onLine) {
      callbacks.onSyncState('offline-cache');
      return;
    }
    if (!metaLoaded || !vehiclesLoaded || metaPending || vehiclesPending) {
      callbacks.onSyncState('syncing');
      return;
    }
    if (metaFromCache && vehiclesFromCache) {
      callbacks.onSyncState('offline-cache');
      return;
    }
    callbacks.onSyncState('synced');
  };

  const unsubMeta = onSnapshot(
    doc(firestoreDb, 'board_meta', 'main'),
    { includeMetadataChanges: true },
    (snapshot) => {
      metaLoaded = true;
      metaFromCache = snapshot.metadata.fromCache;
      metaPending = snapshot.metadata.hasPendingWrites;

      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<BoardMeta>;
        const dates = sortDatesChronologically(Array.isArray(data.dates) ? data.dates : []).slice(
          -MAX_DATE_COLUMNS
        );
        callbacks.onDates(dates, metaFromCache, metaPending);
      } else {
        if (!snapshot.metadata.fromCache) {
          void seedInitialBoardIfEmpty();
        }
        callbacks.onDates(SEED_DATES, metaFromCache, metaPending);
      }
      emitSync();
    },
    (error) => {
      callbacks.onSyncState('error');
      try {
        handleFirestoreError(error, OperationType.GET, 'board_meta/main');
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const unsubVehicles = onSnapshot(
    query(collection(firestoreDb, 'vehicles'), orderBy('order', 'asc')),
    { includeMetadataChanges: true },
    (snapshot) => {
      vehiclesLoaded = true;
      vehiclesFromCache = snapshot.metadata.fromCache;
      vehiclesPending = snapshot.metadata.hasPendingWrites;

      const list: VehicleRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Partial<VehicleRecord>;
        if (data && data.plaka) {
          list.push({
            plaka: data.plaka,
            surucu: data.surucu ?? '',
            durum: data.durum && VALID_STATUSES.has(data.durum) ? data.durum : 'normal',
            order: typeof data.order === 'number' ? data.order : 0,
            entries: data.entries ?? {},
            musaitlik: data.musaitlik ?? '',
            not: data.not ?? '',
            updatedAt: data.updatedAt ?? '',
          });
        }
      });

      callbacks.onVehicles(list, vehiclesFromCache, vehiclesPending);
      emitSync();
    },
    (error) => {
      callbacks.onSyncState('error');
      try {
        handleFirestoreError(error, OperationType.LIST, 'vehicles');
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const handleOnline = () => emitSync();
  const handleOffline = () => callbacks.onSyncState('offline-cache');
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  return () => {
    unsubMeta();
    unsubVehicles();
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

export const ACTIVITY_LOG_LIMIT = 100;

export function subscribeActivityLogs(
  onLogs: (logs: ActivityLogRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(firestoreDb, 'activity_logs'),
    orderBy('createdAt', 'desc'),
    limit(ACTIVITY_LOG_LIMIT)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const logs: ActivityLogRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Omit<ActivityLogRecord, 'id'>;
        if (data && data.actor && data.target) {
          logs.push({
            id: docSnap.id,
            actor: data.actor,
            action: data.action,
            target: data.target,
            detail: data.detail ?? '',
            createdAt: data.createdAt ?? '',
          });
        }
      });
      onLogs(logs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'activity_logs');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function recordActivityLog(entry: {
  actor: EditActor | null;
  action: ActivityAction;
  target: string;
  detail: string;
}): Promise<void> {
  const actor: EditActor = entry.actor === 'FASDAT' ? 'FASDAT' : 'ENLOG';
  const rand = Math.random().toString(36).slice(2, 8);
  const logId = `log_${Date.now()}_${rand}`;
  const payload = {
    actor,
    action: String(entry.action).slice(0, 40),
    target: String(entry.target || 'TABLO').trim().slice(0, 120),
    detail: String(entry.detail ?? '').trim().slice(0, 240),
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(firestoreDb, 'activity_logs', logId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `activity_logs/${logId}`);
  }
}

export async function clearAllActivityLogs(): Promise<number> {
  try {
    const snap = await getDocs(collection(firestoreDb, 'activity_logs'));
    if (snap.empty) return 0;

    const docs = snap.docs;
    const chunkSize = 400;
    for (let i = 0; i < docs.length; i += chunkSize) {
      const batch = writeBatch(firestoreDb);
      for (const docSnap of docs.slice(i, i + chunkSize)) {
        batch.delete(docSnap.ref);
      }
      await batch.commit();
    }
    return docs.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'activity_logs');
  }
}

export async function upsertVehicleRecord(
  vehicle: VehicleRecord,
  allowedDates: string[],
  previousPlaka?: string
): Promise<void> {
  const clean = sanitizeVehiclePayload(vehicle, allowedDates);
  const path = `vehicles/${clean.plaka}`;
  try {
    if (previousPlaka && previousPlaka !== clean.plaka) {
      const batch = writeBatch(firestoreDb);
      batch.set(doc(firestoreDb, 'vehicles', clean.plaka), clean);
      batch.delete(doc(firestoreDb, 'vehicles', previousPlaka));
      await batch.commit();
      return;
    }
    await setDoc(doc(firestoreDb, 'vehicles', clean.plaka), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVehicleRecord(plaka: string): Promise<void> {
  const path = `vehicles/${plaka}`;
  try {
    await deleteDoc(doc(firestoreDb, 'vehicles', plaka));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function commitBoardDatesAndVehicles(
  nextDates: string[],
  nextVehicles: VehicleRecord[]
): Promise<void> {
  try {
    const cleanMeta = sanitizeBoardMetaPayload(nextDates);
    const chunkSize = 400;
    if (nextVehicles.length === 0) {
      await setDoc(doc(firestoreDb, 'board_meta', 'main'), cleanMeta);
      return;
    }

    for (let i = 0; i < nextVehicles.length; i += chunkSize) {
      const batch = writeBatch(firestoreDb);
      if (i === 0) {
        batch.set(doc(firestoreDb, 'board_meta', 'main'), cleanMeta);
      }
      const chunk = nextVehicles.slice(i, i + chunkSize);
      for (const v of chunk) {
        const cleanV = sanitizeVehiclePayload(v, cleanMeta.dates);
        batch.set(doc(firestoreDb, 'vehicles', cleanV.plaka), cleanV);
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'board_meta/main + vehicles');
  }
}

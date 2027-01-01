export type PracticeSource = 'manual' | 'metronome' | 'tuner' | 'songs';

export interface LessonSyncState {
  completed: boolean;
  updatedAt: string;
}

export interface PracticeSession {
  id: string;
  /** Local calendar date in YYYY-MM-DD */
  date: string;
  durationMinutes: number;
  source: PracticeSource;
  note?: string;
  createdAt: string;
}

export interface SongPreference {
  bookmarked: boolean;
  transpose: number;
  updatedAt: string;
}

export interface SyncPayload {
  lessonStates: Record<string, LessonSyncState>;
  practiceSessions: PracticeSession[];
  songPreferences: Record<string, SongPreference>;
}

export type SyncMode = 'unknown' | 'neon' | 'local-only';

export interface LocalSyncStore {
  syncCode: string;
  lastSyncedAt: string | null;
  syncMode: SyncMode;
  payload: SyncPayload;
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  totalMinutes: number;
  todayMinutes: number;
  sessionsCount: number;
}

export type SyncResultStatus =
  | 'synced'
  | 'local-only'
  | 'offline'
  | 'pin-required'
  | 'error';

export interface SyncResult {
  status: SyncResultStatus;
  message: string;
  store: LocalSyncStore;
}

const SYNC_STORE_KEY = 'uki-sync-state-v1';
const LEGACY_LESSONS_KEY = 'uki-completed-lessons-v1';

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `uki-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function generateSyncCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `UKI-${suffix}`;
}

export function normalizeSyncCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').trim();
}

function createEmptyStore(): LocalSyncStore {
  return {
    syncCode: '',
    lastSyncedAt: null,
    syncMode: 'unknown',
    payload: {
      lessonStates: {},
      practiceSessions: [],
      songPreferences: {},
    },
  };
}

export function loadSyncStore(): LocalSyncStore {
  try {
    const raw = window.localStorage.getItem(SYNC_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalSyncStore>;
      return {
        syncCode: typeof parsed.syncCode === 'string' ? parsed.syncCode : '',
        lastSyncedAt:
          typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
        syncMode:
          parsed.syncMode === 'neon' || parsed.syncMode === 'local-only'
            ? parsed.syncMode
            : 'unknown',
        payload: {
          lessonStates:
            parsed.payload && typeof parsed.payload.lessonStates === 'object'
              ? parsed.payload.lessonStates
              : {},
          practiceSessions:
            parsed.payload && Array.isArray(parsed.payload.practiceSessions)
              ? parsed.payload.practiceSessions
              : [],
          songPreferences:
            parsed.payload && typeof parsed.payload.songPreferences === 'object'
              ? parsed.payload.songPreferences
              : {},
        },
      };
    }

    // Migrate Step 2 completed lessons cleanly on first load
    const legacyRaw = window.localStorage.getItem(LEGACY_LESSONS_KEY);
    const store = createEmptyStore();
    if (legacyRaw) {
      const legacyIds = JSON.parse(legacyRaw);
      if (Array.isArray(legacyIds)) {
        const nowIso = new Date().toISOString();
        legacyIds.forEach((id) => {
          if (typeof id === 'string') {
            store.payload.lessonStates[id] = {
              completed: true,
              updatedAt: nowIso,
            };
          }
        });
      }
    }
    return store;
  } catch {
    return createEmptyStore();
  }
}

export function saveSyncStore(store: LocalSyncStore): void {
  try {
    window.localStorage.setItem(SYNC_STORE_KEY, JSON.stringify(store));
    // Keep legacy key mirrored for backward compatibility
    const completedIds = getCompletedLessonIds(store);
    window.localStorage.setItem(LEGACY_LESSONS_KEY, JSON.stringify(completedIds));
  } catch {
    // Ignore storage quota or privacy mode restrictions.
  }
}

export function getCompletedLessonIds(store: LocalSyncStore): string[] {
  return Object.entries(store.payload.lessonStates)
    .filter(([, state]) => state.completed)
    .map(([id]) => id);
}

export function setLessonCompleted(
  store: LocalSyncStore,
  lessonId: string,
  completed: boolean
): LocalSyncStore {
  const next: LocalSyncStore = {
    ...store,
    payload: {
      ...store.payload,
      lessonStates: {
        ...store.payload.lessonStates,
        [lessonId]: {
          completed,
          updatedAt: new Date().toISOString(),
        },
      },
    },
  };
  saveSyncStore(next);
  return next;
}

export function logPracticeSession(
  store: LocalSyncStore,
  durationMinutes: number,
  source: PracticeSource,
  note?: string
): LocalSyncStore {
  const minutes = Math.max(1, Math.min(600, Math.round(durationMinutes)));
  const session: PracticeSession = {
    id: generateId(),
    date: getTodayDateString(),
    durationMinutes: minutes,
    source,
    note,
    createdAt: new Date().toISOString(),
  };

  const next: LocalSyncStore = {
    ...store,
    payload: {
      ...store.payload,
      practiceSessions: [session, ...store.payload.practiceSessions].slice(0, 500),
    },
  };
  saveSyncStore(next);
  return next;
}

/**
 * Convenience helper for non-Learn tabs (Metronome / Tuner / Songs) to log
 * practice time directly into the offline store.
 */
export function recordPracticeMinutes(
  durationMinutes: number,
  source: PracticeSource,
  note?: string
): LocalSyncStore {
  const current = loadSyncStore();
  return logPracticeSession(current, durationMinutes, source, note);
}

export function updateSongPreference(
  store: LocalSyncStore,
  songId: string,
  patch: Partial<Pick<SongPreference, 'bookmarked' | 'transpose'>>
): LocalSyncStore {
  const prev = store.payload.songPreferences[songId] ?? {
    bookmarked: false,
    transpose: 0,
    updatedAt: new Date(0).toISOString(),
  };

  const nextPref: SongPreference = {
    bookmarked: patch.bookmarked ?? prev.bookmarked,
    transpose:
      patch.transpose !== undefined
        ? Math.max(-6, Math.min(6, patch.transpose))
        : prev.transpose,
    updatedAt: new Date().toISOString(),
  };

  const next: LocalSyncStore = {
    ...store,
    payload: {
      ...store.payload,
      songPreferences: {
        ...store.payload.songPreferences,
        [songId]: nextPref,
      },
    },
  };
  saveSyncStore(next);
  return next;
}

export function computeStreakStats(sessions: PracticeSession[]): StreakStats {
  const today = getTodayDateString();
  let totalMinutes = 0;
  let todayMinutes = 0;
  const uniqueDates = new Set<string>();

  for (const session of sessions) {
    const mins = Math.max(0, Number(session.durationMinutes) || 0);
    totalMinutes += mins;
    if (session.date === today) {
      todayMinutes += mins;
    }
    if (session.date && /^\d{4}-\d{2}-\d{2}$/.test(session.date)) {
      uniqueDates.add(session.date);
    }
  }

  const sortedDates = Array.from(uniqueDates).sort(); // ascending
  if (sortedDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalMinutes,
      todayMinutes,
      sessionsCount: sessions.length,
    };
  }

  const toDayNum = (dateStr: string): number => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  };

  // Longest streak
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    if (toDayNum(sortedDates[i]) - toDayNum(sortedDates[i - 1]) === 1) {
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  // Current streak (counts if latest session is today or yesterday)
  const todayNum = toDayNum(today);
  const latestNum = toDayNum(sortedDates[sortedDates.length - 1]);
  let currentStreak = 0;

  if (todayNum - latestNum <= 1) {
    currentStreak = 1;
    for (let i = sortedDates.length - 2; i >= 0; i--) {
      if (toDayNum(sortedDates[i + 1]) - toDayNum(sortedDates[i]) === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalMinutes,
    todayMinutes,
    sessionsCount: sessions.length,
  };
}

export function mergeSyncPayloads(
  local: SyncPayload,
  remote: SyncPayload
): SyncPayload {
  // Lesson states: Last-Write-Wins per lesson
  const lessonStates: Record<string, LessonSyncState> = {
    ...local.lessonStates,
  };
  for (const [id, remoteState] of Object.entries(remote.lessonStates)) {
    const localState = lessonStates[id];
    if (
      !localState ||
      Date.parse(remoteState.updatedAt) >= Date.parse(localState.updatedAt)
    ) {
      lessonStates[id] = remoteState;
    }
  }

  // Practice sessions: idempotent union by id
  const sessionMap = new Map<string, PracticeSession>();
  for (const s of [...remote.practiceSessions, ...local.practiceSessions]) {
    if (s && s.id) {
      sessionMap.set(s.id, s);
    }
  }
  const practiceSessions = Array.from(sessionMap.values())
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    })
    .slice(0, 500);

  // Song preferences: Last-Write-Wins per song
  const songPreferences: Record<string, SongPreference> = {
    ...local.songPreferences,
  };
  for (const [id, remotePref] of Object.entries(remote.songPreferences)) {
    const localPref = songPreferences[id];
    if (
      !localPref ||
      Date.parse(remotePref.updatedAt) >= Date.parse(localPref.updatedAt)
    ) {
      songPreferences[id] = remotePref;
    }
  }

  return {
    lessonStates,
    practiceSessions,
    songPreferences,
  };
}

export async function probeServerHealth(): Promise<SyncMode> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'local-only';
  }
  try {
    const response = await fetch('/api/health', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return 'local-only';
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return 'local-only';
    const data = (await response.json()) as { dbConfigured?: boolean };
    return data.dbConfigured ? 'neon' : 'local-only';
  } catch {
    return 'local-only';
  }
}

export async function syncWithServer(
  store: LocalSyncStore,
  pin?: string
): Promise<SyncResult> {
  const cleanCode = normalizeSyncCode(store.syncCode);
  if (cleanCode.replace(/[^A-Z0-9]/g, '').length < 4) {
    return {
      status: 'error',
      message: 'Enter or generate a sync code (at least 4 characters) first.',
      store,
    };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'offline',
      message: 'Offline — your practice is saved locally and ready to sync later.',
      store,
    };
  }

  try {
    const response = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        syncCode: cleanCode,
        pin: pin?.trim() || undefined,
        payload: store.payload,
      }),
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      const next: LocalSyncStore = {
        ...store,
        syncCode: cleanCode,
        syncMode: 'local-only',
      };
      saveSyncStore(next);
      return {
        status: 'local-only',
        message:
          'Local-only mode — deploy on Vercel with Neon Postgres to enable cross-device sync.',
        store: next,
      };
    }

    const data = (await response.json()) as {
      ok?: boolean;
      configured?: boolean;
      mode?: SyncMode;
      syncedAt?: string;
      pinRequired?: boolean;
      error?: string;
      payload?: SyncPayload;
    };

    if (response.status === 503 || data.configured === false) {
      const next: LocalSyncStore = {
        ...store,
        syncCode: cleanCode,
        syncMode: 'local-only',
      };
      saveSyncStore(next);
      return {
        status: 'local-only',
        message:
          'Local-only mode — no DATABASE_URL configured yet. Progress remains safe on this device.',
        store: next,
      };
    }

    if (response.status === 401 || data.pinRequired) {
      return {
        status: 'pin-required',
        message: data.error || 'Enter the PIN for this sync code.',
        store,
      };
    }

    if (!response.ok || !data.payload) {
      return {
        status: 'error',
        message: data.error || 'Sync failed. Your local progress is safe.',
        store,
      };
    }

    const merged = mergeSyncPayloads(store.payload, data.payload);
    const next: LocalSyncStore = {
      ...store,
      syncCode: cleanCode,
      syncMode: 'neon',
      lastSyncedAt: data.syncedAt ?? new Date().toISOString(),
      payload: merged,
    };
    saveSyncStore(next);

    return {
      status: 'synced',
      message: 'Synced cleanly with Neon Postgres.',
      store: next,
    };
  } catch {
    return {
      status: 'offline',
      message: 'Could not reach sync server — saved safely on this device.',
      store,
    };
  }
}

export function formatLastSynced(iso: string | null): string {
  if (!iso) return 'Not synced yet';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 'Not synced yet';
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(ts).toLocaleDateString();
}

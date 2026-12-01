import type { SessionRecord, ThemeMode, UserProfile, UserStats } from '../types/typing';
import { CERTIFICATE_MIN_WPM, getRankForWpm, getUnlockedTiers } from './ranks';

const LS_PROFILE_KEY = 'type_mandal_profile_v1';
const LS_SESSIONS_KEY = 'type_mandal_sessions_v1';
const LS_THEME_KEY = 'type_mandal_theme_v1';

const IDB_NAME = 'TypeMandalDB';
const IDB_VERSION = 1;
const STORE_KV = 'kv_backup';

export interface StorageBackupStatus {
  localStorageReady: boolean;
  indexedDbReady: boolean;
  restoredFromBackup: boolean;
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readonly');
      const store = tx.objectStore(STORE_KV);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<boolean> {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const store = tx.objectStore(STORE_KV);
      store.put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function lsGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function lsSet<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function generateDeviceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const partA = Array.from(bytes.slice(0, 4))
    .map((b) => chars[b % chars.length])
    .join('');
  const partB = Array.from(bytes.slice(4, 8))
    .map((b) => chars[b % chars.length])
    .join('');
  return `TM-${partA}-${partB}`;
}

export function createNewProfile(name: string): UserProfile {
  const now = new Date().toISOString();
  return {
    name: name.trim(),
    deviceId: generateDeviceId(),
    createdAt: now,
    updatedAt: now,
  };
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  lsSet(LS_PROFILE_KEY, profile);
  await idbSet('profile', profile);
}

export async function saveSessions(sessions: SessionRecord[]): Promise<void> {
  // Keep up to 300 most recent sessions cleanly stored offline
  const trimmed = sessions.slice(0, 300);
  lsSet(LS_SESSIONS_KEY, trimmed);
  await idbSet('sessions', trimmed);
}

export function loadSavedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(LS_THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'dark';
}

export async function saveTheme(theme: ThemeMode): Promise<void> {
  try {
    localStorage.setItem(LS_THEME_KEY, theme);
  } catch {
    // ignore
  }
  await idbSet('theme', theme);
}

export async function hydrateDeviceData(): Promise<{
  profile: UserProfile | null;
  sessions: SessionRecord[];
  theme: ThemeMode;
  status: StorageBackupStatus;
}> {
  let localStorageReady = true;
  try {
    localStorage.setItem('__tm_probe__', '1');
    localStorage.removeItem('__tm_probe__');
  } catch {
    localStorageReady = false;
  }

  const lsProfile = lsGet<UserProfile>(LS_PROFILE_KEY);
  const lsSessions = lsGet<SessionRecord[]>(LS_SESSIONS_KEY) ?? [];
  const lsThemeRaw = (() => {
    try {
      const val = localStorage.getItem(LS_THEME_KEY);
      return val === 'light' || val === 'dark' ? val : null;
    } catch {
      return null;
    }
  })();

  const [idbProfile, idbSessions, idbTheme] = await Promise.all([
    idbGet<UserProfile>('profile'),
    idbGet<SessionRecord[]>('sessions'),
    idbGet<ThemeMode>('theme'),
  ]);

  const dbCheck = await openDB();
  const indexedDbReady = dbCheck !== null;

  let restoredFromBackup = false;

  // Resolve authoritative profile (prefer newer updatedAt, restore if localStorage was wiped)
  let profile: UserProfile | null = null;
  if (lsProfile && idbProfile) {
    profile =
      new Date(idbProfile.updatedAt).getTime() > new Date(lsProfile.updatedAt).getTime()
        ? idbProfile
        : lsProfile;
  } else if (lsProfile) {
    profile = lsProfile;
    await idbSet('profile', lsProfile);
  } else if (idbProfile) {
    profile = idbProfile;
    restoredFromBackup = true;
    lsSet(LS_PROFILE_KEY, idbProfile);
  }

  // Merge sessions by unique ID so nothing is ever lost between localStorage and IndexedDB
  const sessionMap = new Map<string, SessionRecord>();
  for (const s of idbSessions ?? []) {
    if (s && s.id) sessionMap.set(s.id, s);
  }
  for (const s of lsSessions) {
    if (s && s.id) sessionMap.set(s.id, s);
  }
  const mergedSessions = Array.from(sessionMap.values())
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 300);

  if (lsSessions.length === 0 && (idbSessions?.length ?? 0) > 0) {
    restoredFromBackup = true;
  }
  if (mergedSessions.length > 0) {
    lsSet(LS_SESSIONS_KEY, mergedSessions);
    await idbSet('sessions', mergedSessions);
  }

  const theme: ThemeMode = lsThemeRaw ?? idbTheme ?? 'dark';
  if (!lsThemeRaw && idbTheme) {
    try {
      localStorage.setItem(LS_THEME_KEY, idbTheme);
    } catch {
      // ignore
    }
  }

  return {
    profile,
    sessions: mergedSessions,
    theme,
    status: {
      localStorageReady,
      indexedDbReady,
      restoredFromBackup,
    },
  };
}

export function computeUserStats(sessions: SessionRecord[]): UserStats {
  if (sessions.length === 0) {
    return {
      bestWpm: 0,
      bestTestWpm: 0,
      bestTestSession: null,
      bestOverallSession: null,
      averageWpm: 0,
      averageAccuracy: 0,
      totalSessions: 0,
      totalPracticeSeconds: 0,
      currentRank: 'beginner',
      unlockedTiers: ['beginner'],
      certificateEligibleSession: null,
    };
  }

  let bestOverallSession = sessions[0];
  let bestTestSession: SessionRecord | null = null;
  let wpmSum = 0;
  let accSum = 0;
  let totalSec = 0;

  for (const s of sessions) {
    wpmSum += s.wpm;
    accSum += s.accuracy;
    totalSec += s.elapsedSec;

    if (
      s.wpm > bestOverallSession.wpm ||
      (s.wpm === bestOverallSession.wpm && s.accuracy > bestOverallSession.accuracy)
    ) {
      bestOverallSession = s;
    }

    if (s.mode === 'test') {
      if (
        !bestTestSession ||
        s.wpm > bestTestSession.wpm ||
        (s.wpm === bestTestSession.wpm && s.accuracy > bestTestSession.accuracy)
      ) {
        bestTestSession = s;
      }
    }
  }

  const bestWpm = bestOverallSession.wpm;
  const bestTestWpm = bestTestSession?.wpm ?? 0;
  const averageWpm = Math.round(wpmSum / sessions.length);
  const averageAccuracy = Math.round((accSum / sessions.length) * 10) / 10;
  const currentRank = getRankForWpm(bestWpm);
  const unlockedTiers = getUnlockedTiers(bestWpm);

  // Prefer the best Test session for the official certificate if >= 20 WPM,
  // otherwise allow the best overall qualifying session >= 20 WPM
  let certificateEligibleSession: SessionRecord | null = null;
  if (bestTestSession && bestTestSession.wpm >= CERTIFICATE_MIN_WPM) {
    certificateEligibleSession = bestTestSession;
  } else if (bestOverallSession.wpm >= CERTIFICATE_MIN_WPM) {
    certificateEligibleSession = bestOverallSession;
  }

  return {
    bestWpm,
    bestTestWpm,
    bestTestSession,
    bestOverallSession,
    averageWpm,
    averageAccuracy,
    totalSessions: sessions.length,
    totalPracticeSeconds: totalSec,
    currentRank,
    unlockedTiers,
    certificateEligibleSession,
  };
}

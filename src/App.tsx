/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Keyboard, Moon, Sun, User } from 'lucide-react';
import type {
  AppTab,
  CertificateData,
  SessionRecord,
  ThemeMode,
  UserProfile,
} from './types/typing';
import {
  computeUserStats,
  createNewProfile,
  hydrateDeviceData,
  loadSavedTheme,
  saveProfile,
  saveSessions,
  saveTheme,
  type StorageBackupStatus,
} from './lib/storage';
import { getRankMeta } from './lib/ranks';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { RankMedalIcon, TypeMandalLogo } from './components/TypeMandalLogo';
import { OnboardingSplash } from './components/OnboardingSplash';
import { TypingArena } from './components/TypingArena';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';
import { CertificateModal } from './components/CertificateModal';
import { PWAInstallButton } from './components/PWAInstallButton';

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [theme, setTheme] = useState<ThemeMode>(() => loadSavedTheme());
  const [storageStatus, setStorageStatus] = useState<StorageBackupStatus>({
    localStorageReady: true,
    indexedDbReady: true,
    restoredFromBackup: false,
  });

  const [activeTab, setActiveTab] = useState<AppTab>('type');
  const [isTypingRunning, setIsTypingRunning] = useState(false);
  const [certificatePreview, setCertificatePreview] = useState<CertificateData | null>(
    null
  );

  const isOnline = useOnlineStatus();

  // Apply dark/light class on <html> and keep browser theme-color meta synced
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0E1116' : '#F7F8FA');
    }
  }, [theme]);

  // Hydrate user profile & sessions from localStorage + IndexedDB backup
  useEffect(() => {
    let active = true;
    hydrateDeviceData().then((res) => {
      if (!active) return;
      setProfile(res.profile);
      setSessions(res.sessions);
      setTheme(res.theme);
      setStorageStatus(res.status);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => computeUserStats(sessions), [sessions]);
  const rankMeta = useMemo(() => getRankMeta(stats.currentRank), [stats.currentRank]);

  const handleCreateProfile = useCallback(async (name: string) => {
    const newProfile = createNewProfile(name);
    setProfile(newProfile);
    await saveProfile(newProfile);
  }, []);

  const handleUpdateName = useCallback(
    async (newName: string) => {
      if (!profile) return;
      const updated: UserProfile = {
        ...profile,
        name: newName,
        updatedAt: new Date().toISOString(),
      };
      setProfile(updated);
      await saveProfile(updated);
    },
    [profile]
  );

  const handleSessionComplete = useCallback(async (record: SessionRecord) => {
    setSessions((prev) => {
      const next = [record, ...prev].slice(0, 300);
      void saveSessions(next);
      return next;
    });
  }, []);

  const handleThemeChange = useCallback((nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    void saveTheme(nextTheme);
  }, []);

  const toggleThemeQuick = useCallback(() => {
    handleThemeChange(theme === 'dark' ? 'light' : 'dark');
  }, [theme, handleThemeChange]);

  // Brief clean loading state while checking IndexedDB backup
  if (!hydrated) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#F7F8FA] dark:bg-[#0E1116]">
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
          <TypeMandalLogo size={36} />
          <span className="font-display text-lg font-semibold">Type Mandal</span>
        </div>
      </div>
    );
  }

  // First launch local profile setup
  if (!profile) {
    return <OnboardingSplash onCreateProfile={handleCreateProfile} />;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F7F8FA] dark:bg-[#0E1116] text-slate-900 dark:text-[#E6EAF0] transition-colors duration-150">
      {/* Compact Top Profile & Navigation Bar (<= 56px height) */}
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F7F8FA]/90 dark:bg-[#0E1116]/90 backdrop-blur-md">
        <div className="max-w-6xl h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Custom SVG Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('type')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
          >
            <TypeMandalLogo size={30} />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Type Mandal
            </span>
          </button>

          {/* Zone 2: Clean Desktop Navigation Links (hidden while actively typing for zero clutter) */}
          <nav
            aria-label="Primary navigation"
            className={`hidden md:flex items-center gap-7 text-sm font-medium transition-opacity duration-150 ${
              isTypingRunning ? 'opacity-25 hover:opacity-100' : 'opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('type')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'type'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Type
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'progress'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Progress
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'profile'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Profile
            </button>
          </nav>

          {/* Zone 3: User Name + Earned Rank Badge & Quick Theme Switch */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              title={`${profile.name} — ${rankMeta.label} (Best ${stats.bestWpm} WPM)`}
              className="min-h-[40px] px-2.5 py-1 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800/80 flex items-center gap-2 min-w-0 transition-colors cursor-pointer"
            >
              <RankMedalIcon tier={stats.currentRank} size={20} className="shrink-0" />
              <div className="flex items-center gap-1.5 min-w-0 text-left">
                <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[100px] sm:max-w-[150px]">
                  {profile.name}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline text-slate-300 dark:text-slate-700"
                >
                  ·
                </span>
                <span
                  className={`hidden sm:inline text-xs font-medium whitespace-nowrap ${rankMeta.textClass}`}
                >
                  {rankMeta.shortLabel}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={toggleThemeQuick}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 ${
          activeTab === 'type'
            ? 'py-4 sm:py-8 flex flex-col justify-center'
            : 'py-6 sm:py-8'
        } ${!isTypingRunning ? 'pb-24 md:pb-8' : 'pb-6'}`}
      >
        {activeTab === 'type' && (
          <TypingArena
            profile={profile}
            stats={stats}
            onSessionComplete={handleSessionComplete}
            onActiveChange={setIsTypingRunning}
            onPreviewCertificate={(cert) => setCertificatePreview(cert)}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            profile={profile}
            sessions={sessions}
            stats={stats}
            onPreviewCertificate={(cert) => setCertificatePreview(cert)}
            onStartTyping={() => setActiveTab('type')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            stats={stats}
            theme={theme}
            storageStatus={storageStatus}
            onUpdateName={handleUpdateName}
            onToggleTheme={handleThemeChange}
            onPreviewCertificate={(cert) => setCertificatePreview(cert)}
          />
        )}
      </main>

      {/* Subtle Footer (hidden during active typing so viewport remains 100% distraction-free) */}
      {!isTypingRunning && (
        <footer className="hidden md:block border-t border-slate-200/70 dark:border-slate-800/70 py-4 px-6">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span>Type Mandal</span>
              <span aria-hidden="true">·</span>
              <span>{isOnline ? '100% Offline Capable' : 'Offline Mode Active'}</span>
              <span aria-hidden="true">·</span>
              <span>Created by Sourav Mandal</span>
            </div>
            <PWAInstallButton variant="compact" />
          </div>
        </footer>
      )}

      {/* Mobile Bottom Tab Bar — hidden automatically while actively typing */}
      {!isTypingRunning && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/90 dark:border-slate-800/90 bg-[#F7F8FA]/95 dark:bg-[#0E1116]/95 backdrop-blur-md pb-safe"
        >
          <div className="grid grid-cols-3 h-14 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setActiveTab('type')}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'type'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Keyboard className="w-5 h-5" />
              <span className="text-[11px] font-medium">Type</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'progress'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span className="text-[11px] font-medium">Progress</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'profile'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[11px] font-medium">Profile</span>
            </button>
          </div>
        </nav>
      )}

      {/* Official Certificate Preview & Offline PNG/PDF Export Modal */}
      {certificatePreview && (
        <CertificateModal
          data={certificatePreview}
          onClose={() => setCertificatePreview(null)}
        />
      )}
    </div>
  );
}

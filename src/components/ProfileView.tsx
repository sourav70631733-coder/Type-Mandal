import React, { useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Database,
  Moon,
  Sun,
  UserCheck,
} from 'lucide-react';
import type {
  CertificateData,
  ThemeMode,
  UserProfile,
  UserStats,
} from '../types/typing';
import type { StorageBackupStatus } from '../lib/storage';
import { getCorpusSentenceCount } from '../data/typingCorpus';
import { getRankForWpm, getRankMeta, isCertificateTier } from '../lib/ranks';
import { buildCertificateId } from '../lib/certificate';
import { RankMedalIcon, TypeMandalLogo } from './TypeMandalLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: UserProfile;
  stats: UserStats;
  theme: ThemeMode;
  storageStatus: StorageBackupStatus;
  onUpdateName: (newName: string) => Promise<void>;
  onToggleTheme: (nextTheme: ThemeMode) => void;
  onPreviewCertificate: (data: CertificateData) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  stats,
  theme,
  storageStatus,
  onUpdateName,
  onToggleTheme,
  onPreviewCertificate,
}) => {
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [nameSaved, setNameSaved] = useState(false);
  const [nameError, setNameError] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  const rankMeta = getRankMeta(stats.currentRank);
  const sentenceCount = getCorpusSentenceCount();

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim();
    if (cleaned.length < 2) {
      setNameError('Name must be at least 2 characters.');
      return;
    }
    setNameError('');
    await onUpdateName(cleaned);
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 2400);
  };

  const handleCopyDeviceId = async () => {
    try {
      await navigator.clipboard.writeText(profile.deviceId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Fallback copy if clipboard API is unavailable
      setCopiedId(false);
    }
  };

  const openTopCertificate = () => {
    const s = stats.certificateEligibleSession;
    if (!s) return;
    const tier = getRankForWpm(s.wpm);
    if (!isCertificateTier(tier)) return;
    onPreviewCertificate({
      recipientName: profile.name,
      deviceId: profile.deviceId,
      wpm: s.wpm,
      accuracy: s.accuracy,
      rank: tier,
      dateISO: s.completedAt,
      mode: s.mode,
      durationSec: s.durationSec,
      certificateId: buildCertificateId(profile.deviceId, s.wpm, s.completedAt),
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Device-Linked Identity · 100% Offline
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Profile & Preferences
        </h1>
      </div>

      {/* Identity & Device Backup Card */}
      <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <RankMedalIcon tier={stats.currentRank} size={36} className="shrink-0" />
            <div>
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {profile.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className={`font-semibold ${rankMeta.textClass}`}>
                  {rankMeta.label}
                </span>
                {' · '}
                Best {stats.bestWpm} WPM
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyDeviceId}
            className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1116] inline-flex items-center justify-between sm:justify-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300 hover:border-amber-500/60 transition-colors cursor-pointer"
          >
            <span>{profile.deviceId}</span>
            {copiedId ? (
              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </button>
        </div>

        {/* Name Edit Form */}
        <form onSubmit={handleSaveName} className="space-y-3">
          <label
            htmlFor="tm-profile-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Display Name (Printed on Certificates)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="tm-profile-name"
              type="text"
              value={nameDraft}
              onChange={(e) => {
                setNameDraft(e.target.value);
                if (nameError) setNameError('');
              }}
              maxLength={48}
              className="flex-1 min-h-[46px] px-4 rounded-xl bg-slate-50 dark:bg-[#0E1116] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/70 focus:border-amber-500"
            />
            <button
              type="submit"
              className="min-h-[46px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {nameSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Update Name</span>
                </>
              )}
            </button>
          </div>
          {nameError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{nameError}</p>
          )}
        </form>

        {/* Dual Storage Persistence Info */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-500 dark:text-slate-400">
          <Database className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-slate-700 dark:text-slate-200">
              Dual-Layer Offline Storage Active
            </p>
            <p className="leading-relaxed">
              Your profile, Device ID ({profile.deviceId}), earned medals, and session
              history are mirrored across both{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300">
                localStorage ({storageStatus.localStorageReady ? 'synced' : 'unavailable'})
              </span>{' '}
              and{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300">
                IndexedDB ({storageStatus.indexedDbReady ? 'backed up' : 'unavailable'})
              </span>{' '}
              so your data restores automatically on this device.
            </p>
          </div>
        </div>
      </section>

      {/* Theme & Offline PWA Install */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Display Theme
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Eye-friendly dark mode is recommended for 5–10 minute practice sessions.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`min-h-[46px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Moon className="w-4 h-4 shrink-0" />
              <span>Dark</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              aria-pressed={theme === 'light'}
              className={`min-h-[46px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                theme === 'light'
                  ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Sun className="w-4 h-4 shrink-0" />
              <span>Light</span>
            </button>
          </div>
        </section>

        <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Certificates & App Install
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Install Type Mandal to your home screen for instant fullscreen offline
              launching, or export your highest earned certificate anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {stats.certificateEligibleSession && (
              <button
                type="button"
                onClick={openTopCertificate}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Award className="w-4 h-4 shrink-0" />
                <span>Open Certificate</span>
              </button>
            )}
            <PWAInstallButton />
          </div>
        </section>
      </div>

      {/* About Type Mandal */}
      <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <TypeMandalLogo size={42} className="shrink-0" />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Type Mandal
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {sentenceCount.toLocaleString()}+ offline ergonomic & typing mastery
              sentences · Zero external API calls
            </p>
          </div>
        </div>

        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Created by Sourav Mandal
        </p>
      </section>
    </div>
  );
};

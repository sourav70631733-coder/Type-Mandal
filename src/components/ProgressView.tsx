import React, { useState } from 'react';
import { Award, Check, Download, Eye, FileText, Image as ImageIcon } from 'lucide-react';
import type {
  CertificateData,
  SessionRecord,
  UserProfile,
  UserStats,
} from '../types/typing';
import {
  CERTIFICATE_MIN_WPM,
  RANK_THRESHOLDS,
  formatDurationLabel,
  getNextRankMeta,
  getRankForWpm,
  getRankMeta,
  isCertificateTier,
} from '../lib/ranks';
import {
  buildCertificateId,
  downloadCertificatePdf,
  downloadCertificatePng,
} from '../lib/certificate';
import { RankMedalIcon } from './TypeMandalLogo';

interface ProgressViewProps {
  profile: UserProfile;
  sessions: SessionRecord[];
  stats: UserStats;
  onPreviewCertificate: (data: CertificateData) => void;
  onStartTyping: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  sessions,
  stats,
  onPreviewCertificate,
  onStartTyping,
}) => {
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const currentMeta = getRankMeta(stats.currentRank);
  const nextMeta = getNextRankMeta(stats.currentRank);

  const buildCertFromSession = (session: SessionRecord): CertificateData | null => {
    const tier = getRankForWpm(session.wpm);
    if (!isCertificateTier(tier)) return null;
    return {
      recipientName: profile.name,
      deviceId: profile.deviceId,
      wpm: session.wpm,
      accuracy: session.accuracy,
      rank: tier,
      dateISO: session.completedAt,
      mode: session.mode,
      durationSec: session.durationSec,
      certificateId: buildCertificateId(
        profile.deviceId,
        session.wpm,
        session.completedAt
      ),
    };
  };

  const topCertData = stats.certificateEligibleSession
    ? buildCertFromSession(stats.certificateEligibleSession)
    : null;

  const handleDownloadPng = async (cert: CertificateData) => {
    await downloadCertificatePng(cert);
    setSavedNotice('PNG certificate saved.');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleDownloadPdf = (cert: CertificateData) => {
    downloadCertificatePdf(cert);
    setSavedNotice('PDF certificate saved.');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const totalMinutes = Math.max(0, Math.round(stats.totalPracticeSeconds / 60));

  const progressToNext = (() => {
    if (!nextMeta) return 100;
    const span = nextMeta.minWpm - currentMeta.minWpm;
    if (span <= 0) return 100;
    return Math.min(
      100,
      Math.max(0, Math.round(((stats.bestWpm - currentMeta.minWpm) / span) * 100))
    );
  })();

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Local Progress · {profile.name}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Speed, Accuracy & Medals
          </h1>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <Check className="w-4 h-4" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* Key Metrics Strip */}
      <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Personal Best</p>
            <p className="mt-1 font-mono tabular-nums text-3xl font-bold text-amber-600 dark:text-amber-400">
              {stats.bestWpm}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">
                WPM
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Average Speed</p>
            <p className="mt-1 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
              {stats.averageWpm}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">
                WPM
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Average Accuracy</p>
            <p className="mt-1 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
              {stats.totalSessions > 0 ? `${stats.averageAccuracy.toFixed(1)}%` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Sessions & Time</p>
            <p className="mt-1 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {stats.totalSessions}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1.5">
                ({totalMinutes}m)
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Split: Medal Ladder & Certificate Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Medal Tier Ladder */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Medal Progression
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {nextMeta
                  ? `${Math.max(0, nextMeta.minWpm - stats.bestWpm)} WPM to ${nextMeta.shortLabel}`
                  : 'Highest tier achieved'}
              </span>
            </div>

            {/* Clean progress bar */}
            <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${progressToNext}%` }}
              />
            </div>

            <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800/80">
              {RANK_THRESHOLDS.filter((r) => r.tier !== 'beginner').map((rank) => {
                const unlocked = stats.bestWpm >= rank.minWpm;
                return (
                  <div
                    key={rank.tier}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={unlocked ? 'opacity-100' : 'opacity-35 grayscale'}>
                        <RankMedalIcon tier={rank.tier} size={26} />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold truncate ${
                            unlocked
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {rank.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {rank.description}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {rank.minWpm}+ WPM
                      </p>
                      <p
                        className={`text-[11px] font-medium ${
                          unlocked
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {unlocked ? 'Unlocked' : 'Locked'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Official Certificate Export Card */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Official Certificate
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  100% offline PNG & PDF export
                </p>
              </div>
            </div>

            {topCertData ? (
              <div className="mt-5 space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Your highest verified milestone qualifies for an official{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {getRankMeta(topCertData.rank).label}
                  </strong>{' '}
                  certificate signed by Type Mandal.
                </p>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Recorded Score</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {topCertData.wpm} WPM · {topCertData.accuracy.toFixed(1)}% Acc
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Device ID</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {profile.deviceId}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Complete a session at{' '}
                <strong className="text-slate-900 dark:text-white">
                  {CERTIFICATE_MIN_WPM}+ WPM
                </strong>{' '}
                to unlock your downloadable Bronze, Silver, Gold, or Platinum certificate
                in both PNG and PDF formats.
              </p>
            )}
          </div>

          {topCertData ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onPreviewCertificate(topCertData)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>Preview & Download Certificate</span>
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleDownloadPng(topCertData)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 shrink-0" />
                  <span>Save PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(topCertData)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>Save PDF</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onStartTyping}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              Take a 1-Minute Test
            </button>
          )}
        </section>
      </div>

      {/* Session History Table/List */}
      <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Recent Sessions
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Stored offline on this device
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No completed typing sessions yet. Finish your first practice or timed test to
              see your history here.
            </p>
            <button
              type="button"
              onClick={onStartTyping}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm cursor-pointer"
            >
              Start Typing
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {sessions.slice(0, 25).map((s) => {
              const cert = buildCertFromSession(s);
              const dateLabel = new Date(s.completedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              });
              return (
                <div
                  key={s.id}
                  className="px-5 sm:px-6 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <RankMedalIcon tier={s.rankAtSession} size={22} className="shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {s.mode === 'test' ? 'Timed Test' : 'Practice'} ·{' '}
                        {formatDurationLabel(s.durationSec)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {dateLabel} · {s.correctChars} ok / {s.wrongChars} err
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 ml-auto">
                    <div className="text-right">
                      <p className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-white">
                        {s.wpm}{' '}
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          WPM
                        </span>
                      </p>
                      <p className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                        {s.accuracy.toFixed(1)}% acc
                      </p>
                    </div>

                    {cert && (
                      <button
                        type="button"
                        onClick={() => onPreviewCertificate(cert)}
                        title="Open certificate for this session"
                        aria-label={`Open certificate for ${s.wpm} WPM session`}
                        className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">Cert</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

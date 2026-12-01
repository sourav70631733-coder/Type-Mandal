import React, { useState } from 'react';
import {
  Award,
  Check,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import type {
  CertificateData,
  SessionRecord,
  UserProfile,
  UserStats,
} from '../types/typing';
import {
  CERTIFICATE_MIN_WPM,
  formatDuration,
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

interface SessionResultCardProps {
  session: SessionRecord;
  profile: UserProfile;
  stats: UserStats;
  isNewBest: boolean;
  onRestart: () => void;
  onSwitchMode: (mode: 'practice' | 'test') => void;
  onPreviewCertificate: (certData: CertificateData) => void;
}

export const SessionResultCard: React.FC<SessionResultCardProps> = ({
  session,
  profile,
  stats,
  isNewBest,
  onRestart,
  onSwitchMode,
  onPreviewCertificate,
}) => {
  const [quickSaved, setQuickSaved] = useState<'png' | 'pdf' | null>(null);

  const sessionRank = getRankForWpm(session.wpm);
  const rankMeta = getRankMeta(sessionRank);
  const nextRank = getNextRankMeta(sessionRank);

  const canDownloadCert =
    session.wpm >= CERTIFICATE_MIN_WPM && isCertificateTier(sessionRank);

  const certData: CertificateData | null = canDownloadCert
    ? {
        recipientName: profile.name,
        deviceId: profile.deviceId,
        wpm: session.wpm,
        accuracy: session.accuracy,
        rank: sessionRank,
        dateISO: session.completedAt,
        mode: session.mode,
        durationSec: session.durationSec,
        certificateId: buildCertificateId(
          profile.deviceId,
          session.wpm,
          session.completedAt
        ),
      }
    : null;

  const handleQuickPng = async () => {
    if (!certData) return;
    await downloadCertificatePng(certData);
    setQuickSaved('png');
    window.setTimeout(() => setQuickSaved(null), 2500);
  };

  const handleQuickPdf = () => {
    if (!certData) return;
    downloadCertificatePdf(certData);
    setQuickSaved('pdf');
    window.setTimeout(() => setQuickSaved(null), 2500);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Main Result Card */}
      <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        {/* Top Metadata & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {session.mode === 'test' ? 'Timed Test Complete' : 'Practice Session Complete'}
              {' · '}
              {formatDurationLabel(session.durationSec)}
              {isNewBest ? ' · New Personal Best' : ''}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {session.wpm} WPM at {session.accuracy.toFixed(1)}% accuracy
            </h2>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <RankMedalIcon tier={sessionRank} size={32} />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Session Rank</p>
              <p className={`text-sm font-semibold ${rankMeta.textClass}`}>
                {rankMeta.label}
              </p>
            </div>
          </div>
        </div>

        {/* Primary Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Net Speed</p>
            <p className="mt-1 font-mono tabular-nums text-3xl font-bold text-amber-600 dark:text-amber-400">
              {session.wpm}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">
                WPM
              </span>
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
            <p className="mt-1 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
              {session.accuracy.toFixed(1)}
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">%</span>
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Characters</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
              <span className="text-emerald-600 dark:text-emerald-400">
                {session.correctChars}
              </span>
              <span className="text-slate-400 dark:text-slate-600 mx-1">/</span>
              <span className="text-rose-600 dark:text-rose-400">
                {session.wrongChars}
              </span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Correct / Wrong
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Time Taken</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
              {formatDuration(session.elapsedSec)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Raw {session.rawWpm} WPM
            </p>
          </div>
        </div>

        {/* Personal Best & Rolling Average Row */}
        <div className="pt-5 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-slate-600 dark:text-slate-300">
            <span>
              Personal Best:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {stats.bestWpm} WPM
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Average:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {stats.averageWpm} WPM
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Sessions:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {stats.totalSessions}
              </strong>
            </span>
          </div>

          {nextRank && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Next medal: <strong className="text-slate-700 dark:text-slate-200">{nextRank.label}</strong> ({nextRank.minWpm}+ WPM)
            </p>
          )}
        </div>

        {/* Primary Session Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>
              {session.mode === 'test' ? 'Retake Timed Test' : 'Start Fresh Practice'}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSwitchMode(session.mode === 'test' ? 'practice' : 'test')
            }
            className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
          >
            {session.mode === 'test' ? 'Switch to Practice Mode' : 'Try Timed Test Mode'}
          </button>
        </div>
      </section>

      {/* Official Certificate Unlock Banner */}
      {certData ? (
        <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-amber-500/40 dark:border-amber-500/30 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Official {rankMeta.label} Certificate Unlocked
                </h3>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                  Save your verified offline Type Mandal certificate for {profile.name} as a
                  high-resolution PNG image or printable A4 PDF.
                </p>
              </div>
            </div>

            {quickSaved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                <Check className="w-4 h-4" />
                Saved {quickSaved.toUpperCase()}
              </span>
            )}
          </div>

          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => onPreviewCertificate(certData)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>Preview Certificate</span>
            </button>

            <button
              type="button"
              onClick={handleQuickPng}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>Download PNG</span>
            </button>

            <button
              type="button"
              onClick={handleQuickPdf}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Download PDF</span>
              <Download className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Reach {CERTIFICATE_MIN_WPM} WPM to unlock your Official Certificate
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Focus on smooth home-row placement and calm accuracy — your Bronze Badge and
              downloadable PNG & PDF certificate unlock automatically at 20+ WPM.
            </p>
          </div>
          <span className="font-mono tabular-nums text-sm font-semibold text-amber-600 dark:text-amber-400 shrink-0">
            {session.wpm}/{CERTIFICATE_MIN_WPM}
          </span>
        </section>
      )}
    </div>
  );
};

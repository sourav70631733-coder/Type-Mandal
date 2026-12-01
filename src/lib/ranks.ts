import type { RankTier } from '../types/typing';

export interface RankMeta {
  tier: RankTier;
  label: string;
  shortLabel: string;
  minWpm: number;
  nextWpm: number | null;
  description: string;
  accentHex: string;
  secondaryHex: string;
  textClass: string;
  subtleBgClass: string;
}

export const RANK_THRESHOLDS: RankMeta[] = [
  {
    tier: 'beginner',
    label: 'Beginner',
    shortLabel: 'Beginner',
    minWpm: 0,
    nextWpm: 20,
    description: 'Building steady home-row muscle memory and calm rhythm.',
    accentHex: '#94A3B8',
    secondaryHex: '#64748B',
    textClass: 'text-slate-600 dark:text-slate-300',
    subtleBgClass: 'bg-slate-200/70 dark:bg-slate-800/80',
  },
  {
    tier: 'bronze',
    label: 'Bronze Badge',
    shortLabel: 'Bronze',
    minWpm: 20,
    nextWpm: 35,
    description: '20+ WPM achieved with consistent touch-typing posture.',
    accentHex: '#CD7F32',
    secondaryHex: '#9A5B25',
    textClass: 'text-amber-800 dark:text-amber-400',
    subtleBgClass: 'bg-amber-100/80 dark:bg-amber-950/50',
  },
  {
    tier: 'silver',
    label: 'Silver Badge',
    shortLabel: 'Silver',
    minWpm: 35,
    nextWpm: 50,
    description: '35+ WPM achieved with smooth multi-row flow and control.',
    accentHex: '#CBD5E1',
    secondaryHex: '#94A3B8',
    textClass: 'text-slate-700 dark:text-slate-200',
    subtleBgClass: 'bg-slate-200/80 dark:bg-slate-800/80',
  },
  {
    tier: 'gold',
    label: 'Gold Badge',
    shortLabel: 'Gold',
    minWpm: 50,
    nextWpm: 70,
    description: '50+ WPM achieved with effortless accuracy and wrist poise.',
    accentHex: '#EAB308',
    secondaryHex: '#B45309',
    textClass: 'text-yellow-700 dark:text-yellow-400',
    subtleBgClass: 'bg-yellow-100/80 dark:bg-yellow-950/40',
  },
  {
    tier: 'platinum',
    label: 'Platinum Master',
    shortLabel: 'Platinum',
    minWpm: 70,
    nextWpm: null,
    description: '70+ WPM mastery with fluent, distraction-free endurance.',
    accentHex: '#38BDF8',
    secondaryHex: '#0284C7',
    textClass: 'text-sky-700 dark:text-sky-300',
    subtleBgClass: 'bg-sky-100/80 dark:bg-sky-950/40',
  },
];

export const CERTIFICATE_MIN_WPM = 20;

export function getRankForWpm(wpm: number): RankTier {
  if (wpm >= 70) return 'platinum';
  if (wpm >= 50) return 'gold';
  if (wpm >= 35) return 'silver';
  if (wpm >= 20) return 'bronze';
  return 'beginner';
}

export function getRankMeta(tier: RankTier): RankMeta {
  return RANK_THRESHOLDS.find((r) => r.tier === tier) ?? RANK_THRESHOLDS[0];
}

export function getUnlockedTiers(bestWpm: number): RankTier[] {
  return RANK_THRESHOLDS.filter((r) => bestWpm >= r.minWpm).map((r) => r.tier);
}

export function getNextRankMeta(currentTier: RankTier): RankMeta | null {
  const idx = RANK_THRESHOLDS.findIndex((r) => r.tier === currentTier);
  if (idx < 0 || idx >= RANK_THRESHOLDS.length - 1) return null;
  return RANK_THRESHOLDS[idx + 1];
}

export function isCertificateTier(
  tier: RankTier
): tier is Exclude<RankTier, 'beginner'> {
  return tier !== 'beginner';
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatDurationLabel(seconds: number): string {
  const mins = Math.round(seconds / 60);
  return mins === 1 ? '1 min' : `${mins} min`;
}

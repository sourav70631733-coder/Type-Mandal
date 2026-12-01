export type TypingMode = 'practice' | 'test';

export type ThemeMode = 'dark' | 'light';

export type RankTier = 'beginner' | 'bronze' | 'silver' | 'gold' | 'platinum';

export type AppTab = 'type' | 'progress' | 'profile';

export interface UserProfile {
  name: string;
  deviceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionRecord {
  id: string;
  mode: TypingMode;
  durationSec: number;
  elapsedSec: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  wrongChars: number;
  totalKeystrokes: number;
  completedAt: string;
  rankAtSession: RankTier;
}

export interface UserStats {
  bestWpm: number;
  bestTestWpm: number;
  bestTestSession: SessionRecord | null;
  bestOverallSession: SessionRecord | null;
  averageWpm: number;
  averageAccuracy: number;
  totalSessions: number;
  totalPracticeSeconds: number;
  currentRank: RankTier;
  unlockedTiers: RankTier[];
  certificateEligibleSession: SessionRecord | null;
}

export interface CertificateData {
  recipientName: string;
  deviceId: string;
  wpm: number;
  accuracy: number;
  rank: Exclude<RankTier, 'beginner'>;
  dateISO: string;
  mode: TypingMode;
  durationSec: number;
  certificateId: string;
}

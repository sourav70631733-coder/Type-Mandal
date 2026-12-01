import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Keyboard,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import type {
  CertificateData,
  SessionRecord,
  TypingMode,
  UserProfile,
  UserStats,
} from '../types/typing';
import { TypingTextDeck } from '../data/typingCorpus';
import { formatDuration, getRankForWpm } from '../lib/ranks';
import { SessionResultCard } from './SessionResultCard';

const PRACTICE_DURATIONS = [60, 120, 300, 600]; // 1m, 2m, 5m, 10m
const TEST_DURATIONS = [60, 120, 300]; // 1m (default), 2m, 5m

const IGNORED_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'AltGraph',
  'CapsLock',
  'Tab',
  'Meta',
  'OS',
  'Escape',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Insert',
  'Delete',
  'ContextMenu',
  'NumLock',
  'ScrollLock',
  'Pause',
  'PrintScreen',
  'Dead',
  'Process',
  'Unidentified',
  'AudioVolumeUp',
  'AudioVolumeDown',
  'AudioVolumeMute',
  'MediaPlayPause',
  'MediaTrackNext',
  'MediaTrackPrevious',
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
  'F11',
  'F12',
]);

interface WordToken {
  text: string;
  startIndex: number;
}

function tokenizeWords(fullText: string): WordToken[] {
  const tokens: WordToken[] = [];
  let idx = 0;
  const len = fullText.length;
  while (idx < len) {
    let end = idx;
    while (end < len && fullText[end] !== ' ') {
      end++;
    }
    // Include the trailing space as part of this token so line wrapping stays natural
    if (end < len && fullText[end] === ' ') {
      end++;
    }
    tokens.push({
      text: fullText.slice(idx, end),
      startIndex: idx,
    });
    idx = end;
  }
  return tokens;
}

interface WordSpanProps {
  tokenText: string;
  startIndex: number;
  typedSlice: string;
  isActiveWord: boolean;
  activeOffset: number;
  isTypingActive: boolean;
  caretRef: React.RefObject<HTMLSpanElement | null>;
}

const WordSpan = memo(function WordSpan({
  tokenText,
  startIndex,
  typedSlice,
  isActiveWord,
  activeOffset,
  isTypingActive,
  caretRef,
}: WordSpanProps) {
  return (
    <span className="inline-block whitespace-pre">
      {Array.from(tokenText).map((expectedChar, offset) => {
        const globalIdx = startIndex + offset;
        const isCurrent = isActiveWord && offset === activeOffset;
        const hasTyped = offset < typedSlice.length;
        const typedChar = hasTyped ? typedSlice[offset] : null;
        const isCorrect = hasTyped && typedChar === expectedChar;
        const isWrong = hasTyped && typedChar !== expectedChar;

        let charClass = 'text-slate-400 dark:text-slate-500';
        if (isCorrect) {
          charClass = 'text-emerald-700 dark:text-emerald-400';
        } else if (isWrong) {
          charClass =
            expectedChar === ' '
              ? 'bg-rose-500/35 text-rose-700 dark:text-rose-200 rounded-[2px] underline decoration-rose-500 decoration-2 underline-offset-4'
              : 'text-rose-600 dark:text-rose-400 bg-rose-500/15 rounded-[2px] underline decoration-rose-500/80 decoration-2 underline-offset-4';
        } else if (isCurrent) {
          charClass = 'text-slate-900 dark:text-white';
        }

        return (
          <span
            key={globalIdx}
            ref={isCurrent ? caretRef : undefined}
            className={`relative ${charClass}`}
          >
            {isCurrent && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -left-[1px] top-[0.12em] bottom-[0.12em] w-[2.5px] rounded-full bg-amber-500 dark:bg-amber-400 ${
                  isTypingActive ? '' : 'typing-caret-idle'
                }`}
              />
            )}
            {expectedChar}
          </span>
        );
      })}
    </span>
  );
});

interface TypingArenaProps {
  profile: UserProfile;
  stats: UserStats;
  onSessionComplete: (session: SessionRecord) => Promise<void>;
  onActiveChange: (isActive: boolean) => void;
  onPreviewCertificate: (certData: CertificateData) => void;
}

export const TypingArena: React.FC<TypingArenaProps> = ({
  profile,
  stats,
  onSessionComplete,
  onActiveChange,
  onPreviewCertificate,
}) => {
  const [mode, setMode] = useState<TypingMode>('test');
  const [durationSec, setDurationSec] = useState<number>(60); // 1 min quick default
  const [virtualKeyboardEnabled, setVirtualKeyboardEnabled] = useState<boolean>(false);
  const [capsLockOn, setCapsLockOn] = useState<boolean>(false);

  const deckRef = useRef<TypingTextDeck | null>(null);
  if (!deckRef.current) {
    deckRef.current = new TypingTextDeck();
  }

  const [targetText, setTargetText] = useState<string>(() =>
    deckRef.current!.nextChunk(760)
  );
  const [typedText, setTypedText] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'running' | 'finished'>('idle');
  const [timeLeftMs, setTimeLeftMs] = useState<number>(60 * 1000);
  const [completedSession, setCompletedSession] = useState<SessionRecord | null>(null);
  const [wasNewBest, setWasNewBest] = useState<boolean>(false);

  // Refs for accurate timer & zero-stale-closure keystroke handling
  const startTimeRef = useRef<number | null>(null);
  const statusRef = useRef(status);
  statusRef.current = status;

  const targetTextRef = useRef(targetText);
  targetTextRef.current = targetText;

  const typedTextRef = useRef(typedText);
  typedTextRef.current = typedText;

  const totalKeystrokesRef = useRef<number>(0);
  const durationSecRef = useRef<number>(durationSec);
  durationSecRef.current = durationSec;

  const modeRef = useRef<TypingMode>(mode);
  modeRef.current = mode;

  const statsBestWpmRef = useRef<number>(stats.bestWpm);
  statsBestWpmRef.current = stats.bestWpm;

  const virtualKeyboardRef = useRef<boolean>(virtualKeyboardEnabled);
  virtualKeyboardRef.current = virtualKeyboardEnabled;

  // Track timestamp of last keydown handled so hidden input never double-fires on Android/desktop
  const lastPhysicalKeyTimeRef = useRef<number>(0);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);

  const availableDurations =
    mode === 'practice' ? PRACTICE_DURATIONS : TEST_DURATIONS;

  // Notify App shell when typing session is actively running to collapse non-essential chrome
  useEffect(() => {
    onActiveChange(status === 'running');
    return () => onActiveChange(false);
  }, [status, onActiveChange]);

  const computeSnapshot = useCallback((typed: string, target: string) => {
    let correct = 0;
    let wrong = 0;
    const len = typed.length;
    for (let i = 0; i < len; i++) {
      if (typed[i] === target[i]) {
        correct++;
      } else {
        wrong++;
      }
    }
    return { correct, wrong, total: len };
  }, []);

  const finalizeSession = useCallback(
    async (forcedElapsedSec?: number) => {
      if (statusRef.current !== 'running') return;
      statusRef.current = 'finished';
      setStatus('finished');

      // Blur soft keyboard if open
      if (hiddenInputRef.current) {
        hiddenInputRef.current.blur();
      }

      const now = performance.now();
      const rawElapsedSec =
        forcedElapsedSec ??
        (startTimeRef.current
          ? Math.min(durationSecRef.current, Math.max(1, (now - startTimeRef.current) / 1000))
          : durationSecRef.current);

      const elapsedMinutes = Math.max(rawElapsedSec / 60, 1 / 60);
      const { correct, wrong, total } = computeSnapshot(
        typedTextRef.current,
        targetTextRef.current
      );

      const netWpm = Math.max(0, Math.round(correct / 5 / elapsedMinutes));
      const rawWpm = Math.max(0, Math.round(total / 5 / elapsedMinutes));
      const accuracy =
        total > 0 ? Math.round((correct / total) * 1000) / 10 : 100;

      const record: SessionRecord = {
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode: modeRef.current,
        durationSec: durationSecRef.current,
        elapsedSec: Math.round(rawElapsedSec),
        wpm: netWpm,
        rawWpm,
        accuracy,
        correctChars: correct,
        wrongChars: wrong,
        totalKeystrokes: Math.max(totalKeystrokesRef.current, total),
        completedAt: new Date().toISOString(),
        rankAtSession: getRankForWpm(netWpm),
      };

      const isBest = netWpm > 0 && netWpm > statsBestWpmRef.current;
      setWasNewBest(isBest);
      setCompletedSession(record);

      await onSessionComplete(record);
    },
    [computeSnapshot, onSessionComplete]
  );

  // High-precision countdown timer loop
  useEffect(() => {
    if (status !== 'running') return;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const elapsedMs = performance.now() - startTimeRef.current;
      const remaining = Math.max(0, durationSecRef.current * 1000 - elapsedMs);
      setTimeLeftMs(remaining);

      if (remaining <= 0) {
        window.clearInterval(interval);
        void finalizeSession(durationSecRef.current);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [status, finalizeSession]);

  // Reset session cleanly
  const resetSession = useCallback(
    (nextMode?: TypingMode, nextDuration?: number) => {
      const m = nextMode ?? modeRef.current;
      const d = nextDuration ?? durationSecRef.current;
      setMode(m);
      setDurationSec(d);
      setTimeLeftMs(d * 1000);
      setStatus('idle');
      statusRef.current = 'idle';
      startTimeRef.current = null;
      totalKeystrokesRef.current = 0;
      setTypedText('');
      typedTextRef.current = '';
      setCompletedSession(null);
      setWasNewBest(false);

      const freshText = deckRef.current!.nextChunk(760);
      setTargetText(freshText);
      targetTextRef.current = freshText;

      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      if (hiddenInputRef.current) {
        hiddenInputRef.current.value = '';
        if (virtualKeyboardRef.current) {
          hiddenInputRef.current.focus();
        }
      }
    },
    []
  );

  const handleModeChange = (nextMode: TypingMode) => {
    const nextDurations = nextMode === 'practice' ? PRACTICE_DURATIONS : TEST_DURATIONS;
    const nextDur = nextDurations.includes(durationSec) ? durationSec : 60;
    resetSession(nextMode, nextDur);
  };

  const handleDurationChange = (nextDur: number) => {
    resetSession(mode, nextDur);
  };

  // Core character processor shared by physical keyboard and virtual keyboard toggle
  const applyCharacterInput = useCallback((chars: string) => {
    if (statusRef.current === 'finished') return;

    if (statusRef.current === 'idle') {
      startTimeRef.current = performance.now();
      statusRef.current = 'running';
      setStatus('running');
    }

    let nextTyped = typedTextRef.current + chars;
    totalKeystrokesRef.current += chars.length;

    // Auto-append fresh sentences continuously when approaching the end of buffer
    let currentTarget = targetTextRef.current;
    if (currentTarget.length - nextTyped.length < 340) {
      const extra = deckRef.current!.nextChunk(560);
      currentTarget = `${currentTarget} ${extra}`;
      targetTextRef.current = currentTarget;
      setTargetText(currentTarget);
    }

    if (nextTyped.length > currentTarget.length) {
      nextTyped = nextTyped.slice(0, currentTarget.length);
    }

    typedTextRef.current = nextTyped;
    setTypedText(nextTyped);
  }, []);

  const applyBackspace = useCallback((deleteWord: boolean) => {
    if (statusRef.current !== 'running') return;
    const current = typedTextRef.current;
    if (current.length === 0) return;

    let nextTyped: string;
    if (deleteWord) {
      let i = current.length - 1;
      while (i > 0 && current[i - 1] === ' ') i--;
      while (i > 0 && current[i - 1] !== ' ') i--;
      nextTyped = current.slice(0, i);
    } else {
      nextTyped = current.slice(0, -1);
    }

    typedTextRef.current = nextTyped;
    setTypedText(nextTyped);
  }, []);

  // Global physical keyboard listener (OTG / USB / Bluetooth / Desktop)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (statusRef.current === 'finished') return;

      // Never hijack typing if user is editing another input/textarea outside our hidden capture field
      const activeEl = document.activeElement;
      if (
        activeEl &&
        activeEl !== hiddenInputRef.current &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          (activeEl as HTMLElement).isContentEditable)
      ) {
        return;
      }

      if (typeof e.getModifierState === 'function') {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }

      // Ignore system shortcuts (Ctrl+R, Cmd+L, Alt+Tab, etc.) except Ctrl/Alt+Backspace
      if (e.metaKey || (e.ctrlKey && e.key !== 'Backspace') || (e.altKey && e.key !== 'Backspace')) {
        return;
      }

      // Completely ignore modifier and navigation keys during active typing
      if (IGNORED_KEYS.has(e.key)) {
        if (e.key === 'Tab' && statusRef.current === 'running') {
          e.preventDefault();
        }
        return;
      }

      // If virtual keyboard mode is enabled and event is IME composition (keyCode 229),
      // let the hidden input's onInput handle it cleanly
      if (virtualKeyboardRef.current && (e.isComposing || e.keyCode === 229)) {
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        lastPhysicalKeyTimeRef.current = performance.now();
        applyBackspace(e.ctrlKey || e.altKey);
        return;
      }

      if (e.key === 'Enter') {
        // Treat Enter gently as space only if next expected character is a space; otherwise ignore
        if (statusRef.current === 'running') {
          e.preventDefault();
          const expected = targetTextRef.current[typedTextRef.current.length];
          if (expected === ' ') {
            lastPhysicalKeyTimeRef.current = performance.now();
            applyCharacterInput(' ');
          }
        }
        return;
      }

      if (e.key.length === 1) {
        e.preventDefault();
        lastPhysicalKeyTimeRef.current = performance.now();
        applyCharacterInput(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [applyBackspace, applyCharacterInput]);

  // Manual virtual keyboard input handler (only active when user toggles on-screen keyboard ON)
  const handleHiddenInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    e.target.value = '';
    if (!virtualKeyboardEnabled || statusRef.current === 'finished') return;

    // Deduplicate against physical keydown fired within the last 35ms
    if (performance.now() - lastPhysicalKeyTimeRef.current < 35) {
      return;
    }

    if (val.length > 0) {
      // Normalize smart quotes / non-breaking spaces emitted by mobile soft keyboards
      const normalized = val
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/\u00A0/g, ' ');
      applyCharacterInput(normalized);
    }
  };

  const toggleVirtualKeyboard = () => {
    setVirtualKeyboardEnabled((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => hiddenInputRef.current?.focus(), 20);
      } else {
        hiddenInputRef.current?.blur();
      }
      return next;
    });
  };

  const handleTypingViewportClick = () => {
    if (virtualKeyboardEnabled && status !== 'finished') {
      hiddenInputRef.current?.focus();
    }
  };

  // Smooth auto-scrolling to keep the active typing line centered in the upper-middle third
  useEffect(() => {
    const container = scrollContainerRef.current;
    const caretEl = activeCharRef.current;
    if (!container || !caretEl) return;

    const containerRect = container.getBoundingClientRect();
    const caretRect = caretEl.getBoundingClientRect();
    const relativeTop = caretRect.top - containerRect.top + container.scrollTop;
    const desiredOffset = Math.max(0, relativeTop - container.clientHeight * 0.34);

    if (Math.abs(container.scrollTop - desiredOffset) > 18) {
      container.scrollTo({
        top: desiredOffset,
        behavior: status === 'running' ? 'smooth' : 'auto',
      });
    }
  }, [typedText.length, status]);

  const wordTokens = useMemo(() => tokenizeWords(targetText), [targetText]);

  // Live metrics for the clean top session bar
  const liveMetrics = useMemo(() => {
    const { correct, wrong, total } = computeSnapshot(typedText, targetText);
    const elapsedSec =
      status === 'running' && startTimeRef.current
        ? Math.max(0.5, (performance.now() - startTimeRef.current) / 1000)
        : 0;
    const liveWpm =
      elapsedSec >= 1 ? Math.max(0, Math.round(correct / 5 / (elapsedSec / 60))) : 0;
    const liveAccuracy =
      total > 0 ? Math.round((correct / total) * 1000) / 10 : 100;
    return { liveWpm, liveAccuracy, correct, wrong, total };
  }, [typedText, targetText, status, timeLeftMs, computeSnapshot]);

  const progressRatio =
    durationSec > 0 ? Math.min(1, Math.max(0, 1 - timeLeftMs / (durationSec * 1000))) : 0;

  if (status === 'finished' && completedSession) {
    return (
      <SessionResultCard
        session={completedSession}
        profile={profile}
        stats={stats}
        isNewBest={wasNewBest}
        onRestart={() => resetSession()}
        onSwitchMode={(nextM) => handleModeChange(nextM)}
        onPreviewCertificate={onPreviewCertificate}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 sm:gap-5">
      {/* Mode & Duration Controls — smoothly tucked away while actively typing */}
      <div
        className={`transition-all duration-200 ${
          status === 'running'
            ? 'opacity-0 pointer-events-none max-h-0 overflow-hidden -my-2'
            : 'opacity-100 max-h-40'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Practice / Test segmented selector */}
          <div
            role="tablist"
            aria-label="Typing mode"
            className="inline-flex items-center p-1 rounded-xl bg-slate-200/75 dark:bg-[#151A22] border border-slate-200/80 dark:border-slate-800 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'test'}
              onClick={() => handleModeChange('test')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                mode === 'test'
                  ? 'bg-white dark:bg-[#232B39] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Timed Test
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'practice'}
              onClick={() => handleModeChange('practice')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                mode === 'practice'
                  ? 'bg-white dark:bg-[#232B39] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Practice Mode
            </button>
          </div>

          {/* Duration selector + Virtual Keyboard Manual Toggle */}
          <div className="flex items-center justify-between sm:justify-end gap-2.5 flex-wrap">
            <div
              role="group"
              aria-label="Session duration"
              className="inline-flex items-center p-1 rounded-xl bg-slate-200/75 dark:bg-[#151A22] border border-slate-200/80 dark:border-slate-800"
            >
              {availableDurations.map((sec) => {
                const mins = sec / 60;
                const active = durationSec === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleDurationChange(sec)}
                    className={`min-h-[40px] min-w-[48px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-mono font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {mins}m
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleVirtualKeyboard}
              title={
                virtualKeyboardEnabled
                  ? 'On-screen keyboard enabled (tap to return to physical OTG/Bluetooth mode)'
                  : 'Physical keyboard mode active (tap to enable on-screen touch keyboard)'
              }
              aria-pressed={virtualKeyboardEnabled}
              className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                virtualKeyboardEnabled
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151A22] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {virtualKeyboardEnabled ? (
                <>
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span>Touch Keys On</span>
                </>
              ) : (
                <>
                  <Keyboard className="w-4 h-4 shrink-0" />
                  <span>Physical Keys</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Clutter-Free Typing Stage */}
      <section className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800/90 shadow-xs overflow-hidden">
        {/* Live Telemetry Header Bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">Time</span>
              <span
                className={`font-mono tabular-nums text-lg sm:text-xl font-bold ${
                  status === 'running' && timeLeftMs <= 10000
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {formatDuration(Math.ceil(timeLeftMs / 1000))}
              </span>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">WPM</span>
              <span className="font-mono tabular-nums text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {liveMetrics.liveWpm}
              </span>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">Acc</span>
              <span className="font-mono tabular-nums text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {liveMetrics.liveAccuracy.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {capsLockOn && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 mr-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Caps Lock</span>
              </span>
            )}

            {status === 'running' && mode === 'practice' && liveMetrics.total >= 15 && (
              <button
                type="button"
                onClick={() => void finalizeSession()}
                className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Finish</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => resetSession()}
              title="Restart with fresh sentences"
              aria-label="Restart session"
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Thin Smooth Timer Progress Hairline */}
        <div className="h-[2px] w-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-transform duration-150 origin-left"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        {/* Hidden input strictly for optional manual Touch Keyboard mode (never focused in physical mode) */}
        <input
          ref={hiddenInputRef}
          type="text"
          inputMode={virtualKeyboardEnabled ? 'text' : 'none'}
          readOnly={!virtualKeyboardEnabled}
          aria-label="On-screen typing input"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          tabIndex={virtualKeyboardEnabled ? 0 : -1}
          onChange={handleHiddenInputChange}
          className="sr-only"
        />

        {/* Monospace Auto-Scrolling Typing Canvas */}
        <div
          ref={scrollContainerRef}
          onClick={handleTypingViewportClick}
          role="textbox"
          aria-readonly="true"
          aria-label="Typing passage"
          className="tm-scroll relative px-5 sm:px-8 py-6 sm:py-8 h-[230px] sm:h-[270px] md:h-[300px] landscape:max-h-[48dvh] overflow-y-auto select-none cursor-text"
        >
          <div className="font-typing text-[19px] sm:text-[22px] md:text-[24px] leading-[1.9] tracking-[0.01em] break-words">
            {wordTokens.map((token) => {
              const tokenEnd = token.startIndex + token.text.length;
              const typedLen = typedText.length;
              const isActiveWord =
                typedLen >= token.startIndex && typedLen < tokenEnd;
              const typedSlice =
                typedLen <= token.startIndex
                  ? ''
                  : typedText.slice(
                      token.startIndex,
                      Math.min(typedLen, tokenEnd)
                    );

              return (
                <WordSpan
                  key={token.startIndex}
                  tokenText={token.text}
                  startIndex={token.startIndex}
                  typedSlice={typedSlice}
                  isActiveWord={isActiveWord}
                  activeOffset={isActiveWord ? typedLen - token.startIndex : -1}
                  isTypingActive={status === 'running'}
                  caretRef={activeCharRef}
                />
              );
            })}
          </div>
        </div>

        {/* Quiet Ergonomic Hint Strip (only when idle, hides immediately on first keystroke) */}
        <div
          className={`px-5 sm:px-8 py-3 border-t border-slate-100 dark:border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 transition-opacity duration-150 ${
            status === 'running' ? 'opacity-55' : 'opacity-100'
          }`}
        >
          <span>
            {status === 'idle'
              ? virtualKeyboardEnabled
                ? 'Tap the text area above to bring up the touch keyboard and start typing.'
                : 'Start typing on your physical OTG or Bluetooth keyboard — timer begins on first key.'
              : `${mode === 'test' ? 'Timed Test' : 'Practice'} · Backspace corrects mistakes · Auto-scrolling active line`}
          </span>
          <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
            {liveMetrics.correct} ok · {liveMetrics.wrong} err
          </span>
        </div>
      </section>
    </div>
  );
};

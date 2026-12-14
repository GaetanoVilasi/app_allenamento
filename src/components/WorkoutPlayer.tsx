import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PlayableStep, PlayerPhase, Workout } from '../types/workout';
import { flattenWorkout, formatDurationMMSS } from '../utils/storage';
import { workoutAudio } from '../utils/audio';
import { useWakeLock } from '../utils/wakeLock';

interface WorkoutPlayerProps {
  workout: Workout;
  onExit: () => void;
}

interface PhaseVisuals {
  label: string;
  stroke: string;
  text: string;
  glowBg: string;
  ringTrack: string;
  badgeBg: string;
}

function getPhaseVisuals(phase: PlayerPhase): PhaseVisuals {
  switch (phase) {
    case 'prep':
      return {
        label: 'PREPARAZIONE',
        stroke: '#f59e0b',
        text: 'text-amber-400',
        glowBg: 'radial-gradient(circle at 50% 42%, rgba(245, 158, 11, 0.16), transparent 65%)',
        ringTrack: 'rgba(245, 158, 11, 0.16)',
        badgeBg: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
      };
    case 'timed_work':
      return {
        label: 'LAVORO',
        stroke: '#10b981',
        text: 'text-emerald-400',
        glowBg: 'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.17), transparent 65%)',
        ringTrack: 'rgba(16, 185, 129, 0.16)',
        badgeBg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
      };
    case 'manual_work':
      return {
        label: 'LAVORO LIBERO',
        stroke: '#a855f7',
        text: 'text-purple-400',
        glowBg: 'radial-gradient(circle at 50% 42%, rgba(168, 85, 247, 0.18), transparent 65%)',
        ringTrack: 'rgba(168, 85, 247, 0.18)',
        badgeBg: 'bg-purple-500/15 border-purple-500/40 text-purple-300',
      };
    case 'rest':
      return {
        label: 'RECUPERO',
        stroke: '#06b6d4',
        text: 'text-cyan-400',
        glowBg: 'radial-gradient(circle at 50% 42%, rgba(6, 182, 212, 0.16), transparent 65%)',
        ringTrack: 'rgba(6, 182, 212, 0.16)',
        badgeBg: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300',
      };
  }
}

export const WorkoutPlayer: React.FC<WorkoutPlayerProps> = ({
  workout,
  onExit,
}) => {
  const timeline = useMemo(() => flattenWorkout(workout), [workout]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const [audioEnabled, setAudioEnabled] = useState(() =>
    workoutAudio.isEnabled()
  );
  const wakeLock = useWakeLock(true);

  const [stepElapsedMs, setStepElapsedMs] = useState(0);
  const [totalActiveMs, setTotalActiveMs] = useState(0);

  // Refs for drift-free timing
  const stepStartRef = useRef<number>(performance.now());
  const stepAccumulatedRef = useRef<number>(0);
  const totalStartRef = useRef<number>(performance.now());
  const totalAccumulatedRef = useRef<number>(0);
  const lastBeepSecRef = useRef<number | null>(null);
  const lastPlayedStepIndexRef = useRef<number>(-1);

  const currentStep: PlayableStep | undefined = timeline[currentIndex];
  const nextStep: PlayableStep | undefined = timeline[currentIndex + 1];

  // Unlock audio and play initial transition sound
  useEffect(() => {
    workoutAudio.unlock();
    if (timeline.length > 0 && lastPlayedStepIndexRef.current !== 0) {
      lastPlayedStepIndexRef.current = 0;
      workoutAudio.playPhaseTransition(timeline[0].phase);
    }
  }, [timeline]);

  const resetStepClock = useCallback(() => {
    stepAccumulatedRef.current = 0;
    stepStartRef.current = performance.now();
    lastBeepSecRef.current = null;
    setStepElapsedMs(0);
  }, []);

  const goToStep = useCallback(
    (nextIdx: number) => {
      if (nextIdx >= timeline.length) {
        totalAccumulatedRef.current += performance.now() - totalStartRef.current;
        setTotalActiveMs(totalAccumulatedRef.current);
        setIsCompleted(true);
        setIsPaused(false);
        workoutAudio.playWorkoutComplete();
        return;
      }
      const clampedIdx = Math.max(0, nextIdx);
      setCurrentIndex(clampedIdx);
      resetStepClock();
      lastPlayedStepIndexRef.current = clampedIdx;
      workoutAudio.playPhaseTransition(timeline[clampedIdx].phase);
    },
    [resetStepClock, timeline]
  );

  // Main high-precision timer loop
  useEffect(() => {
    if (isPaused || isCompleted || !currentStep) return;

    stepStartRef.current = performance.now();
    totalStartRef.current = performance.now();

    const interval = window.setInterval(() => {
      const now = performance.now();
      const elapsed = stepAccumulatedRef.current + (now - stepStartRef.current);
      const totalElapsed =
        totalAccumulatedRef.current + (now - totalStartRef.current);

      setTotalActiveMs(totalElapsed);

      if (!currentStep.isManual) {
        const durationMs = currentStep.durationSec * 1000;
        const remainingMs = Math.max(0, durationMs - elapsed);
        const remainingSec = Math.ceil(remainingMs / 1000);

        if (
          remainingSec >= 1 &&
          remainingSec <= 3 &&
          lastBeepSecRef.current !== remainingSec
        ) {
          lastBeepSecRef.current = remainingSec;
          workoutAudio.playCountdownTick(remainingSec);
        }

        if (remainingMs <= 0) {
          // Commit elapsed total before transitioning
          totalAccumulatedRef.current = totalElapsed;
          totalStartRef.current = now;
          goToStep(currentIndex + 1);
          return;
        }
      }

      setStepElapsedMs(elapsed);
    }, 100);

    return () => {
      window.clearInterval(interval);
    };
  }, [currentIndex, currentStep, goToStep, isCompleted, isPaused]);

  const togglePause = useCallback(() => {
    workoutAudio.unlock();
    if (isCompleted) return;
    const now = performance.now();
    if (isPaused) {
      stepStartRef.current = now;
      totalStartRef.current = now;
      setIsPaused(false);
    } else {
      stepAccumulatedRef.current += now - stepStartRef.current;
      totalAccumulatedRef.current += now - totalStartRef.current;
      setIsPaused(true);
    }
  }, [isCompleted, isPaused]);

  const handleRestartCurrentStep = useCallback(() => {
    workoutAudio.unlock();
    resetStepClock();
  }, [resetStepClock]);

  const handlePreviousStep = useCallback(() => {
    workoutAudio.unlock();
    if (currentIndex > 0) {
      goToStep(currentIndex - 1);
    } else {
      resetStepClock();
    }
  }, [currentIndex, goToStep, resetStepClock]);

  const handleSkipStep = useCallback(() => {
    workoutAudio.unlock();
    if (!isPaused) {
      totalAccumulatedRef.current += performance.now() - totalStartRef.current;
      totalStartRef.current = performance.now();
    }
    goToStep(currentIndex + 1);
  }, [currentIndex, goToStep, isPaused]);

  const handleRestartWorkout = useCallback(() => {
    workoutAudio.unlock();
    totalAccumulatedRef.current = 0;
    totalStartRef.current = performance.now();
    setTotalActiveMs(0);
    setIsCompleted(false);
    setIsPaused(false);
    goToStep(0);
  }, [goToStep]);

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    workoutAudio.setEnabled(next);
    if (next) {
      workoutAudio.unlock();
      workoutAudio.playCountdownTick(1);
    }
  };

  if (timeline.length === 0) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-50 flex flex-col items-center justify-center p-6 text-center space-y-5">
        <h1 className="font-display text-2xl font-bold">
          Nessun esercizio configurato
        </h1>
        <p className="text-sm text-zinc-400 max-w-sm">
          Aggiungi almeno un ciclo con uno step prima di avviare questo
          allenamento.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[52px] px-6 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-50 font-semibold"
        >
          Torna alle schede
        </button>
      </div>
    );
  }

  // Completion View
  if (isCompleted) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-50 flex flex-col justify-between p-5 pt-safe pb-safe">
        <div className="max-w-lg mx-auto w-full flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-emerald-400 tracking-wide">
              SESSIONE CONCLUSA
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-50 text-balance">
              Allenamento completato!
            </h1>
            <p className="text-sm sm:text-base text-zinc-400">{workout.name}</p>
          </div>

          <div className="w-full grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl bg-[#18181b] border border-zinc-800 p-4">
              <div className="text-xs text-zinc-400">Tempo totale</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-zinc-50 mt-1">
                {formatDurationMMSS(Math.round(totalActiveMs / 1000))}
              </div>
            </div>
            <div className="rounded-2xl bg-[#18181b] border border-zinc-800 p-4">
              <div className="text-xs text-zinc-400">Fasi completate</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-zinc-50 mt-1">
                {timeline.length}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-lg mx-auto w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
          <button
            type="button"
            onClick={handleRestartWorkout}
            className="min-h-[54px] rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-50 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Ripeti allenamento</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[54px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <span>Torna alle schede</span>
          </button>
        </div>
      </div>
    );
  }

  // Active Player computations
  const visuals = getPhaseVisuals(currentStep.phase);
  const durationMs = currentStep.durationSec * 1000;
  const remainingMs = currentStep.isManual
    ? 0
    : Math.max(0, durationMs - stepElapsedMs);
  const displaySeconds = currentStep.isManual
    ? Math.floor(stepElapsedMs / 1000)
    : Math.ceil(remainingMs / 1000);

  const progressRatio = currentStep.isManual
    ? 1
    : durationMs > 0
    ? Math.max(0, Math.min(1, remainingMs / durationMs))
    : 0;

  const overallProgressPercent =
    ((currentIndex + (currentStep.isManual ? 0.5 : 1 - progressRatio)) /
      timeline.length) *
    100;

  // SVG Ring math
  const ringSize = 300;
  const strokeWidth = 10;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  const nextLabel = nextStep
    ? `${nextStep.label} · ${
        nextStep.isManual ? 'Libero' : formatDurationMMSS(nextStep.durationSec)
      }`
    : 'Fine allenamento';

  return (
    <div
      className="min-h-[100dvh] bg-[#09090b] text-zinc-50 flex flex-col justify-between relative overflow-hidden"
      style={{
        backgroundImage: isPaused ? undefined : visuals.glowBg,
      }}
    >
      {/* Overall workout progress bar at very top edge */}
      <div className="w-full h-1 bg-zinc-900 shrink-0">
        <div
          className="h-full transition-all duration-150"
          style={{
            width: `${Math.min(100, Math.max(0, overallProgressPercent))}%`,
            backgroundColor: visuals.stroke,
          }}
        />
      </div>

      {/* Top Context Area: ZERO buttons, strictly clean workout context */}
      <header className="w-full max-w-3xl mx-auto px-5 pt-4 pb-2 text-center space-y-1 shrink-0">
        <div className="text-xs sm:text-sm font-medium text-zinc-400 truncate">
          {workout.name}
        </div>
        <div className="text-sm sm:text-base font-semibold text-zinc-200 tabular-nums">
          Ciclo {currentStep.cycleIndex + 1} di {currentStep.totalCycles}
          <span aria-hidden="true"> · </span>
          <span className="text-zinc-300">{currentStep.cycleName}</span>
        </div>
        <div className="text-xs sm:text-sm text-zinc-400 tabular-nums">
          {currentStep.phase === 'prep' ? (
            <span>Preparazione pre-ciclo</span>
          ) : (
            <>
              <span>
                Giro {currentStep.roundIndex + 1} di {currentStep.totalRounds}
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                Step {currentStep.stepIndex + 1} di{' '}
                {currentStep.totalStepsInRound}
              </span>
            </>
          )}
        </div>
      </header>

      {/* Center Stage: Massive Tap-Anywhere Interactive Timer Surface */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-2 max-w-2xl mx-auto w-full gap-4">
        <button
          type="button"
          onClick={togglePause}
          aria-label={
            isPaused
              ? 'Riprendi allenamento'
              : 'Metti in pausa allenamento'
          }
          className={`tap-zone w-full flex flex-col items-center justify-center rounded-3xl py-4 px-3 transition-transform active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${
            isPaused ? 'opacity-80' : 'opacity-100'
          }`}
        >
          {/* Explicit Phase Label (Color + Text) */}
          <div
            className={`px-3.5 py-1 rounded-lg border text-xs sm:text-sm font-bold tracking-wider mb-3 ${
              isPaused
                ? 'bg-zinc-800 border-zinc-600 text-zinc-100'
                : visuals.badgeBg
            }`}
          >
            {isPaused ? 'IN PAUSA' : visuals.label}
          </div>

          {/* Giant Progress Ring + Tabular Numerals */}
          <div className="relative w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] flex items-center justify-center">
            <svg
              viewBox={`0 0 ${ringSize} ${ringSize}`}
              className="w-full h-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke={visuals.ringTrack}
                strokeWidth={strokeWidth}
              />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke={isPaused ? '#71717a' : visuals.stroke}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={currentStep.isManual ? 0 : dashOffset}
                className="transition-[stroke-dashoffset] duration-100 ease-linear"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
              <div
                className={`font-mono font-extrabold tabular-nums tracking-tight leading-none select-none ${
                  currentStep.isManual
                    ? 'text-[3.5rem] sm:text-[4.25rem]'
                    : 'text-[4.25rem] sm:text-[5rem]'
                } ${isPaused ? 'text-zinc-300' : 'text-zinc-50'}`}
              >
                {formatDurationMMSS(displaySeconds)}
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-400">
                {isPaused ? (
                  <>
                    <Play className="w-4 h-4 fill-current text-zinc-200" />
                    <span className="text-zinc-200 font-semibold">
                      Tocca per riprendere
                    </span>
                  </>
                ) : currentStep.isManual ? (
                  <span className="text-purple-300 font-semibold">
                    In corso · tocca per pausa
                  </span>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Tocca per mettere in pausa</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Current Exercise / Step Title */}
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-50 text-center text-balance mt-3 px-2">
            {currentStep.label}
          </h1>
        </button>

        {/* Massive Manual Finish Button when in Manual/Untimed Work */}
        {currentStep.isManual && (
          <button
            type="button"
            onClick={handleSkipStep}
            className="tap-zone w-full min-h-[76px] px-5 py-4 rounded-2xl bg-purple-500 hover:bg-purple-400 active:scale-[0.985] text-zinc-950 shadow-lg shadow-purple-950/60 flex flex-col items-center justify-center gap-1 transition-all"
          >
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-center leading-tight">
              FINE ESERCIZIO - AVVIA RECUPERO
            </span>
            <span className="text-xs font-semibold text-purple-950/90 tabular-nums">
              Prossimo: {nextLabel}
            </span>
          </button>
        )}

        {/* Next Up Preview (shown clearly when not already inside manual button) */}
        {!currentStep.isManual && (
          <div className="w-full rounded-2xl bg-[#18181b]/90 border border-zinc-800/90 px-4 py-3 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-zinc-400 shrink-0">
              Prossimo step
            </span>
            <span className="text-sm font-semibold text-zinc-100 truncate tabular-nums">
              {nextLabel}
            </span>
          </div>
        )}
      </main>

      {/* Thumb-Zone Bottom Controls */}
      <footer className="w-full max-w-2xl mx-auto px-4 pt-2 pb-safe space-y-2.5 shrink-0">
        {/* Utility Toggles (Audio & Wake Lock) */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleToggleAudio}
            className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
              audioEnabled
                ? 'bg-[#18181b] border-zinc-800 text-zinc-200 hover:bg-zinc-800'
                : 'bg-zinc-950 border-zinc-800/70 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {audioEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
            <span>{audioEnabled ? 'Audio attivo' : 'Audio muto'}</span>
          </button>

          <button
            type="button"
            onClick={wakeLock.toggle}
            disabled={!wakeLock.isSupported}
            className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap disabled:opacity-45 ${
              wakeLock.enabled && wakeLock.isSupported
                ? 'bg-[#18181b] border-zinc-800 text-zinc-200 hover:bg-zinc-800'
                : 'bg-zinc-950 border-zinc-800/70 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Smartphone
              className={`w-4 h-4 shrink-0 ${
                wakeLock.isActive ? 'text-cyan-400' : ''
              }`}
            />
            <span>
              {!wakeLock.isSupported
                ? 'Schermo auto'
                : wakeLock.enabled
                ? 'Schermo attivo'
                : 'Schermo libero'}
            </span>
          </button>
        </div>

        {/* Ergonomic Transport Controls */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={handlePreviousStep}
            className="min-h-[54px] rounded-2xl bg-[#18181b] border border-zinc-800 hover:bg-zinc-800 active:scale-95 text-zinc-100 flex flex-col items-center justify-center gap-1 transition-all"
          >
            <SkipBack className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Indietro</span>
          </button>

          <button
            type="button"
            onClick={handleRestartCurrentStep}
            className="min-h-[54px] rounded-2xl bg-[#18181b] border border-zinc-800 hover:bg-zinc-800 active:scale-95 text-zinc-100 flex flex-col items-center justify-center gap-1 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Riavvia</span>
          </button>

          <button
            type="button"
            onClick={handleSkipStep}
            className="min-h-[54px] rounded-2xl bg-[#18181b] border border-zinc-800 hover:bg-zinc-800 active:scale-95 text-zinc-100 flex flex-col items-center justify-center gap-1 transition-all"
          >
            <SkipForward className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Salta</span>
          </button>

          <button
            type="button"
            onClick={() => setShowExitConfirm(true)}
            className="min-h-[54px] rounded-2xl bg-[#18181b] border border-zinc-800 hover:bg-rose-500/15 active:scale-95 text-rose-400 flex flex-col items-center justify-center gap-1 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Esci</span>
          </button>
        </div>
      </footer>

      {/* Bottom Sheet Exit Confirmation (Thumb-zone friendly, no window.confirm) */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowExitConfirm(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl bg-[#18181b] border-t border-zinc-800 p-5 pb-safe space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-zinc-700 rounded-full mx-auto" />
            <div className="text-center space-y-1">
              <h2 className="font-display text-lg font-bold text-zinc-50">
                Uscire dall&apos;allenamento?
              </h2>
              <p className="text-sm text-zinc-400">
                Il timer corrente verrà interrotto e tornerai alle tue schede.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="min-h-[52px] rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-50 font-semibold text-base transition-colors"
              >
                Continua
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[52px] rounded-2xl bg-rose-500 hover:bg-rose-400 text-zinc-950 font-bold text-base transition-colors"
              >
                Esci ora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

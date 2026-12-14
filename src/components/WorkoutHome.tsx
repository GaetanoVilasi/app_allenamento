import React, { useState } from 'react';
import { Copy, Dumbbell, Pencil, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Workout } from '../types/workout';
import { formatCompactDuration, getWorkoutSummary } from '../utils/storage';

interface WorkoutHomeProps {
  workouts: Workout[];
  onStartWorkout: (workout: Workout) => void;
  onCreateWorkout: () => void;
  onEditWorkout: (workout: Workout) => void;
  onDuplicateWorkout: (workout: Workout) => void;
  onDeleteWorkout: (workoutId: string) => void;
  onRestoreSample: () => void;
}

export const WorkoutHome: React.FC<WorkoutHomeProps> = ({
  workouts,
  onStartWorkout,
  onCreateWorkout,
  onEditWorkout,
  onDuplicateWorkout,
  onDeleteWorkout,
  onRestoreSample,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-50 pb-24 sm:pb-12">
      {/* Clean single-row header */}
      <header className="sticky top-0 z-30 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-6">
          <div className="font-display text-xl font-extrabold tracking-tight text-zinc-50 whitespace-nowrap shrink-0">
            CronoGym
          </div>

          <button
            type="button"
            onClick={onCreateWorkout}
            className="hidden sm:inline-flex min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 font-semibold text-sm items-center gap-2 transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuova scheda</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 text-balance">
              Le tue schede di allenamento
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Scegli una cartella per avviare il timer o personalizza cicli e
              intervalli.
            </p>
          </div>
        </div>

        {workouts.length === 0 ? (
          <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
              <Dumbbell className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-zinc-100">
                Nessuna scheda salvata
              </h2>
              <p className="text-sm text-zinc-400">
                Crea una nuova scheda da zero oppure carica la scheda di esempio
                per provare subito il timer.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCreateWorkout}
                className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Nuova scheda</span>
              </button>
              <button
                type="button"
                onClick={onRestoreSample}
                className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-200 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ripristina 6 schede</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {workouts.map((workout) => {
              const summary = getWorkoutSummary(workout);
              const isConfirmingDelete = confirmDeleteId === workout.id;

              return (
                <article
                  key={workout.id}
                  className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div>
                      <h2 className="font-display text-xl font-bold text-zinc-50 leading-snug text-balance">
                        {workout.name}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-400 mt-1 tabular-nums">
                        {summary.totalCycles}{' '}
                        {summary.totalCycles === 1 ? 'ciclo' : 'cicli'}
                        <span aria-hidden="true"> · </span>
                        {summary.totalRounds}{' '}
                        {summary.totalRounds === 1 ? 'giro' : 'giri'}
                        <span aria-hidden="true"> · </span>
                        {summary.manualCount > 0
                          ? `~${formatCompactDuration(
                              summary.timedSeconds
                            )} + ${summary.manualCount} rip.`
                          : formatCompactDuration(summary.timedSeconds)}
                      </p>
                      {workout.notes && (
                        <p className="text-xs text-zinc-400/90 mt-2 line-clamp-2">
                          {workout.notes}
                        </p>
                      )}
                    </div>

                    {/* Cycle preview list */}
                    <div className="border-t border-zinc-800/80 pt-3 space-y-2">
                      {workout.cycles.slice(0, 3).map((cycle, idx) => (
                        <div
                          key={cycle.id}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono text-xs text-zinc-500 tabular-nums shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-zinc-200 truncate">
                              {cycle.name || `Ciclo ${idx + 1}`}
                            </span>
                          </div>
                          <span className="font-mono text-xs text-zinc-400 tabular-nums shrink-0">
                            {cycle.rounds}x · {cycle.steps.length} step
                          </span>
                        </div>
                      ))}
                      {workout.cycles.length > 3 && (
                        <div className="text-xs text-zinc-500">
                          +{workout.cycles.length - 3} altri cicli
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onStartWorkout(workout)}
                      disabled={workout.cycles.length === 0}
                      className="w-full min-h-[50px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-40 text-zinc-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-all"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>Avvia allenamento</span>
                    </button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-1.5">
                        <span className="text-xs font-medium text-rose-200 pl-2">
                          Eliminare scheda?
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] px-3 rounded-lg bg-zinc-900 text-zinc-200 text-xs font-semibold hover:bg-zinc-800 transition-colors"
                          >
                            No
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              onDeleteWorkout(workout.id);
                            }}
                            className="min-h-[40px] px-3 rounded-lg bg-rose-500 text-zinc-950 text-xs font-bold hover:bg-rose-400 transition-colors"
                          >
                            Elimina
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => onEditWorkout(workout)}
                          className="min-h-[44px] px-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Pencil className="w-4 h-4 shrink-0" />
                          <span>Modifica</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateWorkout(workout)}
                          className="min-h-[44px] px-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Copy className="w-4 h-4 shrink-0" />
                          <span>Duplica</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(workout.id)}
                          className="min-h-[44px] px-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-rose-500/15 text-rose-400 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>Elimina</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Mobile thumb-zone CTA */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-[#09090b] via-[#09090b]/95 to-transparent pt-4 px-4 pb-safe">
        <button
          type="button"
          onClick={onCreateWorkout}
          className="w-full min-h-[52px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Nuova scheda</span>
        </button>
      </div>
    </div>
  );
};

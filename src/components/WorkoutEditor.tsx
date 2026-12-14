import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { WorkCycle, Workout } from '../types/workout';
import {
  createDefaultCycle,
  duplicateCycleData,
  formatCompactDuration,
  formatDurationMMSS,
} from '../utils/storage';
import { CycleBuilder } from './CycleBuilder';

interface WorkoutEditorProps {
  initialWorkout: Workout;
  isNew: boolean;
  onSave: (workout: Workout, navigateHome?: boolean) => void;
  onStartWorkout: (workout: Workout) => void;
  onBack: () => void;
}

export const WorkoutEditor: React.FC<WorkoutEditorProps> = ({
  initialWorkout,
  isNew,
  onSave,
  onStartWorkout,
  onBack,
}) => {
  const [name, setName] = useState(initialWorkout.name);
  const [notes, setNotes] = useState(initialWorkout.notes ?? '');
  const [cycles, setCycles] = useState<WorkCycle[]>(
    initialWorkout.cycles.length > 0
      ? initialWorkout.cycles
      : [createDefaultCycle(1)]
  );
  const [editingCycle, setEditingCycle] = useState<{
    cycle: WorkCycle;
    isNew: boolean;
  } | null>(null);
  const [nameError, setNameError] = useState(false);

  const buildWorkoutObject = (): Workout => ({
    ...initialWorkout,
    name: name.trim() || 'Allenamento senza nome',
    notes: notes.trim(),
    cycles,
    updatedAt: Date.now(),
  });

  const handleSaveWorkout = () => {
    if (!name.trim()) {
      setNameError(true);
      return;
    }
    onSave(buildWorkoutObject(), true);
  };

  const handleStart = () => {
    if (cycles.length === 0) return;
    const workoutObj = buildWorkoutObject();
    onSave(workoutObj, false);
    onStartWorkout(workoutObj);
  };

  const handleMoveCycle = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= cycles.length) return;
    setCycles((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleDuplicateCycle = (index: number) => {
    const source = cycles[index];
    const cloned = duplicateCycleData(source);
    setCycles((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, cloned);
      return copy;
    });
  };

  const handleDeleteCycle = (cycleId: string) => {
    setCycles((prev) => prev.filter((c) => c.id !== cycleId));
  };

  const handleOpenNewCycle = () => {
    setEditingCycle({
      cycle: createDefaultCycle(cycles.length + 1),
      isNew: true,
    });
  };

  const handleOpenEditCycle = (cycle: WorkCycle) => {
    setEditingCycle({
      cycle,
      isNew: false,
    });
  };

  const handleSaveCycle = (savedCycle: WorkCycle) => {
    setCycles((prev) => {
      const exists = prev.some((c) => c.id === savedCycle.id);
      if (exists) {
        return prev.map((c) => (c.id === savedCycle.id ? savedCycle : c));
      }
      return [...prev, savedCycle];
    });
    setEditingCycle(null);
  };

  if (editingCycle) {
    return (
      <CycleBuilder
        initialCycle={editingCycle.cycle}
        onSave={handleSaveCycle}
        onCancel={() => setEditingCycle(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-50 pb-28">
      {/* Sticky header */}
      <header className="sticky top-0 z-30 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-zinc-50 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Schede</span>
          </button>
          <h1 className="font-display text-base sm:text-lg font-bold tracking-tight truncate">
            {isNew ? 'Nuova scheda' : 'Modifica scheda'}
          </h1>
          <div className="w-16" aria-hidden="true" />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Workout Folder Details */}
        <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-4 sm:p-6 space-y-4">
          <div>
            <label
              htmlFor="workout-name"
              className="block text-sm font-semibold text-zinc-200 mb-2"
            >
              Nome scheda
            </label>
            <input
              id="workout-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError && e.target.value.trim()) setNameError(false);
              }}
              placeholder="Es. Push Day, Full Body, HIIT"
              className={`w-full min-h-[48px] px-3.5 rounded-xl bg-zinc-950 border text-zinc-50 placeholder:text-zinc-500 text-base focus:outline-none transition-colors ${
                nameError
                  ? 'border-rose-500 focus:border-rose-400'
                  : 'border-zinc-800 focus:border-emerald-500'
              }`}
            />
            {nameError && (
              <p className="text-xs text-rose-400 mt-1.5">
                Inserisci un nome per la scheda prima di salvare.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="workout-notes"
              className="block text-sm font-semibold text-zinc-200 mb-2"
            >
              Note (opzionale)
            </label>
            <input
              id="workout-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Es. Focus ipertrofia, recuperi completi"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-50 placeholder:text-zinc-500 text-sm sm:text-base focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>
        </section>

        {/* Cycles List */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-100">
                Cicli di lavoro
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {cycles.length}{' '}
                {cycles.length === 1 ? 'ciclo configurato' : 'cicli configurati'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenNewCycle}
              className="min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-100 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Aggiungi ciclo</span>
            </button>
          </div>

          {cycles.length === 0 ? (
            <div className="rounded-2xl bg-[#18181b] border border-dashed border-zinc-700 p-8 text-center space-y-3">
              <p className="text-sm text-zinc-400">
                Nessun ciclo presente in questa scheda.
              </p>
              <button
                type="button"
                onClick={handleOpenNewCycle}
                className="min-h-[48px] px-5 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-sm inline-flex items-center gap-2 hover:bg-emerald-400 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Crea primo ciclo</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cycles.map((cycle, index) => {
                const roundTimedSec = cycle.steps.reduce(
                  (acc, s) =>
                    acc + (s.type === 'manual_work' ? 0 : s.durationSec),
                  0
                );
                const manualCount = cycle.steps.filter(
                  (s) => s.type === 'manual_work'
                ).length;
                const totalTimedSec =
                  cycle.prepSec + roundTimedSec * cycle.rounds;

                return (
                  <div
                    key={cycle.id}
                    className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-mono text-zinc-400 tabular-nums">
                          Ciclo {String(index + 1).padStart(2, '0')}
                        </div>
                        <h3 className="font-display text-lg font-bold text-zinc-50 truncate mt-0.5">
                          {cycle.name.trim() || `Ciclo ${index + 1}`}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-400 mt-1 tabular-nums">
                          {cycle.rounds}{' '}
                          {cycle.rounds === 1 ? 'giro' : 'giri'}
                          <span aria-hidden="true"> · </span>
                          {cycle.steps.length} step
                          {cycle.prepSec > 0 && (
                            <>
                              <span aria-hidden="true"> · </span>
                              {cycle.prepSec}s prep
                            </>
                          )}
                          <span aria-hidden="true"> · </span>
                          {manualCount > 0
                            ? `~${formatCompactDuration(totalTimedSec)} + rip.`
                            : formatCompactDuration(totalTimedSec)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveCycle(index, -1)}
                          disabled={index === 0}
                          aria-label="Sposta ciclo su"
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-zinc-50 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCycle(index, 1)}
                          disabled={index === cycles.length - 1}
                          aria-label="Sposta ciclo giù"
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-zinc-50 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Step sequence preview */}
                    <div className="border-t border-zinc-800/80 pt-3 space-y-1.5">
                      {cycle.steps.map((step, sIdx) => {
                        const accentText =
                          step.type === 'timed_work'
                            ? 'text-emerald-400'
                            : step.type === 'manual_work'
                            ? 'text-purple-400'
                            : 'text-cyan-400';

                        const typeWord =
                          step.type === 'timed_work'
                            ? 'Lavoro'
                            : step.type === 'manual_work'
                            ? 'Libero'
                            : 'Recupero';

                        return (
                          <div
                            key={step.id}
                            className="flex items-center justify-between gap-3 text-sm py-1"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="font-mono text-xs text-zinc-500 tabular-nums w-5 shrink-0">
                                {sIdx + 1}.
                              </span>
                              <span
                                className={`text-xs font-semibold shrink-0 ${accentText}`}
                              >
                                {typeWord}
                              </span>
                              <span className="text-zinc-200 truncate">
                                {step.label || typeWord}
                              </span>
                            </div>
                            <span className="font-mono text-xs font-semibold tabular-nums text-zinc-400 shrink-0">
                              {step.type === 'manual_work'
                                ? 'Manuale'
                                : formatDurationMMSS(step.durationSec)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Cycle actions */}
                    <div className="border-t border-zinc-800/80 pt-3 grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEditCycle(cycle)}
                        className="min-h-[44px] px-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-100 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Pencil className="w-4 h-4 shrink-0" />
                        <span>Modifica</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateCycle(index)}
                        className="min-h-[44px] px-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Copy className="w-4 h-4 shrink-0" />
                        <span>Duplica</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCycle(cycle.id)}
                        className="min-h-[44px] px-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-rose-500/15 text-rose-400 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>Elimina</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleOpenNewCycle}
                className="w-full min-h-[52px] rounded-2xl border border-dashed border-zinc-700 hover:border-zinc-500 bg-[#18181b]/60 text-zinc-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Aggiungi un altro ciclo</span>
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Thumb-zone bottom CTA bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-[#09090b] via-[#09090b]/95 to-transparent pt-4 px-4 pb-safe">
        <div className="max-w-5xl mx-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleSaveWorkout}
            className="min-h-[52px] rounded-2xl bg-zinc-800 hover:bg-zinc-700 active:scale-[0.99] text-zinc-50 font-display font-bold text-base flex items-center justify-center gap-2 transition-all"
          >
            <Check className="w-5 h-5" />
            <span>Salva scheda</span>
          </button>
          <button
            type="button"
            onClick={handleStart}
            disabled={cycles.length === 0}
            className="min-h-[52px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-40 text-zinc-950 font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Avvia</span>
          </button>
        </div>
      </div>
    </div>
  );
};

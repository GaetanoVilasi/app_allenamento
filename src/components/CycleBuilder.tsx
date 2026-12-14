import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Coffee,
  Hand,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CycleStep, StepType, WorkCycle } from '../types/workout';
import {
  createId,
  formatCompactDuration,
  getDefaultStepLabel,
} from '../utils/storage';
import { DurationInput } from './DurationInput';

interface CycleBuilderProps {
  initialCycle: WorkCycle;
  onSave: (cycle: WorkCycle) => void;
  onCancel: () => void;
}

export const CycleBuilder: React.FC<CycleBuilderProps> = ({
  initialCycle,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(initialCycle.name);
  const [prepSec, setPrepSec] = useState(initialCycle.prepSec);
  const [rounds, setRounds] = useState(Math.max(1, initialCycle.rounds));
  const [steps, setSteps] = useState<CycleStep[]>(
    initialCycle.steps.length > 0
      ? initialCycle.steps
      : [
          {
            id: createId(),
            type: 'timed_work',
            label: 'Lavoro a tempo',
            durationSec: 40,
          },
          {
            id: createId(),
            type: 'rest',
            label: 'Recupero',
            durationSec: 20,
          },
        ]
  );

  const handleUpdateStep = (
    stepId: string,
    patch: Partial<CycleStep>
  ) => {
    setSteps((prev) =>
      prev.map((step) => {
        if (step.id !== stepId) return step;
        const updated = { ...step, ...patch };
        // If user switched type and label was a default label, update label automatically
        if (patch.type && patch.type !== step.type) {
          const defaultLabels = [
            'Lavoro a tempo',
            'Lavoro a ripetizioni',
            'Recupero',
            'Esercizio',
            '',
          ];
          if (defaultLabels.includes(step.label.trim())) {
            updated.label = getDefaultStepLabel(patch.type);
          }
          if (patch.type !== 'manual_work' && updated.durationSec < 5) {
            updated.durationSec = patch.type === 'rest' ? 30 : 40;
          }
        }
        return updated;
      })
    );
  };

  const handleAddStep = (type: StepType) => {
    const newStep: CycleStep = {
      id: createId(),
      type,
      label: getDefaultStepLabel(type),
      durationSec: type === 'manual_work' ? 0 : type === 'rest' ? 30 : 40,
    };
    setSteps((prev) => [...prev, newStep]);
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleRemoveStep = (stepId: string) => {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialCycle.id,
      name: name.trim(),
      prepSec: Math.max(0, prepSec),
      rounds: Math.max(1, rounds),
      steps,
    });
  };

  const roundTimedSec = steps.reduce(
    (acc, s) => acc + (s.type === 'manual_work' ? 0 : s.durationSec),
    0
  );
  const manualStepsInRound = steps.filter(
    (s) => s.type === 'manual_work'
  ).length;
  const totalCycleTimedSec = prepSec + roundTimedSec * rounds;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-50 pb-28">
      {/* Sticky compact header */}
      <header className="sticky top-0 z-30 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] min-w-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-zinc-50 transition-colors whitespace-nowrap"
          >
            <X className="w-5 h-5" />
            <span>Annulla</span>
          </button>
          <h1 className="font-display text-base sm:text-lg font-bold tracking-tight truncate">
            Configura ciclo
          </h1>
          <div className="min-w-[72px] text-right text-xs font-mono tabular-nums text-zinc-400">
            {formatCompactDuration(totalCycleTimedSec)}
          </div>
        </div>
      </header>

      <form
        id="cycle-builder-form"
        onSubmit={handleSave}
        className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-6"
      >
        {/* Basic cycle parameters */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-4 sm:p-5 space-y-4">
            <div>
              <label
                htmlFor="cycle-name"
                className="block text-sm font-semibold text-zinc-200 mb-2"
              >
                Nome del ciclo (opzionale)
              </label>
              <input
                id="cycle-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Es. Superset Petto / Dorso"
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-50 placeholder:text-zinc-500 text-base focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Cycle Repetitions */}
            <div className="pt-2 border-t border-zinc-800/80">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-zinc-200">
                    Ripetizioni del ciclo (Giri)
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Quante volte ripetere l&apos;intera sequenza
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-xl p-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setRounds((r) => Math.max(1, r - 1))}
                    disabled={rounds <= 1}
                    aria-label="Diminuisci giri"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-100 hover:bg-zinc-800 active:scale-95 disabled:opacity-35 transition-all"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-mono text-xl font-bold tabular-nums">
                    {rounds}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRounds((r) => Math.min(99, r + 1))}
                    aria-label="Aumenta giri"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-100 hover:bg-zinc-800 active:scale-95 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Preparation Time */}
          <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-zinc-200">
                  Preparazione iniziale
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Conto alla rovescia prima del primo esercizio
                </div>
              </div>
              <span className="font-mono text-lg font-bold tabular-nums text-amber-400">
                {prepSec === 0 ? 'Salta' : `${prepSec}s`}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 pt-1">
              {[0, 5, 10, 15, 30].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setPrepSec(sec)}
                  className={`min-h-[44px] rounded-xl text-sm font-mono font-semibold tabular-nums transition-colors ${
                    prepSec === sec
                      ? 'bg-amber-500 text-zinc-950'
                      : 'bg-zinc-950 text-zinc-300 border border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {sec === 0 ? '0s' : `${sec}s`}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-zinc-400">Regolazione fine</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPrepSec((p) => Math.max(0, p - 5))}
                  disabled={prepSec <= 0}
                  aria-label="Riduci preparazione di 5 secondi"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 hover:bg-zinc-800 disabled:opacity-35 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPrepSec((p) => Math.min(300, p + 5))}
                  aria-label="Aumenta preparazione di 5 secondi"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 hover:bg-zinc-800 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Flexible Interval Sequence */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-100">
                Sequenza del ciclo
              </h2>
              <p className="text-xs text-zinc-400">
                {steps.length} step per giro ·{' '}
                {manualStepsInRound > 0
                  ? `${formatCompactDuration(roundTimedSec)} a tempo + ${manualStepsInRound} ${
                      manualStepsInRound === 1 ? 'fase libera' : 'fasi libere'
                    }`
                  : `${formatCompactDuration(roundTimedSec)} per giro`}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {steps.map((step, index) => {
              const typeTheme =
                step.type === 'timed_work'
                  ? 'border-emerald-500/35'
                  : step.type === 'manual_work'
                  ? 'border-purple-500/35'
                  : 'border-cyan-500/35';

              return (
                <div
                  key={step.id}
                  className={`rounded-2xl bg-[#18181b] border ${typeTheme} p-4 space-y-3.5`}
                >
                  {/* Step top header: index + move/delete */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-zinc-400 tabular-nums">
                      Step {String(index + 1).padStart(2, '0')} di{' '}
                      {String(steps.length).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMoveStep(index, -1)}
                        disabled={index === 0}
                        aria-label="Sposta step su"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-zinc-50 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStep(index, 1)}
                        disabled={index === steps.length - 1}
                        aria-label="Sposta step giù"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-zinc-50 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveStep(step.id)}
                        disabled={steps.length <= 1}
                        aria-label="Elimina step"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-rose-400 hover:bg-rose-500/15 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Step Type Segmented Control */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateStep(step.id, { type: 'timed_work' })
                      }
                      className={`min-h-[44px] px-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                        step.type === 'timed_work'
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">A tempo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateStep(step.id, { type: 'manual_work' })
                      }
                      className={`min-h-[44px] px-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                        step.type === 'manual_work'
                          ? 'bg-purple-500 text-zinc-50'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      <Hand className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Ripetizioni</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdateStep(step.id, { type: 'rest' })}
                      className={`min-h-[44px] px-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                        step.type === 'rest'
                          ? 'bg-cyan-500 text-zinc-950'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      <Coffee className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Recupero</span>
                    </button>
                  </div>

                  {/* Exercise / Step Name */}
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      {step.type === 'rest'
                        ? 'Etichetta recupero (opzionale)'
                        : 'Nome esercizio (opzionale)'}
                    </label>
                    <input
                      type="text"
                      value={step.label}
                      onChange={(e) =>
                        handleUpdateStep(step.id, { label: e.target.value })
                      }
                      placeholder={
                        step.type === 'rest'
                          ? 'Es. Recupero attivo'
                          : step.type === 'manual_work'
                          ? 'Es. Panca Piana (10 rip)'
                          : 'Es. Plank isometrico'
                      }
                      className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-50 placeholder:text-zinc-500 text-sm sm:text-base focus:outline-none focus:border-zinc-500 transition-colors"
                    />
                  </div>

                  {/* Duration or Manual Mode Info */}
                  {step.type === 'manual_work' ? (
                    <div className="rounded-xl bg-purple-500/10 border border-purple-500/25 px-3.5 py-3 text-xs sm:text-sm text-purple-200">
                      Lavoro libero senza timer: durante l&apos;allenamento vedrai
                      il cronometro progressivo e il pulsante per avviare subito
                      il recupero.
                    </div>
                  ) : (
                    <DurationInput
                      label="Durata step"
                      seconds={step.durationSec}
                      onChange={(next) =>
                        handleUpdateStep(step.id, { durationSec: next })
                      }
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Step Buttons */}
          <div className="rounded-2xl bg-[#18181b] border border-dashed border-zinc-700 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-zinc-400">
              Aggiungi un altro step alla sequenza
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleAddStep('timed_work')}
                className="min-h-[48px] px-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Lavoro a tempo</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddStep('manual_work')}
                className="min-h-[48px] px-4 rounded-xl bg-purple-500/15 border border-purple-500/35 text-purple-300 hover:bg-purple-500/25 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Lavoro libero</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddStep('rest')}
                className="min-h-[48px] px-4 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 hover:bg-cyan-500/25 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Recupero</span>
              </button>
            </div>
          </div>
        </section>
      </form>

      {/* Thumb-zone Save CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-[#09090b] via-[#09090b]/95 to-transparent pt-4 px-4 pb-safe">
        <div className="max-w-4xl mx-auto">
          <button
            type="submit"
            form="cycle-builder-form"
            className="w-full min-h-[52px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-zinc-950 font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all"
          >
            <Check className="w-5 h-5" />
            <span>Salva ciclo</span>
          </button>
        </div>
      </div>
    </div>
  );
};

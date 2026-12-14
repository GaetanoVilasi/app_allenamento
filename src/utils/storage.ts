import { CycleStep, PlayableStep, StepType, WorkCycle, Workout } from '../types/workout';

const STORAGE_KEY = 'cronogym_workouts_v1';
const WEEKLY_SEED_FLAG = 'cronogym_weekly_program_seeded_v1';

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getDefaultStepLabel(type: StepType): string {
  switch (type) {
    case 'timed_work':
      return 'Lavoro a tempo';
    case 'manual_work':
      return 'Lavoro a ripetizioni';
    case 'rest':
      return 'Recupero';
  }
}

export function createDefaultCycle(index = 1): WorkCycle {
  return {
    id: createId(),
    name: `Ciclo ${index}`,
    prepSec: 10,
    rounds: 3,
    steps: [
      {
        id: createId(),
        type: 'timed_work',
        label: 'Esercizio',
        durationSec: 40,
      },
      {
        id: createId(),
        type: 'rest',
        label: 'Recupero',
        durationSec: 20,
      },
    ],
  };
}

function createPreWorkoutCycle(): WorkCycle {
  return {
    id: createId(),
    name: 'Pre-Workout · Riscaldamento & Mobilità Caviglie (5 min)',
    prepSec: 10,
    rounds: 1,
    steps: [
      {
        id: createId(),
        type: 'timed_work',
        label: 'Circonduzioni braccia e bacino',
        durationSec: 60,
      },
      {
        id: createId(),
        type: 'timed_work',
        label: 'Mobilità caviglie (ginocchio avanti al muro, tallone a terra)',
        durationSec: 120,
      },
      {
        id: createId(),
        type: 'timed_work',
        label: 'Squat profondo assistito (allo stipite della porta)',
        durationSec: 120,
      },
    ],
  };
}

function createPostWorkoutCycle(): WorkCycle {
  return {
    id: createId(),
    name: 'Post-Workout · Defaticamento & Stretching (5 min)',
    prepSec: 5,
    rounds: 1,
    steps: [
      {
        id: createId(),
        type: 'timed_work',
        label: 'Allungamento petto',
        durationSec: 60,
      },
      {
        id: createId(),
        type: 'timed_work',
        label: 'Allungamento quadricipiti',
        durationSec: 90,
      },
      {
        id: createId(),
        type: 'timed_work',
        label: 'Allungamento femorali',
        durationSec: 90,
      },
      {
        id: createId(),
        type: 'timed_work',
        label: 'Squat profondo assistito (defaticamento)',
        durationSec: 60,
      },
    ],
  };
}

export function createSampleWorkouts(): Workout[] {
  const now = Date.now();

  return [
    {
      id: createId(),
      name: '1 · Lunedì — Petto, Spalle & Tricipiti',
      notes: '4 giri · 30s recupero · Pre-Workout e Post-Workout inclusi (35-40 min)',
      createdAt: now,
      updatedAt: now,
      cycles: [
        createPreWorkoutCycle(),
        {
          id: createId(),
          name: 'Allenamento · Petto, Spalle & Tricipiti',
          prepSec: 10,
          rounds: 4,
          steps: [
            {
              id: createId(),
              type: 'manual_work',
              label: 'Push-Up (10-15 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Pike Push-Up (8-12 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Dip su sedia (12-15 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Close-Grip Push-Up (8-10 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Plank to Push-Up',
              durationSec: 40,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero fine giro',
              durationSec: 30,
            },
          ],
        },
        createPostWorkoutCycle(),
      ],
    },
    {
      id: createId(),
      name: '2 · Martedì — Gambe & Glutei',
      notes: '4 giri · 45s recupero · Pre-Workout e Post-Workout inclusi (35-40 min)',
      createdAt: now + 1,
      updatedAt: now + 1,
      cycles: [
        createPreWorkoutCycle(),
        {
          id: createId(),
          name: 'Allenamento · Gambe & Glutei',
          prepSec: 10,
          rounds: 4,
          steps: [
            {
              id: createId(),
              type: 'manual_work',
              label: 'Squat con rialzo talloni (15 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Affondi inversi (10 per gamba)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Ponte glutei (20 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Good Morning (15 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Wall Sit',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero fine giro',
              durationSec: 45,
            },
          ],
        },
        createPostWorkoutCycle(),
      ],
    },
    {
      id: createId(),
      name: '3 · Mercoledì — Riposo Attivo',
      notes: 'Camminata veloce (20-30 min) o Stretching leggero · Pre e Post inclusi',
      createdAt: now + 2,
      updatedAt: now + 2,
      cycles: [
        createPreWorkoutCycle(),
        {
          id: createId(),
          name: 'Riposo Attivo · Camminata o Stretching',
          prepSec: 10,
          rounds: 1,
          steps: [
            {
              id: createId(),
              type: 'timed_work',
              label: 'Camminata veloce (o mobilità dolce)',
              durationSec: 1500,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Stretching leggero',
              durationSec: 300,
            },
          ],
        },
        createPostWorkoutCycle(),
      ],
    },
    {
      id: createId(),
      name: '4 · Giovedì — Dorso & Bicipiti',
      notes: '4 giri · 30s recupero · Pre-Workout e Post-Workout inclusi (35-40 min)',
      createdAt: now + 3,
      updatedAt: now + 3,
      cycles: [
        createPreWorkoutCycle(),
        {
          id: createId(),
          name: 'Allenamento · Dorso & Bicipiti',
          prepSec: 10,
          rounds: 4,
          steps: [
            {
              id: createId(),
              type: 'manual_work',
              label: 'Superman con tirata (15 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Towel Row / Rematore (12 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Reverse Snow Angels (12 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Curl con asciugamano (Braccio SX)',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Curl con asciugamano (Braccio DX)',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Shoulder Taps',
              durationSec: 40,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero fine giro',
              durationSec: 30,
            },
          ],
        },
        createPostWorkoutCycle(),
      ],
    },
    {
      id: createId(),
      name: '5 · Venerdì — Core & Cardio HIIT',
      notes: '4 giri · 30s lavoro / 15s pausa · Pre-Workout e Post-Workout inclusi',
      createdAt: now + 4,
      updatedAt: now + 4,
      cycles: [
        createPreWorkoutCycle(),
        {
          id: createId(),
          name: 'Allenamento · Core & Cardio HIIT',
          prepSec: 10,
          rounds: 4,
          steps: [
            {
              id: createId(),
              type: 'timed_work',
              label: 'Mountain Climbers',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Pausa',
              durationSec: 15,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Bicycle Crunch',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Pausa',
              durationSec: 15,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Half Burpees',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Pausa',
              durationSec: 15,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Plank sui gomiti',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Pausa',
              durationSec: 15,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Jumping Jacks',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Pausa fine giro',
              durationSec: 15,
            },
          ],
        },
        createPostWorkoutCycle(),
      ],
    },
    {
      id: createId(),
      name: '6 · Sabato — Gambe + Richiamo Full Body',
      notes: '3 giri · 45s recupero · Pre-Workout e Post-Workout inclusi (35-40 min)',
      createdAt: now + 5,
      updatedAt: now + 5,
      cycles: [
        createPreWorkoutCycle(),
        {
          id: createId(),
          name: 'Allenamento · Gambe + Richiamo Full Body',
          prepSec: 10,
          rounds: 3,
          steps: [
            {
              id: createId(),
              type: 'manual_work',
              label: 'Sumo Squat (15 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Stacco monopodalico (8 per gamba)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Push-Up (10-12 rip)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'manual_work',
              label: 'Affondi laterali (10 per lato)',
              durationSec: 0,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero',
              durationSec: 45,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Plank laterale (Lato SX)',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'timed_work',
              label: 'Plank laterale (Lato DX)',
              durationSec: 30,
            },
            {
              id: createId(),
              type: 'rest',
              label: 'Recupero fine giro',
              durationSec: 45,
            },
          ],
        },
        createPostWorkoutCycle(),
      ],
    },
  ];
}

export function loadWorkouts(): Workout[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const weeklySeeded = localStorage.getItem(WEEKLY_SEED_FLAG) === 'true';

    if (!raw) {
      const initial = createSampleWorkouts();
      saveWorkouts(initial);
      localStorage.setItem(WEEKLY_SEED_FLAG, 'true');
      return initial;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const initial = createSampleWorkouts();
      saveWorkouts(initial);
      localStorage.setItem(WEEKLY_SEED_FLAG, 'true');
      return initial;
    }

    if (!weeklySeeded) {
      // Preserve any custom workouts the user might have created, remove old single default sample
      const userCustom = parsed.filter(
        (w: Workout) => w?.name !== 'Push Day — Forza & Ipertrofia'
      );
      const merged = [...createSampleWorkouts(), ...userCustom];
      saveWorkouts(merged);
      localStorage.setItem(WEEKLY_SEED_FLAG, 'true');
      return merged;
    }

    return parsed;
  } catch {
    return createSampleWorkouts();
  }
}

export function saveWorkouts(workouts: Workout[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function duplicateCycleData(cycle: WorkCycle): WorkCycle {
  return {
    ...cycle,
    id: createId(),
    name: cycle.name ? `${cycle.name} (Copia)` : 'Ciclo (Copia)',
    steps: cycle.steps.map((step) => ({
      ...step,
      id: createId(),
    })),
  };
}

export function duplicateWorkoutData(workout: Workout): Workout {
  const now = Date.now();
  return {
    ...workout,
    id: createId(),
    name: `${workout.name} (Copia)`,
    createdAt: now,
    updatedAt: now,
    cycles: workout.cycles.map((cycle) => ({
      ...cycle,
      id: createId(),
      steps: cycle.steps.map((step: CycleStep) => ({
        ...step,
        id: createId(),
      })),
    })),
  };
}

export function formatDurationMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCompactDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}

export function getWorkoutSummary(workout: Workout): {
  totalCycles: number;
  timedSeconds: number;
  manualCount: number;
  totalRounds: number;
} {
  let timedSeconds = 0;
  let manualCount = 0;
  let totalRounds = 0;

  for (const cycle of workout.cycles) {
    timedSeconds += Math.max(0, cycle.prepSec);
    totalRounds += Math.max(1, cycle.rounds);
    for (const step of cycle.steps) {
      if (step.type === 'manual_work') {
        manualCount += cycle.rounds;
      } else {
        timedSeconds += Math.max(0, step.durationSec) * cycle.rounds;
      }
    }
  }

  return {
    totalCycles: workout.cycles.length,
    timedSeconds,
    manualCount,
    totalRounds,
  };
}

export function flattenWorkout(workout: Workout): PlayableStep[] {
  const timeline: PlayableStep[] = [];
  const totalCycles = workout.cycles.length;

  workout.cycles.forEach((cycle, cycleIndex) => {
    const cycleName = cycle.name.trim() || `Ciclo ${cycleIndex + 1}`;
    const totalRounds = Math.max(1, cycle.rounds);
    const totalStepsInRound = cycle.steps.length;

    if (totalStepsInRound === 0) return;

    if (cycle.prepSec > 0) {
      timeline.push({
        id: `${cycle.id}_prep`,
        phase: 'prep',
        label: 'Preparazione',
        durationSec: cycle.prepSec,
        isManual: false,
        cycleIndex,
        totalCycles,
        cycleName,
        roundIndex: 0,
        totalRounds,
        stepIndex: -1,
        totalStepsInRound,
      });
    }

    for (let roundIndex = 0; roundIndex < totalRounds; roundIndex++) {
      cycle.steps.forEach((step, stepIndex) => {
        timeline.push({
          id: `${cycle.id}_r${roundIndex}_s${step.id}`,
          phase: step.type,
          label: step.label.trim() || getDefaultStepLabel(step.type),
          durationSec: step.type === 'manual_work' ? 0 : Math.max(1, step.durationSec),
          isManual: step.type === 'manual_work',
          cycleIndex,
          totalCycles,
          cycleName,
          roundIndex,
          totalRounds,
          stepIndex,
          totalStepsInRound,
        });
      });
    }
  });

  return timeline;
}

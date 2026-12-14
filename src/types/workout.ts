export type StepType = 'timed_work' | 'manual_work' | 'rest';

export type PlayerPhase = 'prep' | 'timed_work' | 'manual_work' | 'rest';

export interface CycleStep {
  id: string;
  type: StepType;
  label: string;
  durationSec: number;
}

export interface WorkCycle {
  id: string;
  name: string;
  prepSec: number;
  rounds: number;
  steps: CycleStep[];
}

export interface Workout {
  id: string;
  name: string;
  notes?: string;
  cycles: WorkCycle[];
  createdAt: number;
  updatedAt: number;
}

export interface PlayableStep {
  id: string;
  phase: PlayerPhase;
  label: string;
  durationSec: number;
  isManual: boolean;
  cycleIndex: number;
  totalCycles: number;
  cycleName: string;
  roundIndex: number;
  totalRounds: number;
  stepIndex: number;
  totalStepsInRound: number;
}

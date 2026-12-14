import { PlayerPhase } from '../types/workout';

class WorkoutAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(value: boolean) {
    this.enabled = value;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
  }

  private playTone(
    freq: number,
    durationMs: number,
    type: OscillatorType = 'sine',
    volume = 0.22,
    delayMs = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }

  public playCountdownTick(secondsLeft: number): void {
    if (!this.enabled) return;
    if (secondsLeft === 3 || secondsLeft === 2) {
      this.playTone(620, 110, 'triangle', 0.18);
    } else if (secondsLeft === 1) {
      this.playTone(740, 140, 'triangle', 0.22);
    }
  }

  public playPhaseTransition(phase: PlayerPhase): void {
    if (!this.enabled) return;
    switch (phase) {
      case 'prep':
        this.playTone(520, 140, 'sine', 0.2);
        break;
      case 'timed_work':
        // Energetic ascending double chime for Work
        this.playTone(660, 130, 'triangle', 0.25, 0);
        this.playTone(990, 220, 'triangle', 0.28, 120);
        break;
      case 'manual_work':
        // Distinct rich double tone for Manual / Rep Work
        this.playTone(587.33, 140, 'triangle', 0.24, 0);
        this.playTone(880, 240, 'sine', 0.26, 130);
        break;
      case 'rest':
        // Calm descending double tone for Rest
        this.playTone(660, 140, 'sine', 0.2, 0);
        this.playTone(440, 240, 'sine', 0.22, 130);
        break;
    }
  }

  public playWorkoutComplete(): void {
    if (!this.enabled) return;
    this.playTone(523.25, 140, 'triangle', 0.22, 0);
    this.playTone(659.25, 140, 'triangle', 0.24, 140);
    this.playTone(783.99, 160, 'triangle', 0.25, 280);
    this.playTone(1046.5, 360, 'triangle', 0.28, 430);
  }
}

export const workoutAudio = new WorkoutAudioEngine();

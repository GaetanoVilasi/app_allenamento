import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface DurationInputProps {
  seconds: number;
  onChange: (nextSeconds: number) => void;
  minSeconds?: number;
  maxSeconds?: number;
  stepSeconds?: number;
  label?: string;
}

export const DurationInput: React.FC<DurationInputProps> = ({
  seconds,
  onChange,
  minSeconds = 5,
  maxSeconds = 3599,
  stepSeconds = 5,
  label,
}) => {
  const safeSeconds = Math.max(minSeconds, Math.min(maxSeconds, seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;

  const updateTotal = (next: number) => {
    const clamped = Math.max(minSeconds, Math.min(maxSeconds, next));
    onChange(clamped);
  };

  const adjustMinutes = (delta: number) => {
    updateTotal(safeSeconds + delta * 60);
  };

  const adjustSeconds = (delta: number) => {
    updateTotal(safeSeconds + delta);
  };

  return (
    <div className="space-y-2">
      {label && (
        <span className="block text-xs font-medium text-zinc-400">{label}</span>
      )}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Minutes control */}
        <div className="flex items-center justify-between rounded-xl bg-zinc-950/90 border border-zinc-800 p-1.5">
          <button
            type="button"
            onClick={() => adjustMinutes(-1)}
            disabled={safeSeconds - 60 < minSeconds && mins === 0}
            aria-label="Riduci minuti"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-200 hover:bg-zinc-800 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-all"
          >
            <Minus className="w-4 h-4" />
          </button>
          <div className="text-center px-1">
            <div className="font-mono text-lg font-bold tabular-nums text-zinc-50 leading-none">
              {String(mins).padStart(2, '0')}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">min</div>
          </div>
          <button
            type="button"
            onClick={() => adjustMinutes(1)}
            disabled={safeSeconds + 60 > maxSeconds}
            aria-label="Aumenta minuti"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-200 hover:bg-zinc-800 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Seconds control */}
        <div className="flex items-center justify-between rounded-xl bg-zinc-950/90 border border-zinc-800 p-1.5">
          <button
            type="button"
            onClick={() => adjustSeconds(-stepSeconds)}
            disabled={safeSeconds <= minSeconds}
            aria-label={`Riduci ${stepSeconds} secondi`}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-200 hover:bg-zinc-800 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-all"
          >
            <Minus className="w-4 h-4" />
          </button>
          <div className="text-center px-1">
            <div className="font-mono text-lg font-bold tabular-nums text-zinc-50 leading-none">
              {String(secs).padStart(2, '0')}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">sec</div>
          </div>
          <button
            type="button"
            onClick={() => adjustSeconds(stepSeconds)}
            disabled={safeSeconds >= maxSeconds}
            aria-label={`Aumenta ${stepSeconds} secondi`}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-zinc-900 text-zinc-200 hover:bg-zinc-800 active:scale-95 disabled:opacity-35 disabled:pointer-events-none transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick one-tap presets */}
      <div className="flex flex-wrap gap-1.5">
        {[15, 30, 45, 60, 90, 120].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => updateTotal(preset)}
            className={`min-h-[36px] px-2.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors whitespace-nowrap ${
              safeSeconds === preset
                ? 'bg-zinc-100 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 border border-zinc-800/80'
            }`}
          >
            {preset >= 60
              ? `${Math.floor(preset / 60)}m${preset % 60 ? ` ${preset % 60}s` : ''}`
              : `${preset}s`}
          </button>
        ))}
      </div>
    </div>
  );
};

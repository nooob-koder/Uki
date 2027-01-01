import { useEffect, useState } from 'react';
import { Check, Pause, Play, Plus, RotateCcw, Timer } from 'lucide-react';

interface SwitchPair {
  id: string;
  label: string;
  detail: string;
}

const SWITCH_PAIRS: SwitchPair[] = [
  { id: 'c-am', label: 'C → Am', detail: 'Ring finger to middle finger' },
  { id: 'am-f', label: 'Am → F', detail: 'Keep middle finger anchored' },
  { id: 'f-g', label: 'F → G', detail: 'Lift cleanly into triangle G' },
  { id: 'c-g', label: 'C → G', detail: 'Classic first-song change' },
  {
    id: 'campfire',
    label: 'Campfire Loop',
    detail: 'C → G → Am → F (count 1 per full change)',
  },
];

const DRILL_SECONDS = 60;

interface SwitchCounterDrillProps {
  onLogDrill: (minutes: number, note: string) => void;
}

export function SwitchCounterDrill({ onLogDrill }: SwitchCounterDrillProps) {
  const [selectedPairId, setSelectedPairId] = useState<string>(
    SWITCH_PAIRS[0].id
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(DRILL_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [switches, setSwitches] = useState<number>(0);
  const [logged, setLogged] = useState<boolean>(false);

  const selectedPair =
    SWITCH_PAIRS.find((p) => p.id === selectedPairId) ?? SWITCH_PAIRS[0];

  useEffect(() => {
    if (!isRunning) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning]);

  const elapsedSeconds = DRILL_SECONDS - secondsLeft;
  const isFinished = secondsLeft === 0;
  const formattedTime = `0:${String(secondsLeft).padStart(2, '0')}`;

  const handleSelectPair = (pairId: string) => {
    setSelectedPairId(pairId);
    setIsRunning(false);
    setSecondsLeft(DRILL_SECONDS);
    setSwitches(0);
    setLogged(false);
  };

  const handleToggleRun = () => {
    if (isFinished) {
      setSecondsLeft(DRILL_SECONDS);
      setSwitches(0);
      setLogged(false);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(DRILL_SECONDS);
    setSwitches(0);
    setLogged(false);
  };

  const handleTapSwitch = () => {
    if (isFinished) return;
    if (!isRunning) {
      setIsRunning(true);
    }
    setSwitches((prev) => prev + 1);
    setLogged(false);
  };

  const handleLog = () => {
    const minutes = Math.max(1, Math.round(elapsedSeconds / 60));
    const note = `60s switch drill · ${selectedPair.label} (${switches} switches)`;
    onLogDrill(minutes, note);
    setLogged(true);
  };

  return (
    <section
      aria-label="60-second chord switch counter drill"
      className="rounded-3xl border border-hairline bg-charcoal p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-spruce">
            Optional Drill
          </span>
          <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ivory">
            60-Second Switch Counter
          </h3>
        </div>

        <div className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-obsidian px-3.5 font-mono text-sm font-medium tabular-nums text-amberGlow">
          <Timer className="h-3.5 w-3.5 text-spruce" />
          <span>{formattedTime}</span>
        </div>
      </div>

      {/* Pair selector */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {SWITCH_PAIRS.map((pair) => {
          const active = pair.id === selectedPairId;
          return (
            <button
              key={pair.id}
              type="button"
              onClick={() => handleSelectPair(pair.id)}
              className={`inline-flex h-7 items-center whitespace-nowrap rounded-full border px-3 font-mono text-xs font-medium transition-colors ${
                active
                  ? 'border-spruce/60 bg-spruce/15 text-amberGlow'
                  : 'border-hairline bg-obsidian text-stoneMuted hover:border-stoneDim hover:text-ivory'
              }`}
            >
              {pair.label}
            </button>
          );
        })}
      </div>

      {/* Large tactile tap target */}
      <button
        type="button"
        data-no-swipe
        onClick={handleTapSwitch}
        disabled={isFinished}
        aria-label={`Count clean ${selectedPair.label} switch`}
        className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border border-hairline bg-obsidian/80 px-5 py-7 text-center transition-colors hover:border-spruce/60 active:scale-[0.99] disabled:opacity-70"
      >
        <span className="font-display text-6xl font-semibold leading-none tabular-nums text-ivory">
          {switches}
        </span>
        <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-amberGlow">
          {isFinished
            ? 'Time up — log or reset'
            : isRunning
              ? 'Tap on each clean switch'
              : 'Tap to start & count'}
        </span>
        <span className="mt-1 text-xs text-stoneDim">
          {selectedPair.label} · {selectedPair.detail}
        </span>
      </button>

      {/* Controls row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-hairline pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleRun}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors active:scale-[0.98] ${
              isRunning
                ? 'border border-hairline bg-obsidian text-ivory hover:border-stoneDim'
                : 'bg-spruce text-obsidian hover:bg-amberGlow'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" strokeWidth={2.2} />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                {isFinished ? 'Restart' : elapsedSeconds > 0 ? 'Resume' : 'Start 60s'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-obsidian px-3.5 text-xs font-medium text-stoneMuted transition-colors hover:border-stoneDim hover:text-ivory active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={handleLog}
          disabled={logged || (switches === 0 && elapsedSeconds === 0)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors disabled:opacity-50 active:scale-[0.98] ${
            logged
              ? 'border-amberGlow/50 bg-amberGlow/15 text-amberGlow'
              : 'border-spruce/50 bg-spruce/10 text-amberGlow hover:border-amberGlow/70 hover:bg-spruce/20'
          }`}
        >
          {logged ? (
            <>
              <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
              Logged
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
              Log to streak
            </>
          )}
        </button>
      </div>
    </section>
  );
}

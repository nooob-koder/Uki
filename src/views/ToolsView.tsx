import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Hand,
  Minus,
  Pause,
  Play,
  Plus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getSharedAudioContext,
  playMetronomeClick,
  playStrumCue,
} from '../audio/ukuleleSynth';
import { recordPracticeMinutes } from '../data/syncStore';

type TimeSignature = '4/4' | '3/4';
type StrumStep = 'D' | 'U' | 'M' | '-';

interface StrumPattern {
  id: string;
  name: string;
  description: string;
  timeSignature: TimeSignature;
  /** 8th-note grid: 8 slots for 4/4, 6 slots for 3/4 */
  steps: StrumStep[];
  labels: string[];
}

const STRUM_PATTERNS: StrumPattern[] = [
  {
    id: 'island',
    name: 'Island Strum',
    description: 'The relaxed classic heard in almost every beginner ukulele song.',
    timeSignature: '4/4',
    steps: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'],
    labels: ['1', '&', '2', '&', '3', '&', '4', '&'],
  },
  {
    id: 'folk-pop',
    name: 'Folk Groove',
    description: 'Steady alternating drive with a light upbeat lift on 2 and 4.',
    timeSignature: '4/4',
    steps: ['D', '-', 'D', '-', 'U', 'D', '-', 'U'],
    labels: ['1', '&', '2', '&', '3', '&', '4', '&'],
  },
  {
    id: 'syncopated',
    name: 'Backbeat Pulse',
    description: 'Adds a crisp muted chuck on beats 2 and 4 for pocket feel.',
    timeSignature: '4/4',
    steps: ['D', '-', 'M', 'U', '-', 'U', 'M', 'U'],
    labels: ['1', '&', '2', '&', '3', '&', '4', '&'],
  },
  {
    id: 'waltz',
    name: 'Campfire Waltz',
    description: 'Warm swaying triple meter for Lag Ja Gale and classic ballads.',
    timeSignature: '3/4',
    steps: ['D', '-', 'D', 'U', 'D', 'U'],
    labels: ['1', '&', '2', '&', '3', '&'],
  },
];

export function ToolsView() {
  const [bpm, setBpm] = useState<number>(88);
  const [timeSignature, setTimeSignature] = useState<TimeSignature>('4/4');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [selectedPatternId, setSelectedPatternId] = useState<string>('island');
  const [strumAudioOn, setStrumAudioOn] = useState<boolean>(true);
  const [tapHint, setTapHint] = useState<string>('Tap Tempo');

  const selectedPattern =
    STRUM_PATTERNS.find((p) => p.id === selectedPatternId) ?? STRUM_PATTERNS[0];

  const schedulerTimerRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef<number>(0);
  const stepIndexRef = useRef<number>(0);
  const tapTimesRef = useRef<number[]>([]);
  const sessionStartRef = useRef<number | null>(null);
  const bpmRef = useRef(bpm);
  const timeSigRef = useRef(timeSignature);
  const patternRef = useRef(selectedPattern);
  const strumAudioRef = useRef(strumAudioOn);

  bpmRef.current = bpm;
  timeSigRef.current = timeSignature;
  patternRef.current = selectedPattern;
  strumAudioRef.current = strumAudioOn;

  const stopScheduler = useCallback(() => {
    if (schedulerTimerRef.current !== null) {
      window.clearInterval(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    if (sessionStartRef.current !== null) {
      const elapsedSec = (Date.now() - sessionStartRef.current) / 1000;
      sessionStartRef.current = null;
      if (elapsedSec >= 30) {
        recordPracticeMinutes(Math.max(1, Math.round(elapsedSec / 60)), 'metronome');
      }
    }
    setIsPlaying(false);
    setCurrentStep(-1);
  }, []);

  useEffect(() => {
    return () => {
      if (schedulerTimerRef.current !== null) {
        window.clearInterval(schedulerTimerRef.current);
      }
    };
  }, []);

  const startScheduler = () => {
    const ctx = getSharedAudioContext();
    nextNoteTimeRef.current = ctx.currentTime + 0.05;
    stepIndexRef.current = 0;
    sessionStartRef.current = Date.now();
    setIsPlaying(true);

    const scheduleAheadTime = 0.1;

    schedulerTimerRef.current = window.setInterval(() => {
      const activeCtx = getSharedAudioContext();
      while (nextNoteTimeRef.current < activeCtx.currentTime + scheduleAheadTime) {
        const stepsCount = timeSigRef.current === '4/4' ? 8 : 6;
        const step = stepIndexRef.current % stepsCount;
        const time = nextNoteTimeRef.current;

        // Play woodblock click on quarter-note beats (even 8th-note indices)
        if (step % 2 === 0) {
          playMetronomeClick(time, step === 0);
        }

        // Play optional strum brush cue if pattern matches current time signature
        const activePattern = patternRef.current;
        if (
          strumAudioRef.current &&
          activePattern.timeSignature === timeSigRef.current
        ) {
          const action = activePattern.steps[step];
          if (action === 'D') playStrumCue(time, 'down');
          else if (action === 'U') playStrumCue(time, 'up');
          else if (action === 'M') playStrumCue(time, 'mute');
        }

        const uiDelayMs = Math.max(0, (time - activeCtx.currentTime) * 1000);
        window.setTimeout(() => {
          setCurrentStep(step);
        }, uiDelayMs);

        // Advance one eighth note
        const secondsPerEighth = 60 / bpmRef.current / 2;
        nextNoteTimeRef.current += secondsPerEighth;
        stepIndexRef.current = (step + 1) % stepsCount;
      }
    }, 25);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopScheduler();
    } else {
      startScheduler();
    }
  };

  const nudgeBpm = (delta: number) => {
    setBpm((prev) => Math.max(60, Math.min(180, prev + delta)));
  };

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2200);
    recent.push(now);
    if (recent.length > 5) recent.shift();
    tapTimesRef.current = recent;

    if (recent.length >= 2) {
      let sum = 0;
      for (let i = 1; i < recent.length; i++) {
        sum += recent[i] - recent[i - 1];
      }
      const avgMs = sum / (recent.length - 1);
      const nextBpm = Math.max(60, Math.min(180, Math.round(60000 / avgMs)));
      setBpm(nextBpm);
      setTapHint(`${nextBpm} BPM`);
    } else {
      setTapHint('Tap again');
    }
  };

  const selectPattern = (pattern: StrumPattern) => {
    setSelectedPatternId(pattern.id);
    if (pattern.timeSignature !== timeSignature) {
      setTimeSignature(pattern.timeSignature);
      stepIndexRef.current = 0;
    }
  };

  const handleTimeSignatureChange = (sig: TimeSignature) => {
    setTimeSignature(sig);
    stepIndexRef.current = 0;
    if (selectedPattern.timeSignature !== sig) {
      const matching = STRUM_PATTERNS.find((p) => p.timeSignature === sig);
      if (matching) setSelectedPatternId(matching.id);
    }
  };

  const beatsCount = timeSignature === '4/4' ? 4 : 3;
  const activeBeat = currentStep >= 0 ? Math.floor(currentStep / 2) : -1;

  return (
    <div className="space-y-6">
      {/* Metronome Deck */}
      <section className="rounded-3xl border border-hairline bg-charcoal p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-spruce">
              Web Audio Scheduler
            </span>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ivory">
              Metronome
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-hairline bg-obsidian p-1">
            {(['4/4', '3/4'] as TimeSignature[]).map((sig) => (
              <button
                key={sig}
                type="button"
                onClick={() => handleTimeSignatureChange(sig)}
                className={`rounded-full px-3.5 py-1 font-mono text-xs font-medium transition-colors ${
                  timeSignature === sig
                    ? 'bg-hairline text-amberGlow'
                    : 'text-stoneDim hover:text-stoneMuted'
                }`}
              >
                {sig}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Beat Pulse Dots */}
        <div className="mt-6 flex items-center justify-center gap-3.5">
          {Array.from({ length: beatsCount }).map((_, beatIdx) => {
            const isActive = activeBeat === beatIdx;
            const isDownbeat = beatIdx === 0;
            return (
              <div
                key={beatIdx}
                className={`flex h-11 w-11 items-center justify-center rounded-full border font-mono text-xs transition-all duration-100 ${
                  isActive
                    ? isDownbeat
                      ? 'scale-110 border-amberGlow bg-amberGlow text-obsidian shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                      : 'scale-105 border-spruce bg-spruce/25 text-amberGlow'
                    : 'border-hairline bg-obsidian text-stoneDim'
                }`}
              >
                {beatIdx + 1}
              </div>
            );
          })}
        </div>

        {/* BPM Display + Nudge + Slider */}
        <div className="mt-6 flex flex-col items-center">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => nudgeBpm(-2)}
              aria-label="Decrease tempo by 2 BPM"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-obsidian text-stoneMuted transition-colors hover:border-stoneDim hover:text-ivory active:scale-95"
            >
              <Minus className="h-4 w-4" />
            </button>

            <div className="min-w-[120px] text-center">
              <div className="font-display text-6xl font-semibold leading-none tracking-tight tabular-nums text-ivory">
                {bpm}
              </div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-stoneDim">
                BPM
              </div>
            </div>

            <button
              type="button"
              onClick={() => nudgeBpm(2)}
              aria-label="Increase tempo by 2 BPM"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-obsidian text-stoneMuted transition-colors hover:border-stoneDim hover:text-ivory active:scale-95"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <input
            type="range"
            min={60}
            max={180}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Tempo in BPM"
            className="mt-6 h-1.5 w-full max-w-md cursor-pointer appearance-none rounded-full bg-hairline accent-spruce"
          />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-2 rounded-full bg-spruce px-6 py-2.5 text-sm font-medium text-obsidian transition-colors hover:bg-amberGlow active:scale-[0.98]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" strokeWidth={2.2} />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" strokeWidth={2.2} />
                  Start
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleTapTempo}
              className="rounded-full border border-hairline bg-obsidian px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:border-stoneDim active:scale-[0.98]"
            >
              {tapHint}
            </button>

            <button
              type="button"
              onClick={() => setStrumAudioOn((prev) => !prev)}
              aria-pressed={strumAudioOn}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium transition-colors ${
                strumAudioOn
                  ? 'border-spruce/40 bg-spruce/10 text-amberGlow'
                  : 'border-hairline bg-obsidian text-stoneMuted hover:text-ivory'
              }`}
            >
              {strumAudioOn ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              Strum Cues
            </button>
          </div>
        </div>
      </section>

      {/* Strumming Pattern Cards */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h3 className="font-display text-2xl font-semibold tracking-tight text-ivory">
            Strumming Trainer
          </h3>
          <span className="font-mono text-[11px] text-stoneDim">
            D = Down · U = Up · M = Mute
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {STRUM_PATTERNS.map((pattern) => {
            const isSelected = pattern.id === selectedPattern.id;
            return (
              <button
                key={pattern.id}
                type="button"
                onClick={() => selectPattern(pattern)}
                className={`flex flex-col rounded-2xl border p-4 text-left transition-all sm:p-5 ${
                  isSelected
                    ? 'border-spruce/70 bg-espresso'
                    : 'border-hairline bg-charcoal hover:border-stoneDim/80'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-display text-lg font-semibold text-ivory">
                    {pattern.name}
                  </span>
                  <span className="rounded-full border border-hairline bg-obsidian px-2.5 py-0.5 font-mono text-[10px] text-stoneMuted">
                    {pattern.timeSignature}
                  </span>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-stoneMuted">
                  {pattern.description}
                </p>

                {/* Live Beat Highlight Strip */}
                <div
                  className={`mt-4 grid w-full gap-1.5 ${
                    pattern.steps.length === 8 ? 'grid-cols-8' : 'grid-cols-6'
                  }`}
                >
                  {pattern.steps.map((step, idx) => {
                    const isActiveStep =
                      isPlaying && isSelected && currentStep === idx;
                    const isRest = step === '-';
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col items-center rounded-xl border py-2 transition-all duration-100 ${
                          isActiveStep
                            ? isRest
                              ? 'border-stoneDim bg-hairline text-ivory'
                              : 'border-amberGlow bg-amberGlow text-obsidian'
                            : isRest
                              ? 'border-hairline/60 bg-obsidian/40 text-stoneDim/50'
                              : 'border-hairline bg-obsidian text-ivory'
                        }`}
                      >
                        <div className="flex h-4 items-center justify-center">
                          {step === 'D' && (
                            <ArrowDown className="h-3.5 w-3.5" strokeWidth={2.2} />
                          )}
                          {step === 'U' && (
                            <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.2} />
                          )}
                          {step === 'M' && (
                            <Hand className="h-3 w-3" strokeWidth={2.2} />
                          )}
                          {step === '-' && (
                            <span className="h-1 w-1 rounded-full bg-current opacity-50" />
                          )}
                        </div>
                        <span className="mt-1 font-mono text-[10px]">
                          {pattern.labels[idx]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

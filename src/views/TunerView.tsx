import { useCallback, useEffect, useRef, useState } from 'react';
import { Lock, Mic, MicOff, Unlock, Volume2 } from 'lucide-react';
import { OPEN_FREQUENCIES, STRING_NAMES } from '../data/chords';
import { playString } from '../audio/ukuleleSynth';
import { detectPitch, PitchReading } from '../audio/pitchDetector';
import { recordPracticeMinutes } from '../data/syncStore';

type MicStatus =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'denied'
  | 'unsupported'
  | 'error';

export function TunerView() {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const [lockedString, setLockedString] = useState<number>(0);
  const [reading, setReading] = useState<PitchReading | null>(null);
  const [activeTone, setActiveTone] = useState<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const sessionStartRef = useRef<number | null>(null);
  const modeRef = useRef(mode);
  const lockedStringRef = useRef(lockedString);
  const toneTimerRef = useRef<number | null>(null);

  modeRef.current = mode;
  lockedStringRef.current = lockedString;

  const stopListening = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    if (sessionStartRef.current !== null) {
      const elapsedSec = (Date.now() - sessionStartRef.current) / 1000;
      sessionStartRef.current = null;
      if (elapsedSec >= 30) {
        recordPracticeMinutes(Math.max(1, Math.round(elapsedSec / 60)), 'tuner');
      }
    }
    analyserRef.current = null;
    bufferRef.current = null;
    setReading(null);
    setStatus((prev) =>
      prev === 'listening' || prev === 'requesting' ? 'idle' : prev
    );
  }, []);

  useEffect(() => {
    return () => {
      if (toneTimerRef.current) window.clearTimeout(toneTimerRef.current);
      stopListening();
    };
  }, [stopListening]);

  const startListening = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setStatus('unsupported');
      setErrorMessage(
        'Live microphone access is unavailable in this browser. Use the G-C-E-A reference tones below to tune by ear.'
      );
      return;
    }

    setStatus('requesting');
    setErrorMessage('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioContextClass();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      bufferRef.current = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      sessionStartRef.current = Date.now();
      setStatus('listening');

      const tick = () => {
        const activeAnalyser = analyserRef.current;
        const activeBuffer = bufferRef.current;
        const activeCtx = audioCtxRef.current;
        if (!activeAnalyser || !activeBuffer || !activeCtx) return;

        activeAnalyser.getFloatTimeDomainData(activeBuffer);
        const lockIdx =
          modeRef.current === 'manual' ? lockedStringRef.current : null;
        const next = detectPitch(activeBuffer, activeCtx.sampleRate, lockIdx);
        if (next) {
          setReading(next);
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stopListening();
      if (
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
      ) {
        setStatus('denied');
        setErrorMessage(
          'Microphone permission was denied. Allow mic access in your browser settings, or tune by ear using the reference tones below.'
        );
      } else {
        setStatus('error');
        setErrorMessage(
          'Could not start the microphone right now. Check that no other app is locking it, or use the reference tones below.'
        );
      }
    }
  };

  const triggerReferenceTone = (index: number) => {
    playString(index, 0, 0, 0.85);
    setActiveTone(index);
    if (mode === 'manual') {
      setLockedString(index);
    }
    if (toneTimerRef.current) window.clearTimeout(toneTimerRef.current);
    toneTimerRef.current = window.setTimeout(() => setActiveTone(null), 500);
  };

  const cents = reading?.cents ?? 0;
  const isInTune = reading !== null && Math.abs(cents) <= 4;
  const isFlat = reading !== null && cents < -4;
  const markerPercent = 50 + (cents / 50) * 46;

  const activeStringIndex =
    mode === 'manual'
      ? lockedString
      : reading?.targetStringIndex ?? null;

  return (
    <div className="space-y-6">
      {/* Main Live Tuner Surface */}
      <section className="relative overflow-hidden rounded-3xl border border-hairline bg-charcoal p-5 sm:p-7">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-20 left-1/2 h-56 w-72 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-300 ${
            isInTune ? 'bg-amberGlow/20' : 'bg-spruce/10'
          }`}
        />

        <div className="relative space-y-6">
          {/* Header & Auto/Manual Lock */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full transition-colors ${
                  status === 'listening'
                    ? isInTune
                      ? 'bg-amberGlow'
                      : 'bg-spruce animate-pulse'
                    : 'bg-stoneDim/50'
                }`}
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-stoneMuted">
                {status === 'listening'
                  ? 'Listening · Live Mic'
                  : status === 'requesting'
                    ? 'Requesting Mic…'
                    : status === 'denied'
                      ? 'Mic Permission Denied'
                      : status === 'unsupported'
                        ? 'Mic Unsupported'
                        : 'Ready to Tune'}
              </span>
            </div>

            <div className="inline-flex h-9 items-center rounded-full border border-hairline bg-obsidian p-1">
              <button
                type="button"
                onClick={() => setMode('auto')}
                className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                  mode === 'auto'
                    ? 'bg-hairline text-ivory'
                    : 'text-stoneDim hover:text-stoneMuted'
                }`}
              >
                <Unlock className="h-3 w-3" />
                Auto
              </button>
              <button
                type="button"
                onClick={() => setMode('manual')}
                className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                  mode === 'manual'
                    ? 'bg-hairline text-amberGlow'
                    : 'text-stoneDim hover:text-stoneMuted'
                }`}
              >
                <Lock className="h-3 w-3" />
                Lock {STRING_NAMES[lockedString]}
              </button>
            </div>
          </div>

          {/* Note & Frequency Readout */}
          <div className="flex flex-col items-center py-2 text-center">
            <div className="flex items-baseline gap-1">
              <span
                className={`font-display text-7xl font-semibold tracking-tight transition-colors sm:text-8xl ${
                  reading
                    ? isInTune
                      ? 'text-amberGlow'
                      : 'text-ivory'
                    : 'text-stoneDim/40'
                }`}
              >
                {reading ? reading.noteName : '—'}
              </span>
              {reading && (
                <span className="font-mono text-lg text-stoneDim">
                  {reading.octave}
                </span>
              )}
            </div>

            <div className="mt-2 flex items-center gap-3 font-mono text-xs tabular-nums text-stoneMuted">
              <span>
                {reading ? `${reading.frequency.toFixed(1)} Hz` : '0.0 Hz'}
              </span>
              <span className="text-hairline">|</span>
              <span>
                Target:{' '}
                {activeStringIndex !== null
                  ? `${STRING_NAMES[activeStringIndex]} (${OPEN_FREQUENCIES[activeStringIndex].toFixed(1)} Hz)`
                  : 'G-C-E-A'}
              </span>
            </div>

            {/* Cents Meter (-50 to +50) */}
            <div className="mt-6 w-full max-w-md">
              <div className="relative h-12 rounded-2xl border border-hairline bg-obsidian px-3">
                {/* Tick marks */}
                <div className="flex h-full items-center justify-between">
                  {[-50, -35, -20, -10, 0, 10, 20, 35, 50].map((tick) => (
                    <span
                      key={tick}
                      className={`w-px rounded-full ${
                        tick === 0
                          ? 'h-7 bg-amberGlow/70'
                          : tick % 20 === 0
                            ? 'h-4 bg-stoneDim/70'
                            : 'h-2.5 bg-hairline'
                      }`}
                    />
                  ))}
                </div>

                {/* Center in-tune halo */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-1.5 left-1/2 w-10 -translate-x-1/2 rounded-lg border transition-colors ${
                    isInTune
                      ? 'border-amberGlow/60 bg-amberGlow/15'
                      : 'border-hairline/70 bg-transparent'
                  }`}
                />

                {/* Needle indicator */}
                <div
                  className={`pointer-events-none absolute top-1.5 bottom-1.5 w-1 -translate-x-1/2 rounded-full transition-all duration-100 ${
                    !reading
                      ? 'bg-stoneDim/30'
                      : isInTune
                        ? 'bg-amberGlow shadow-[0_0_12px_rgba(245,158,11,0.8)]'
                        : 'bg-ivory'
                  }`}
                  style={{ left: `${markerPercent}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-stoneDim">
                <span>−50¢ Flat</span>
                <span
                  className={`font-medium ${
                    isInTune
                      ? 'text-amberGlow'
                      : reading
                        ? 'text-ivory'
                        : 'text-stoneDim'
                  }`}
                >
                  {!reading
                    ? status === 'listening'
                      ? 'Pluck a string…'
                      : '0¢'
                    : isInTune
                      ? 'In tune'
                      : isFlat
                        ? `${cents}¢ · Tune up`
                        : `+${cents}¢ · Tune down`}
                </span>
                <span>Sharp +50¢</span>
              </div>
            </div>

            {/* Mic Error / Fallback Banner */}
            {errorMessage && (
              <div className="mt-5 w-full max-w-md rounded-2xl border border-spruce/35 bg-spruce/10 px-4 py-3 text-left text-xs leading-relaxed text-ivory/90">
                {errorMessage}
              </div>
            )}

            {/* Primary Start/Stop Mic Action */}
            <div className="mt-6">
              {status === 'listening' ? (
                <button
                  type="button"
                  onClick={stopListening}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-hairline bg-obsidian px-6 text-sm font-medium text-ivory transition-colors hover:border-stoneDim active:scale-[0.98]"
                >
                  <MicOff className="h-4 w-4 text-spruce" />
                  Stop Tuner
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startListening}
                  disabled={status === 'requesting'}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-spruce px-6 text-sm font-medium text-obsidian transition-colors hover:bg-amberGlow disabled:opacity-60 active:scale-[0.98]"
                >
                  <Mic className="h-4 w-4" strokeWidth={2.2} />
                  {status === 'requesting'
                    ? 'Starting Mic…'
                    : 'Enable Live Tuner'}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Reference Tone Strip (preserved from Step 1 + string lock support) */}
      <section className="rounded-3xl border border-hairline bg-charcoal p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-ivory">
              G-C-E-A Reference Tones
            </h2>
            <p className="mt-0.5 text-xs text-stoneMuted">
              Tap any string to hear its nylon pitch
              {mode === 'manual' ? ' and lock the tuner target.' : '.'}
            </p>
          </div>
          <Volume2 className="h-4 w-4 text-stoneDim" />
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {STRING_NAMES.map((name, idx) => {
            const isLockedTarget = mode === 'manual' && lockedString === idx;
            const isDetectedTarget =
              mode === 'auto' && reading?.targetStringIndex === idx;
            const isRinging = activeTone === idx;

            return (
              <button
                key={name}
                type="button"
                onClick={() => triggerReferenceTone(idx)}
                className={`group flex flex-col items-center rounded-2xl border px-3 py-4 transition-all active:scale-[0.98] ${
                  isLockedTarget || isRinging
                    ? 'border-amberGlow/80 bg-spruce/15'
                    : isDetectedTarget
                      ? 'border-spruce/60 bg-espresso'
                      : 'border-hairline bg-obsidian hover:border-stoneDim'
                }`}
              >
                <span
                  className={`font-display text-2xl font-semibold transition-colors ${
                    isLockedTarget || isRinging
                      ? 'text-amberGlow'
                      : 'text-ivory group-hover:text-amberGlow'
                  }`}
                >
                  {name}
                </span>
                <span className="mt-1 font-mono text-[11px] text-stoneDim">
                  {Math.round(OPEN_FREQUENCIES[idx])} Hz
                </span>
                <span className="mt-1 text-[10px] text-stoneDim/80">
                  {isLockedTarget ? 'Locked' : `String ${4 - idx}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

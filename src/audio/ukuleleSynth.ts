import { OPEN_FREQUENCIES } from '../data/chords';

let audioCtx: AudioContext | null = null;
let masterBus: DynamicsCompressorNode | null = null;
const bufferCache = new Map<string, AudioBuffer>();

function getAudioContext(): { ctx: AudioContext; destination: AudioNode } {
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    audioCtx = new AudioContextClass();

    const bodyWarmth = audioCtx.createBiquadFilter();
    bodyWarmth.type = 'peaking';
    bodyWarmth.frequency.value = 285;
    bodyWarmth.Q.value = 0.9;
    bodyWarmth.gain.value = 3.2;

    const airSoftener = audioCtx.createBiquadFilter();
    airSoftener.type = 'lowpass';
    airSoftener.frequency.value = 3600;
    airSoftener.Q.value = 0.7;

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.16;

    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.78;

    compressor.connect(bodyWarmth);
    bodyWarmth.connect(airSoftener);
    airSoftener.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    masterBus = compressor;
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }

  return { ctx: audioCtx, destination: masterBus ?? audioCtx.destination };
}

/**
 * Generates a warm nylon ukulele string pluck using Karplus-Strong synthesis.
 */
function createPluckedStringBuffer(
  ctx: AudioContext,
  frequency: number,
  durationSec = 2.4
): AudioBuffer {
  const key = `${ctx.sampleRate}:${frequency.toFixed(2)}:${durationSec}`;
  const cached = bufferCache.get(key);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
  const output = buffer.getChannelData(0);

  const period = sampleRate / frequency;
  const delayLen = Math.max(2, Math.round(period));
  const ring = new Float32Array(delayLen);

  // Warm rounded initial pluck burst (softened noise for nylon feel)
  let prevNoise = 0;
  for (let i = 0; i < delayLen; i++) {
    const white = Math.random() * 2 - 1;
    const smooth = white * 0.55 + prevNoise * 0.45;
    prevNoise = smooth;
    // Slight windowing mimics flesh-of-thumb / soft finger pluck
    const window = Math.sin((Math.PI * i) / delayLen);
    ring[i] = smooth * (0.45 + 0.55 * window);
  }

  // Slightly longer sustain on higher nylon strings feels natural
  const damping = Math.min(0.9965, 0.9922 + (frequency - 250) * 0.000006);
  let idx = 0;
  let lastSample = 0;

  for (let i = 0; i < totalSamples; i++) {
    const current = ring[idx];
    const next = ring[(idx + 1) % delayLen];
    // Averaging filter for organic decay
    const filtered = ((current + next) * 0.5 * 0.82 + lastSample * 0.18) * damping;
    ring[idx] = filtered;
    lastSample = filtered;

    // Gentle fade-out tail to eliminate clicks
    const tailFade =
      i > totalSamples - 1200 ? (totalSamples - i) / 1200 : 1;
    output[i] = current * tailFade;

    idx = (idx + 1) % delayLen;
  }

  bufferCache.set(key, buffer);
  return buffer;
}

export function getFrequencyForFret(stringIndex: number, fret: number): number {
  const openFreq = OPEN_FREQUENCIES[stringIndex] ?? 440;
  return openFreq * Math.pow(2, fret / 12);
}

/**
 * Plays a single ukulele string note at the given string index (0=G, 1=C, 2=E, 3=A) and fret.
 */
export function playString(
  stringIndex: number,
  fret: number,
  delaySec = 0,
  volume = 0.72
): void {
  const { ctx, destination } = getAudioContext();
  const freq = getFrequencyForFret(stringIndex, fret);
  const buffer = createPluckedStringBuffer(ctx, freq);

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const gain = ctx.createGain();
  const startTime = ctx.currentTime + delaySec;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 2.35);

  // Subtle stereo spread across the 4 strings (subtle & natural)
  const panner =
    typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
  if (panner) {
    const panPositions = [-0.24, -0.08, 0.08, 0.24];
    panner.pan.value = panPositions[stringIndex] ?? 0;
  }

  source.connect(gain);
  if (panner) {
    gain.connect(panner);
    panner.connect(destination);
  } else {
    gain.connect(destination);
  }

  source.start(startTime);
  source.stop(startTime + 2.4);
}

export type StrumDirection = 'down' | 'up';

export function getSharedAudioContext(): AudioContext {
  return getAudioContext().ctx;
}

/**
 * Plays a warm woodblock-style metronome click scheduled at an exact Web Audio time.
 */
export function playMetronomeClick(time: number, accent: boolean): void {
  const { ctx } = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(accent ? 1480 : 980, time);
  filter.Q.setValueAtTime(2.6, time);

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accent ? 1320 : 880, time);
  osc.frequency.exponentialRampToValueAtTime(accent ? 520 : 390, time + 0.032);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(accent ? 0.34 : 0.2, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.048);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(time);
  osc.stop(time + 0.055);
}

/**
 * Plays a gentle acoustic brush/percussive cue for strumming patterns.
 */
export function playStrumCue(
  time: number,
  type: 'down' | 'up' | 'mute'
): void {
  const { ctx } = getAudioContext();
  const duration = type === 'mute' ? 0.045 : 0.075;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);

  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  if (type === 'down') {
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, time);
    filter.frequency.exponentialRampToValueAtTime(720, time + duration);
    filter.Q.setValueAtTime(1.4, time);
  } else if (type === 'up') {
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, time);
    filter.frequency.exponentialRampToValueAtTime(2400, time + duration);
    filter.Q.setValueAtTime(1.8, time);
  } else {
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    filter.Q.setValueAtTime(1.0, time);
  }

  const gain = ctx.createGain();
  const peak = type === 'down' ? 0.19 : type === 'up' ? 0.13 : 0.22;
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(peak, time + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start(time);
  source.stop(time + duration + 0.01);
}

/**
 * Strums all 4 strings of a G-C-E-A chord naturally.
 */
export function strumChord(
  frets: [number, number, number, number],
  direction: StrumDirection = 'down'
): void {
  const order = direction === 'down' ? [0, 1, 2, 3] : [3, 2, 1, 0];
  const baseSpacing = direction === 'down' ? 0.032 : 0.026;
  const gains =
    direction === 'down'
      ? [0.68, 0.74, 0.7, 0.64]
      : [0.6, 0.66, 0.7, 0.62];

  order.forEach((stringIdx, step) => {
    const jitter = (Math.random() - 0.5) * 0.006;
    const delay = Math.max(0, step * baseSpacing + jitter);
    playString(stringIdx, frets[stringIdx], delay, gains[step]);
  });
}

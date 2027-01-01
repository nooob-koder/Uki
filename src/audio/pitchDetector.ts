import { OPEN_FREQUENCIES, STRING_NAMES } from '../data/chords';

export interface PitchReading {
  frequency: number;
  noteName: string;
  octave: number;
  cents: number;
  targetStringIndex: number;
  targetStringName: (typeof STRING_NAMES)[number];
  targetFrequency: number;
  clarity: number;
}

const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

/**
 * Detects fundamental pitch from a time-domain buffer using a YIN-style
 * cumulative mean normalized difference function tuned for ukulele frequencies.
 */
export function detectPitch(
  buffer: Float32Array,
  sampleRate: number,
  lockedStringIndex: number | null = null
): PitchReading | null {
  const size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / size);
  if (rms < 0.012) {
    return null;
  }

  const minFreq = 180;
  const maxFreq = 900;
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(Math.floor(size / 2) - 1, Math.ceil(sampleRate / minFreq));

  if (maxTau <= minTau) return null;

  const yin = new Float32Array(maxTau + 1);
  yin[0] = 1;

  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    let diffSum = 0;
    const windowSize = size - maxTau;
    for (let i = 0; i < windowSize; i++) {
      const delta = buffer[i] - buffer[i + tau];
      diffSum += delta * delta;
    }
    yin[tau] = diffSum;
    runningSum += diffSum;
    yin[tau] = runningSum > 0 ? (yin[tau] * tau) / runningSum : 1;
  }

  const threshold = 0.16;
  let tauEstimate = -1;

  for (let tau = minTau; tau <= maxTau; tau++) {
    if (yin[tau] < threshold) {
      while (tau + 1 <= maxTau && yin[tau + 1] < yin[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  // Fallback to global minimum inside the valid range if clarity is still decent
  if (tauEstimate === -1) {
    let bestTau = minTau;
    let bestVal = yin[minTau];
    for (let tau = minTau + 1; tau <= maxTau; tau++) {
      if (yin[tau] < bestVal) {
        bestVal = yin[tau];
        bestTau = tau;
      }
    }
    if (bestVal > 0.32) return null;
    tauEstimate = bestTau;
  }

  // Parabolic interpolation for sub-sample accuracy
  let betterTau = tauEstimate;
  if (tauEstimate > 1 && tauEstimate < maxTau) {
    const s0 = yin[tauEstimate - 1];
    const s1 = yin[tauEstimate];
    const s2 = yin[tauEstimate + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-6) {
      betterTau = tauEstimate + (s2 - s0) / denom;
    }
  }

  const frequency = sampleRate / betterTau;
  if (!Number.isFinite(frequency) || frequency < minFreq || frequency > maxFreq) {
    return null;
  }

  // Find closest chromatic note for readout
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const midiRounded = Math.round(midiFloat);
  const noteName = NOTE_NAMES[((midiRounded % 12) + 12) % 12];
  const octave = Math.floor(midiRounded / 12) - 1;

  // Pick target ukulele string (locked or nearest G-C-E-A)
  let targetStringIndex = 0;
  if (lockedStringIndex !== null && lockedStringIndex >= 0 && lockedStringIndex < 4) {
    targetStringIndex = lockedStringIndex;
  } else {
    let minAbsCents = Infinity;
    OPEN_FREQUENCIES.forEach((openFreq, idx) => {
      const diffCents = Math.abs(1200 * Math.log2(frequency / openFreq));
      if (diffCents < minAbsCents) {
        minAbsCents = diffCents;
        targetStringIndex = idx;
      }
    });
  }

  const targetFrequency = OPEN_FREQUENCIES[targetStringIndex];
  const rawCents = 1200 * Math.log2(frequency / targetFrequency);
  const cents = Math.max(-50, Math.min(50, Math.round(rawCents)));

  return {
    frequency,
    noteName,
    octave,
    cents,
    targetStringIndex,
    targetStringName: STRING_NAMES[targetStringIndex],
    targetFrequency,
    clarity: Math.max(0, Math.min(1, 1 - yin[tauEstimate])),
  };
}

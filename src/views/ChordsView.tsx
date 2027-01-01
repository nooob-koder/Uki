import { useEffect, useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Hand, Volume2 } from 'lucide-react';
import {
  CHORD_CATEGORIES,
  CHORDS,
  ChordCategory,
  ChordDefinition,
  STRING_NAMES,
} from '../data/chords';
import { playString, strumChord, StrumDirection } from '../audio/ukuleleSynth';
import { ChordDiagram } from '../components/ChordDiagram';

interface ChordsViewProps {
  initialChordId?: string | null;
}

export function ChordsView({ initialChordId = null }: ChordsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(initialChordId ?? 'C');

  useEffect(() => {
    if (initialChordId && CHORDS.some((c) => c.id === initialChordId)) {
      setSelectedId(initialChordId);
    }
  }, [initialChordId]);
  const [category, setCategory] = useState<ChordCategory>('all');
  const [showFingers, setShowFingers] = useState<boolean>(true);
  const [pulsingId, setPulsingId] = useState<string | null>(null);
  const [activeString, setActiveString] = useState<number | null>(null);
  const pulseTimer = useRef<number | null>(null);
  const stringTimer = useRef<number | null>(null);

  const selectedChord: ChordDefinition =
    CHORDS.find((c) => c.id === selectedId) ?? CHORDS[0];

  const filteredChords =
    category === 'all'
      ? CHORDS
      : CHORDS.filter((chord) => chord.category === category);

  const triggerStrum = (chord: ChordDefinition, direction: StrumDirection = 'down') => {
    setSelectedId(chord.id);
    strumChord(chord.frets, direction);

    setPulsingId(chord.id);
    if (pulseTimer.current) window.clearTimeout(pulseTimer.current);
    pulseTimer.current = window.setTimeout(() => setPulsingId(null), 550);
  };

  const triggerSingleString = (stringIndex: number, fret: number) => {
    playString(stringIndex, fret, 0, 0.8);
    setActiveString(stringIndex);
    if (stringTimer.current) window.clearTimeout(stringTimer.current);
    stringTimer.current = window.setTimeout(() => setActiveString(null), 420);
  };

  return (
    <div className="space-y-6">
      {/* Selected chord acoustic stage */}
      <section
        aria-label="Selected chord"
        className="relative overflow-hidden rounded-3xl border border-hairline bg-charcoal p-5 sm:p-7"
      >
        {/* Subtle radial spruce warmth behind active chord */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-spruce/10 blur-3xl"
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedChord.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid grid-cols-1 gap-6 sm:grid-cols-[220px_1fr] sm:items-center will-change-transform"
          >
          {/* Enlarged interactive SVG diagram */}
          <div className="mx-auto w-full max-w-[210px] rounded-2xl border border-hairline bg-obsidian/70 p-3">
            <ChordDiagram
              chord={selectedChord}
              size="large"
              showFingers={showFingers}
              onStringPress={triggerSingleString}
              activeString={activeString}
            />
            <p className="mt-1 text-center font-mono text-[11px] text-stoneDim">
              Tap a string to pluck
            </p>
          </div>

          {/* Details & strum actions */}
          <div className="flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-spruce">
                    {selectedChord.difficulty}
                  </span>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h2 className="font-display text-4xl font-semibold tracking-tight text-ivory sm:text-5xl">
                      {selectedChord.name}
                    </h2>
                    <span className="text-sm text-stoneMuted">
                      {selectedChord.fullName}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-hairline bg-obsidian px-3 py-1 font-mono text-xs tabular-nums text-stoneMuted">
                  {selectedChord.frets.join(' · ')}
                </span>
              </div>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-stoneMuted">
                {selectedChord.tip}
              </p>

              {/* Individual string readout pills */}
              <div className="mt-4 grid grid-cols-4 gap-2 max-w-sm">
                {STRING_NAMES.map((name, idx) => {
                  const fret = selectedChord.frets[idx];
                  const isActive = activeString === idx;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => triggerSingleString(idx, fret)}
                      className={`flex flex-col items-center rounded-xl border px-2 py-2 text-center transition-colors ${
                        isActive
                          ? 'border-amberGlow/70 bg-spruce/15 text-ivory'
                          : 'border-hairline bg-obsidian/60 text-stoneMuted hover:border-stoneDim'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-stoneDim">
                        {name}
                      </span>
                      <span className="font-mono text-xs font-medium text-ivory">
                        {selectedChord.notes[idx]}
                      </span>
                      <span className="text-[10px] text-stoneDim">
                        {fret === 0 ? 'open' : `fret ${fret}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Strum controls */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => triggerStrum(selectedChord, 'down')}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-spruce px-5 text-sm font-medium text-obsidian transition-colors hover:bg-amberGlow active:scale-[0.98]"
              >
                <Volume2 className="h-4 w-4" strokeWidth={2.2} />
                Strum {selectedChord.name}
                <ArrowDown className="h-3.5 w-3.5 opacity-80" strokeWidth={2.2} />
              </button>
              <button
                type="button"
                onClick={() => triggerStrum(selectedChord, 'up')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-hairline bg-obsidian px-4 text-sm font-medium text-ivory transition-colors hover:border-stoneDim active:scale-[0.98]"
              >
                Upstroke
                <ArrowUp className="h-3.5 w-3.5 text-stoneMuted" strokeWidth={2} />
              </button>
            </div>
          </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Filter bar — single horizontal row, scrollable on narrow viewports */}
      <div className="flex flex-nowrap items-center justify-between gap-2 overflow-x-auto pb-1">
        <div
          className="inline-flex h-10 shrink-0 flex-nowrap items-center rounded-full border border-hairline bg-charcoal p-1"
          role="tablist"
          aria-label="Filter chords by type"
        >
          {CHORD_CATEGORIES.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(item.id)}
                className={`inline-flex h-8 items-center whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors sm:px-3.5 ${
                  active
                    ? 'bg-hairline text-ivory'
                    : 'text-stoneMuted hover:text-ivory'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowFingers((prev) => !prev)}
          aria-pressed={showFingers}
          className={`inline-flex h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors ${
            showFingers
              ? 'border-spruce/40 bg-spruce/10 text-amberGlow'
              : 'border-hairline bg-charcoal text-stoneMuted hover:text-ivory'
          }`}
        >
          <Hand className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
          Fingers
        </button>
      </div>

      {/* Chord grid */}
      <section
        aria-label="Beginner chord library"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5"
      >
        {filteredChords.map((chord) => {
          const isSelected = chord.id === selectedChord.id;
          const isPulsing = chord.id === pulsingId;

          return (
            <button
              key={chord.id}
              type="button"
              onClick={() => triggerStrum(chord, 'down')}
              className={`group relative flex flex-col items-center rounded-2xl border p-3 text-left transition-all duration-150 active:scale-[0.98] ${
                isSelected
                  ? 'border-spruce/70 bg-espresso'
                  : 'border-hairline bg-charcoal hover:border-stoneDim/80 hover:bg-espresso/70'
              }`}
            >
              {isPulsing && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl border border-amberGlow animate-strum-glow"
                />
              )}

              <div className="mb-1 flex w-full items-baseline justify-between px-1">
                <span className="font-display text-xl font-semibold tracking-tight text-ivory">
                  {chord.name}
                </span>
                <span className="font-mono text-[10px] text-stoneDim">
                  {chord.frets.join('')}
                </span>
              </div>

              <div className="w-full max-w-[124px]">
                <ChordDiagram
                  chord={chord}
                  size="compact"
                  showFingers={showFingers}
                />
              </div>

              <div className="mt-1 flex w-full items-center justify-between px-1">
                <span className="truncate text-[11px] text-stoneDim">
                  {chord.fullName}
                </span>
                <Volume2
                  className={`h-3 w-3 shrink-0 transition-colors ${
                    isSelected
                      ? 'text-spruce'
                      : 'text-stoneDim/60 group-hover:text-stoneMuted'
                  }`}
                  strokeWidth={2}
                />
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}

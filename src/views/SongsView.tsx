import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Type,
  Volume2,
  X,
} from 'lucide-react';
import {
  getUniqueChords,
  Song,
  SONGS,
  transposeChord,
} from '../data/songs';
import { CHORDS, ChordDefinition } from '../data/chords';
import { strumChord } from '../audio/ukuleleSynth';
import { ChordDiagram } from '../components/ChordDiagram';
import {
  loadSyncStore,
  LocalSyncStore,
  updateSongPreference,
} from '../data/syncStore';

type FontScale = 'sm' | 'md' | 'lg';

const FONT_SCALE_CLASSES: Record<
  FontScale,
  { chord: string; lyric: string; label: string }
> = {
  sm: {
    chord: 'text-xs',
    lyric: 'text-sm leading-relaxed',
    label: 'S',
  },
  md: {
    chord: 'text-sm',
    lyric: 'text-base leading-relaxed',
    label: 'M',
  },
  lg: {
    chord: 'text-base',
    lyric: 'text-lg leading-relaxed',
    label: 'L',
  },
};

export function SongsView() {
  const [store, setStore] = useState<LocalSyncStore>(() => loadSyncStore());
  const [selectedSongId, setSelectedSongId] = useState<string>(SONGS[0].id);
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState<boolean>(false);
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  const [scrollSpeed, setScrollSpeed] = useState<number>(1.0);
  const [previewChordName, setPreviewChordName] = useState<string | null>(null);

  const speedRef = useRef(scrollSpeed);
  speedRef.current = scrollSpeed;

  const songPrefs = store.payload.songPreferences;
  const bookmarkedCount = useMemo(
    () => SONGS.filter((s) => songPrefs[s.id]?.bookmarked).length,
    [songPrefs]
  );

  const visibleSongs = showBookmarkedOnly
    ? SONGS.filter((s) => songPrefs[s.id]?.bookmarked)
    : SONGS;

  const song: Song =
    visibleSongs.find((s) => s.id === selectedSongId) ??
    SONGS.find((s) => s.id === selectedSongId) ??
    SONGS[0];

  const currentPref = songPrefs[song.id];
  const transpose = currentPref?.transpose ?? 0;
  const isBookmarked = Boolean(currentPref?.bookmarked);

  const updateTranspose = (nextTranspose: number) => {
    const clamped = Math.max(-6, Math.min(6, nextTranspose));
    setStore((prev) =>
      updateSongPreference(prev, song.id, { transpose: clamped })
    );
  };

  const toggleBookmark = () => {
    setStore((prev) =>
      updateSongPreference(prev, song.id, { bookmarked: !isBookmarked })
    );
  };

  const uniqueChords = useMemo(
    () => getUniqueChords(song, transpose),
    [song, transpose]
  );

  const previewChordDef: ChordDefinition | null = previewChordName
    ? CHORDS.find((c) => c.name === previewChordName) ?? null
    : null;

  // Smooth auto-scroll via requestAnimationFrame
  useEffect(() => {
    if (!isScrolling) return;

    let rafId: number;
    let lastTime = performance.now();
    let remainder = 0;

    const step = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // 36 px/sec at 1.0x speed
      const delta = 36 * speedRef.current * dtSec + remainder;
      const wholePx = Math.floor(delta);
      remainder = delta - wholePx;

      if (wholePx > 0) {
        window.scrollBy({ top: wholePx, behavior: 'auto' });
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (nearBottom) {
        setIsScrolling(false);
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isScrolling]);

  const handleSelectSong = (nextId: string) => {
    setSelectedSongId(nextId);
    setIsScrolling(false);
    setPreviewChordName(null);
  };

  const handleChordPreview = (chordName: string) => {
    setPreviewChordName(chordName);
    const def = CHORDS.find((c) => c.name === chordName);
    if (def) {
      strumChord(def.frets, 'down');
    }
  };

  const scale = FONT_SCALE_CLASSES[fontScale];

  return (
    <div className="space-y-6">
      {/* Song Selector Strip */}
      <section className="flex items-stretch gap-2.5 overflow-x-auto pb-1">
        {bookmarkedCount > 0 && (
          <button
            type="button"
            onClick={() => setShowBookmarkedOnly((prev) => !prev)}
            aria-pressed={showBookmarkedOnly}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-medium transition-colors ${
              showBookmarkedOnly
                ? 'border-amberGlow/70 bg-spruce/15 text-amberGlow'
                : 'border-hairline bg-charcoal text-stoneMuted hover:border-stoneDim hover:text-ivory'
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              fill={showBookmarkedOnly ? 'currentColor' : 'none'}
            />
            Saved ({bookmarkedCount})
          </button>
        )}

        {visibleSongs.map((item) => {
          const active = item.id === song.id;
          const saved = Boolean(songPrefs[item.id]?.bookmarked);
          const savedTranspose = songPrefs[item.id]?.transpose ?? 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSong(item.id)}
              className={`shrink-0 rounded-2xl border px-4 py-3 text-left transition-colors ${
                active
                  ? 'border-spruce/70 bg-espresso text-ivory'
                  : 'border-hairline bg-charcoal text-stoneMuted hover:border-stoneDim hover:text-ivory'
              }`}
            >
              <div className="flex items-center gap-1.5 font-display text-base font-semibold whitespace-nowrap">
                <span>{item.title}</span>
                {saved && (
                  <Bookmark
                    className="h-3 w-3 shrink-0 text-amberGlow"
                    fill="currentColor"
                  />
                )}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-stoneDim">
                {item.timeSignature} · {item.bpm} BPM · Key of {item.key}
                {savedTranspose !== 0
                  ? ` (${savedTranspose > 0 ? `+${savedTranspose}` : savedTranspose})`
                  : ''}
              </div>
            </button>
          );
        })}
      </section>

      {/* Song Controls Bar */}
      <section className="rounded-3xl border border-hairline bg-charcoal p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-spruce">
              {song.difficulty} · {song.timeSignature} · {song.bpm} BPM
            </span>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ivory">
              {song.title}
            </h2>
            <p className="mt-1 text-xs text-stoneMuted">
              {song.artist} · Strum: <span className="font-mono text-ivory">{song.strumHint}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleBookmark}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark song'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                isBookmarked
                  ? 'border-amberGlow/60 bg-spruce/15 text-amberGlow'
                  : 'border-hairline bg-obsidian text-stoneMuted hover:border-stoneDim hover:text-ivory'
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={isBookmarked ? 'currentColor' : 'none'}
              />
            </button>

            <button
              type="button"
              onClick={() => setIsScrolling((prev) => !prev)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-spruce px-5 text-sm font-medium text-obsidian transition-colors hover:bg-amberGlow active:scale-[0.98]"
            >
              {isScrolling ? (
                <>
                  <Pause className="h-4 w-4" strokeWidth={2.2} />
                  Pause Scroll
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" strokeWidth={2.2} />
                  Auto-Scroll
                </>
              )}
            </button>
          </div>
        </div>

        {/* Transpose, Speed & Font Size Row */}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
          {/* Transpose */}
          <div className="inline-flex h-9 items-center gap-1 rounded-full border border-hairline bg-obsidian px-1.5">
            <span className="pl-2 pr-0.5 font-mono text-[11px] text-stoneDim">
              Key
            </span>
            <button
              type="button"
              onClick={() => updateTranspose(transpose - 1)}
              aria-label="Transpose down one semitone"
              className="flex h-7 w-7 items-center justify-center rounded-full text-stoneMuted hover:bg-hairline hover:text-ivory"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[34px] text-center font-mono text-xs font-medium text-amberGlow">
              {transpose > 0 ? `+${transpose}` : transpose}
            </span>
            <button
              type="button"
              onClick={() => updateTranspose(transpose + 1)}
              aria-label="Transpose up one semitone"
              className="flex h-7 w-7 items-center justify-center rounded-full text-stoneMuted hover:bg-hairline hover:text-ivory"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {transpose !== 0 && (
              <button
                type="button"
                onClick={() => updateTranspose(0)}
                aria-label="Reset transpose"
                className="flex h-7 w-7 items-center justify-center rounded-full text-stoneDim hover:text-ivory"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Font Size */}
          <div className="inline-flex h-9 items-center rounded-full border border-hairline bg-obsidian p-1">
            <Type className="ml-2 mr-1 h-3.5 w-3.5 text-stoneDim" />
            {(['sm', 'md', 'lg'] as FontScale[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setFontScale(size)}
                className={`inline-flex h-7 items-center justify-center rounded-full px-2.5 font-mono text-[11px] font-medium transition-colors ${
                  fontScale === size
                    ? 'bg-hairline text-ivory'
                    : 'text-stoneDim hover:text-stoneMuted'
                }`}
              >
                {FONT_SCALE_CLASSES[size].label}
              </button>
            ))}
          </div>

          {/* Scroll Speed */}
          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-hairline bg-obsidian px-3">
            <span className="font-mono text-[11px] text-stoneDim">Speed</span>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.25}
              value={scrollSpeed}
              onChange={(e) => setScrollSpeed(Number(e.target.value))}
              aria-label="Auto-scroll speed"
              className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-hairline accent-spruce"
            />
            <span className="min-w-[32px] font-mono text-[11px] text-ivory">
              {scrollSpeed.toFixed(2).replace(/\.00$/, '')}×
            </span>
          </div>
        </div>

        {/* Unique Chords Used (Tap to Preview) */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-stoneDim mr-1">
            Chords in song:
          </span>
          {uniqueChords.map((chordName) => {
            const hasDiagram = CHORDS.some((c) => c.name === chordName);
            const active = previewChordName === chordName;
            return (
              <button
                key={chordName}
                type="button"
                onClick={() => handleChordPreview(chordName)}
                className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-3 font-mono text-xs font-medium transition-colors ${
                  active
                    ? 'border-amberGlow bg-spruce/20 text-amberGlow'
                    : 'border-hairline bg-obsidian text-ivory hover:border-spruce/60 hover:text-amberGlow'
                }`}
              >
                <span>{chordName}</span>
                {hasDiagram && (
                  <Volume2 className="h-3 w-3 opacity-70" />
                )}
              </button>
            );
          })}
        </div>

        {/* Inline Chord Diagram Preview */}
        <AnimatePresence initial={false}>
          {previewChordName && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.985 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-hairline bg-obsidian/90 p-3.5 will-change-transform"
            >
            {previewChordDef ? (
              <div className="flex items-center gap-4">
                <div className="w-24 shrink-0">
                  <ChordDiagram chord={previewChordDef} size="compact" showFingers />
                </div>
                <div>
                  <div className="font-display text-2xl font-semibold text-ivory">
                    {previewChordDef.name}
                    <span className="ml-2 font-sans text-xs font-normal text-stoneMuted">
                      {previewChordDef.fullName}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-stoneDim">
                    Frets: {previewChordDef.frets.join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => strumChord(previewChordDef.frets, 'down')}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-amberGlow hover:text-ivory"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Strum again
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-stoneMuted">
                Transposed chord <span className="font-mono text-ivory">{previewChordName}</span> isn&apos;t in the beginner library yet. Reset key to C to preview shapes and audio.
              </div>
            )}

            <button
              type="button"
              onClick={() => setPreviewChordName(null)}
              aria-label="Close chord preview"
              className="self-start rounded-full p-1.5 text-stoneDim hover:bg-hairline hover:text-ivory"
            >
              <X className="h-4 w-4" />
            </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Chord-Above-Lyric Sheet */}
      <article className="space-y-8 rounded-3xl border border-hairline bg-charcoal p-6 sm:p-8">
        {song.sections.map((section) => (
          <div key={section.label} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-spruce">
                {section.label}
              </h3>
              {section.sargam && (
                <span className="font-mono text-[10px] tracking-wide text-stoneDim">
                  Sargam: {section.sargam}
                </span>
              )}
            </div>

            <div className="space-y-5">
              {section.lines.map((line, lineIdx) => (
                <div
                  key={lineIdx}
                  className="flex flex-wrap items-end gap-y-2"
                >
                  {line.map((segment, segIdx) => {
                    const transposed = segment.chord
                      ? transposeChord(segment.chord, transpose)
                      : null;

                    return (
                      <span
                        key={segIdx}
                        className="inline-flex flex-col items-start whitespace-pre"
                      >
                        {transposed ? (
                          <button
                            type="button"
                            onClick={() => handleChordPreview(transposed)}
                            className={`mb-0.5 rounded px-1 -ml-1 font-mono font-semibold text-amberGlow transition-colors hover:bg-spruce/20 ${scale.chord}`}
                          >
                            {transposed}
                          </button>
                        ) : (
                          <span className={`mb-0.5 invisible select-none ${scale.chord}`}>
                            &nbsp;
                          </span>
                        )}
                        <span className={`font-sans text-ivory/95 ${scale.lyric}`}>
                          {segment.lyric}
                        </span>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </article>
    </div>
  );
}

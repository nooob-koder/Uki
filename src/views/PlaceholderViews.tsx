import { ArrowRight, BookOpen, Gauge, Music, SlidersHorizontal } from 'lucide-react';
import { TabId } from '../components/BottomNav';
import { OPEN_FREQUENCIES, STRING_NAMES } from '../data/chords';
import { playString } from '../audio/ukuleleSynth';

interface PlaceholderProps {
  onOpenChords: () => void;
}

export function LearnPlaceholder({ onOpenChords }: PlaceholderProps) {
  const milestones = [
    {
      step: '01',
      title: 'Hold & Tuning',
      detail: 'Posture, thumb placement, and standard G-C-E-A open strings.',
      status: 'Next up',
    },
    {
      step: '02',
      title: 'First Three Chords',
      detail: 'Smoothly switch between C, Am, and F using anchor fingers.',
      status: 'Planned',
    },
    {
      step: '03',
      title: 'Island Strum',
      detail: 'Lock into the relaxed D–DU–UDU groove at a slow tempo.',
      status: 'Planned',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-hairline bg-charcoal p-6 sm:p-8">
        <div className="flex items-center gap-2 text-spruce">
          <BookOpen className="h-4 w-4" strokeWidth={2} />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            Guided Path · Coming Next
          </span>
        </div>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
          Learn from your very first strum.
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-stoneMuted">
          Bite-sized, stand-friendly lessons built around muscle memory rather than
          dense theory. Start by exploring and hearing the ten beginner shapes in
          the Chord Library.
        </p>
        <button
          type="button"
          onClick={onOpenChords}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-spruce px-5 py-2.5 text-sm font-medium text-obsidian transition-colors hover:bg-amberGlow"
        >
          Open Chord Library
          <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
        </button>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {milestones.map((item) => (
          <div
            key={item.step}
            className="flex flex-col justify-between rounded-2xl border border-hairline bg-charcoal p-5"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-spruce">{item.step}</span>
                <span className="text-stoneDim">{item.status}</span>
              </div>
              <h3 className="mt-3 text-base font-medium text-ivory">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stoneMuted">
                {item.detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TunerPlaceholder({ onOpenChords }: PlaceholderProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-hairline bg-charcoal p-6 sm:p-8">
        <div className="flex items-center gap-2 text-spruce">
          <Gauge className="h-4 w-4" strokeWidth={2} />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            Mic Tuner · Coming Soon
          </span>
        </div>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
          Standard G-C-E-A Reference
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-stoneMuted">
          Live microphone pitch detection will arrive in the next milestone. In the
          meantime, tap any open string below to tune by ear with Uki’s nylon
          reference tones.
        </p>

        {/* Minimal functional ear-tuning reference strip */}
        <div className="mt-6 grid grid-cols-4 gap-2.5 max-w-md">
          {STRING_NAMES.map((name, idx) => (
            <button
              key={name}
              type="button"
              onClick={() => playString(idx, 0, 0, 0.85)}
              className="group flex flex-col items-center rounded-2xl border border-hairline bg-obsidian px-3 py-4 transition-colors hover:border-spruce/70 active:scale-[0.98]"
            >
              <span className="font-display text-2xl font-semibold text-ivory group-hover:text-amberGlow">
                {name}
              </span>
              <span className="mt-1 font-mono text-[11px] text-stoneDim">
                {Math.round(OPEN_FREQUENCIES[idx])} Hz
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenChords}
          className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-stoneMuted transition-colors hover:text-ivory"
        >
          Return to Chords
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
    </div>
  );
}

export function ToolsPlaceholder({ onOpenChords }: PlaceholderProps) {
  const tools = [
    {
      title: 'Woodblock Metronome',
      detail: 'Tactile BPM dial with warm acoustic clicks and tap tempo.',
      meta: '40 – 180 BPM',
    },
    {
      title: 'Strumming Trainer',
      detail: 'Visual down/up pattern loops starting with the classic Island Strum.',
      meta: 'D · D U · U D U',
    },
    {
      title: 'Chord Switch Timer',
      detail: 'One-minute drills to track clean transitions between paired shapes.',
      meta: '60 sec rounds',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-hairline bg-charcoal p-6 sm:p-8">
        <div className="flex items-center gap-2 text-spruce">
          <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            Practice Tools · Coming Soon
          </span>
        </div>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
          Steady rhythm, zero clutter.
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-stoneMuted">
          Metronome, strumming loops, and switch drills are lined up next so you
          can keep time with your phone resting on a stand.
        </p>
        <button
          type="button"
          onClick={onOpenChords}
          className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-amberGlow transition-colors hover:text-ivory"
        >
          Practice shapes in Chords
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {tools.map((tool) => (
          <div
            key={tool.title}
            className="rounded-2xl border border-hairline bg-charcoal p-5"
          >
            <span className="font-mono text-[11px] text-spruce">{tool.meta}</span>
            <h3 className="mt-2.5 text-base font-medium text-ivory">{tool.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stoneMuted">
              {tool.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SongsPlaceholder({ onOpenChords }: PlaceholderProps) {
  const progressions = [
    {
      title: 'Island Four-Chord Loop',
      chords: 'C · G · Am · F',
      tempo: '84 BPM',
    },
    {
      title: 'Campfire Waltz',
      chords: 'C · F · G7 · C',
      tempo: '96 BPM',
    },
    {
      title: 'Warm Acoustic Minor',
      chords: 'Am · Dm · E7 · Am',
      tempo: '76 BPM',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-hairline bg-charcoal p-6 sm:p-8">
        <div className="flex items-center gap-2 text-spruce">
          <Music className="h-4 w-4" strokeWidth={2} />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            Songbook · Coming Soon
          </span>
        </div>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
          Simple sheets built to play along.
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-stoneMuted">
          Auto-scrolling chord sheets using only the beginner shapes you already
          know, formatted for effortless reading from arm’s length.
        </p>
        <button
          type="button"
          onClick={onOpenChords}
          className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-amberGlow transition-colors hover:text-ivory"
        >
          Brush up on C, Am, F & G
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      <div className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-charcoal">
        {progressions.map((item) => (
          <div
            key={item.title}
            className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"
          >
            <div>
              <h3 className="text-sm font-medium text-ivory">{item.title}</h3>
              <p className="mt-0.5 font-mono text-xs text-stoneMuted">
                {item.chords}
              </p>
            </div>
            <span className="rounded-full border border-hairline bg-obsidian px-2.5 py-1 font-mono text-[11px] text-stoneDim">
              {item.tempo}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function renderPlaceholder(
  tab: Exclude<TabId, 'chords'>,
  onOpenChords: () => void
) {
  switch (tab) {
    case 'learn':
      return <LearnPlaceholder onOpenChords={onOpenChords} />;
    case 'tuner':
      return <TunerPlaceholder onOpenChords={onOpenChords} />;
    case 'tools':
      return <ToolsPlaceholder onOpenChords={onOpenChords} />;
    case 'songs':
      return <SongsPlaceholder onOpenChords={onOpenChords} />;
  }
}

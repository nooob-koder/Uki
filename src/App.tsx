import { useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { BottomNav, TabId } from './components/BottomNav';
import { ChordsView } from './views/ChordsView';
import { LearnView } from './views/LearnView';
import { TunerView } from './views/TunerView';
import { ToolsView } from './views/ToolsView';
import { SongsView } from './views/SongsView';
import { InstallBanner } from './components/InstallBanner';

const TAB_TITLES: Record<TabId, { heading: string; subtitle: string }> = {
  learn: {
    heading: 'Learn',
    subtitle: 'Foundations',
  },
  chords: {
    heading: 'Chords',
    subtitle: 'Standard G-C-E-A',
  },
  tuner: {
    heading: 'Tuner',
    subtitle: 'Open Strings',
  },
  tools: {
    heading: 'Tools',
    subtitle: 'Rhythm & Drills',
  },
  songs: {
    heading: 'Songs',
    subtitle: 'Chord Sheets',
  },
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('chords');
  const [focusedChordId, setFocusedChordId] = useState<string | null>(null);
  const currentMeta = TAB_TITLES[activeTab];

  const handleOpenChord = (chordId: string) => {
    setFocusedChordId(chordId);
    setActiveTab('chords');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-obsidian text-ivory">
        {/* Subtle top warm spruce vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(217,119,6,0.08),transparent_65%)]"
        />

        {/* Minimal top header */}
        <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center px-5 pb-3 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-6 sm:pt-7">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-charcoal">
              <img
                src="/icons/uki-icon.svg"
                alt="Uki mark"
                className="h-6 w-6 rounded-md"
              />
            </div>
            <div className="leading-none">
              <h1 className="font-display text-xl font-semibold tracking-tight text-ivory">
                Uki
              </h1>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-stoneDim">
                {currentMeta.heading} · {currentMeta.subtitle}
              </p>
            </div>
          </div>
        </header>

        {/* Main content with smooth GPU-composited tab transitions */}
        <main className="relative z-10 mx-auto w-full max-w-4xl px-5 pb-32 pt-3 sm:px-6">
          <InstallBanner />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="will-change-transform"
            >
              {activeTab === 'chords' && (
                <ChordsView initialChordId={focusedChordId} />
              )}
              {activeTab === 'learn' && (
                <LearnView
                  onOpenChord={handleOpenChord}
                  onNavigateTab={setActiveTab}
                />
              )}
              {activeTab === 'tuner' && <TunerView />}
              {activeTab === 'tools' && <ToolsView />}
              {activeTab === 'songs' && <SongsView />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Floating bottom navigation dock */}
        <BottomNav activeTab={activeTab} onSelect={setActiveTab} />
      </div>
    </MotionConfig>
  );
}

export default App;

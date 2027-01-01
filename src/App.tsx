import { useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { BottomNav, NAV_ITEMS, TabId } from './components/BottomNav';
import { ChordsView } from './views/ChordsView';
import { LearnView } from './views/LearnView';
import { TunerView } from './views/TunerView';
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
  songs: {
    heading: 'Songs',
    subtitle: 'Chord Sheets',
  },
};

const TAB_ORDER: TabId[] = NAV_ITEMS.map((item) => item.id);

const SWIPE_THRESHOLD_PX = 56;
const SWIPE_RATIO = 1.4;

const INTERACTIVE_OR_NO_SWIPE =
  'button, input, select, textarea, a, [role="tablist"], [data-no-swipe]';

function isHorizontallyScrollable(
  startEl: Element | null,
  boundaryEl: Element | null
): boolean {
  let el: Element | null = startEl;
  while (el && el !== boundaryEl) {
    if (el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 2) {
      const style = window.getComputedStyle(el);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

const TAB_TRANSITION_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 20,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -16,
  }),
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('chords');
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [focusedChordId, setFocusedChordId] = useState<string | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const currentMeta = TAB_TITLES[activeTab];

  const selectTab = (nextTab: TabId) => {
    if (nextTab === activeTab) return;
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    setSlideDirection(nextIdx >= prevIdx ? 1 : -1);
    setActiveTab(nextTab);
  };

  const handleOpenChord = (chordId: string) => {
    setFocusedChordId(chordId);
    selectTab('chords');
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const target = e.target as Element | null;
    if (
      target?.closest(INTERACTIVE_OR_NO_SWIPE) ||
      isHorizontallyScrollable(target, e.currentTarget)
    ) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (
      Math.abs(deltaX) < SWIPE_THRESHOLD_PX ||
      Math.abs(deltaX) <= Math.abs(deltaY) * SWIPE_RATIO
    ) {
      return;
    }

    const currentIdx = TAB_ORDER.indexOf(activeTab);
    if (deltaX < 0 && currentIdx < TAB_ORDER.length - 1) {
      selectTab(TAB_ORDER[currentIdx + 1]);
    } else if (deltaX > 0 && currentIdx > 0) {
      selectTab(TAB_ORDER[currentIdx - 1]);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-obsidian text-ivory">
        {/* Subtle top warm spruce vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(217,119,6,0.08),transparent_65%)]"
        />

        {/* Minimal top header matching phone status bar (#0C0A09 charcoal) */}
        <header className="relative z-10 w-full border-b border-hairline/70 bg-charcoal">
          <div className="mx-auto flex w-full max-w-4xl items-center px-5 pb-3.5 pt-[max(1.1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-6">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-hairline bg-obsidian">
                <img
                  src="/icons/icon-192.png"
                  alt="Uki mark"
                  className="h-full w-full object-cover"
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
          </div>
        </header>

        {/* Main content with swipe-to-switch tabs & GPU-composited transitions */}
        <main
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => {
            touchStartRef.current = null;
          }}
          className="relative z-10 mx-auto w-full max-w-4xl overflow-x-hidden px-5 pb-32 pt-4 sm:px-6"
        >
          <InstallBanner />
          <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
            <motion.div
              key={activeTab}
              custom={slideDirection}
              variants={TAB_TRANSITION_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="will-change-transform"
            >
              {activeTab === 'chords' && (
                <ChordsView initialChordId={focusedChordId} />
              )}
              {activeTab === 'learn' && (
                <LearnView
                  onOpenChord={handleOpenChord}
                  onNavigateTab={selectTab}
                />
              )}
              {activeTab === 'tuner' && <TunerView />}
              {activeTab === 'songs' && <SongsView />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Floating bottom navigation dock */}
        <BottomNav activeTab={activeTab} onSelect={selectTab} />
      </div>
    </MotionConfig>
  );
}

export default App;

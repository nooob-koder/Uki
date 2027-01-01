import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
} from 'lucide-react';
import { LESSONS, LessonStep } from '../data/lessons';
import { CHORDS } from '../data/chords';
import { strumChord } from '../audio/ukuleleSynth';
import { TabId } from '../components/BottomNav';
import { PracticeSyncCard } from '../components/PracticeSyncCard';
import {
  getCompletedLessonIds,
  loadSyncStore,
  LocalSyncStore,
  logPracticeSession,
  probeServerHealth,
  saveSyncStore,
  setLessonCompleted,
  SyncResult,
  syncWithServer,
} from '../data/syncStore';

interface LearnViewProps {
  onOpenChord: (chordId: string) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function LearnView({ onOpenChord, onNavigateTab }: LearnViewProps) {
  const [store, setStore] = useState<LocalSyncStore>(() => loadSyncStore());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncFeedback, setSyncFeedback] = useState<SyncResult | null>(null);
  const [expandedId, setExpandedId] = useState<string>(() => {
    const initialIds = getCompletedLessonIds(loadSyncStore());
    const firstIncomplete = LESSONS.find(
      (lesson) => !initialIds.includes(lesson.id)
    );
    return firstIncomplete?.id ?? LESSONS[0].id;
  });

  useEffect(() => {
    let active = true;
    void probeServerHealth().then((mode) => {
      if (!active) return;
      setStore((prev) => {
        if (prev.syncMode === mode) return prev;
        const next: LocalSyncStore = { ...prev, syncMode: mode };
        saveSyncStore(next);
        return next;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const completedIds = getCompletedLessonIds(store);

  const toggleComplete = (lessonId: string) => {
    const currentlyDone = completedIds.includes(lessonId);
    setStore((prev) => setLessonCompleted(prev, lessonId, !currentlyDone));
  };

  const handleLogMinutes = (minutes: number) => {
    setStore((prev) => logPracticeSession(prev, minutes, 'manual'));
  };

  const handleChangeSyncCode = (code: string) => {
    setStore((prev) => {
      const next: LocalSyncStore = { ...prev, syncCode: code };
      saveSyncStore(next);
      return next;
    });
    if (syncFeedback) setSyncFeedback(null);
  };

  const handleSyncNow = async (pin?: string) => {
    setIsSyncing(true);
    const latestStore = loadSyncStore();
    const mergedRequestStore: LocalSyncStore = {
      ...latestStore,
      syncCode: store.syncCode,
    };
    const result = await syncWithServer(mergedRequestStore, pin);
    setStore(result.store);
    setSyncFeedback(result);
    setIsSyncing(false);
  };

  const completedCount = completedIds.length;
  const totalCount = LESSONS.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  const handleChordTap = (chordId: string) => {
    const found = CHORDS.find((c) => c.id === chordId);
    if (found) {
      strumChord(found.frets, 'down');
    }
    onOpenChord(chordId);
  };

  const renderTabCta = (lesson: LessonStep) => {
    if (!lesson.suggestedTab) return null;
    const labels: Record<Exclude<TabId, 'learn'>, string> = {
      chords: 'Open Chord Library',
      tuner: 'Open Live Tuner',
      tools: 'Open Metronome & Strumming',
      songs: 'Open Song Sheets',
    };
    const target = lesson.suggestedTab;
    return (
      <button
        type="button"
        onClick={() => onNavigateTab(target)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-amberGlow transition-colors hover:text-ivory"
      >
        {labels[target]}
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Progress Overview Card */}
      <section className="rounded-3xl border border-hairline bg-charcoal p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-spruce">
              5-Day Starter Path
            </span>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
              From open strings to your first song.
            </h2>
          </div>

          <div className="text-right">
            <div className="font-display text-3xl font-semibold leading-none text-amberGlow">
              {completedCount}
              <span className="text-stoneDim">/{totalCount}</span>
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-stoneDim">
              Completed
            </div>
          </div>
        </div>

        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
          <div
            className="h-full rounded-full bg-spruce transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      {/* Practice Streak & Cross-Device Sync */}
      <PracticeSyncCard
        store={store}
        completedLessonsCount={completedCount}
        totalLessonsCount={totalCount}
        isSyncing={isSyncing}
        syncFeedback={syncFeedback}
        onLogMinutes={handleLogMinutes}
        onChangeSyncCode={handleChangeSyncCode}
        onSyncNow={(pin) => void handleSyncNow(pin)}
      />

      {/* Day-by-Day Lessons */}
      <section className="space-y-3" aria-label="Beginner lessons">
        {LESSONS.map((lesson) => {
          const isCompleted = completedIds.includes(lesson.id);
          const isExpanded = expandedId === lesson.id;

          return (
            <article
              key={lesson.id}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                isExpanded
                  ? 'border-spruce/60 bg-espresso'
                  : 'border-hairline bg-charcoal hover:border-stoneDim/80'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedId((prev) => (prev === lesson.id ? '' : lesson.id))
                }
                aria-expanded={isExpanded}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs ${
                      isCompleted
                        ? 'border-amberGlow/70 bg-amberGlow/15 text-amberGlow'
                        : 'border-hairline bg-obsidian text-stoneMuted'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      `0${lesson.day}`
                    )}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-spruce whitespace-nowrap">
                        {lesson.dayLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-stoneDim whitespace-nowrap">
                        <Clock className="h-3 w-3" />
                        {lesson.duration}
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-xl font-semibold text-ivory">
                      {lesson.title}
                    </h3>
                  </div>
                </div>

                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-stoneDim transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-amberGlow' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-hairline/80 px-5 pb-5 pt-4 space-y-4">
                  <p className="text-sm leading-relaxed text-stoneMuted">
                    {lesson.summary}
                  </p>

                  <ul className="space-y-2">
                    {lesson.checklist.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-ivory/90"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-spruce" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Practice Goal */}
                  <div className="rounded-xl border border-hairline bg-obsidian/70 px-4 py-3">
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-spruce">
                      Practice Goal
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ivory/90">
                      {lesson.practiceGoal}
                    </p>
                  </div>

                  {/* Tap-to-open chord references */}
                  {lesson.chords.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-stoneDim mr-1">
                        Chords:
                      </span>
                      {lesson.chords.map((chordId) => (
                        <button
                          key={chordId}
                          type="button"
                          onClick={() => handleChordTap(chordId)}
                          className="rounded-full border border-hairline bg-obsidian px-3.5 py-1 font-display text-sm font-semibold text-ivory transition-colors hover:border-amberGlow/70 hover:text-amberGlow"
                        >
                          {chordId}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleComplete(lesson.id)}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors active:scale-[0.98] ${
                        isCompleted
                          ? 'border border-amberGlow/50 bg-amberGlow/15 text-amberGlow'
                          : 'bg-spruce text-obsidian hover:bg-amberGlow'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Completed
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" />
                          Mark complete
                        </>
                      )}
                    </button>

                    {renderTabCta(lesson)}
                  </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          );
        })}
      </section>

      {/* Subtle version & build indicator */}
      <footer className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 font-mono text-[10px] tracking-wider text-stoneDim/80">
        <span>
          Uki v{__UKI_VERSION__} · Build {__UKI_BUILD_DATE__}
        </span>
        <span>
          {store.syncMode === 'neon'
            ? 'Neon Postgres Sync'
            : 'Offline-first PWA'}
        </span>
      </footer>
    </div>
  );
}

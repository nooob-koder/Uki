import { useState } from 'react';
import {
  Cloud,
  CloudOff,
  Flame,
  KeyRound,
  Plus,
  RefreshCw,
  Sparkles,
  Timer,
} from 'lucide-react';
import {
  computeStreakStats,
  formatLastSynced,
  generateSyncCode,
  LocalSyncStore,
  normalizeSyncCode,
  SyncResult,
} from '../data/syncStore';

interface PracticeSyncCardProps {
  store: LocalSyncStore;
  completedLessonsCount: number;
  totalLessonsCount: number;
  isSyncing: boolean;
  syncFeedback: SyncResult | null;
  onLogMinutes: (minutes: number) => void;
  onChangeSyncCode: (code: string) => void;
  onSyncNow: (pin?: string) => void;
}

export function PracticeSyncCard({
  store,
  completedLessonsCount,
  totalLessonsCount,
  isSyncing,
  syncFeedback,
  onLogMinutes,
  onChangeSyncCode,
  onSyncNow,
}: PracticeSyncCardProps) {
  const [pin, setPin] = useState<string>('');
  const [showPinInput, setShowPinInput] = useState<boolean>(false);

  const stats = computeStreakStats(store.payload.practiceSessions);

  const isLocalOnly = store.syncMode === 'local-only';
  const isNeon = store.syncMode === 'neon';

  const handleGenerate = () => {
    onChangeSyncCode(generateSyncCode());
  };

  const handleSubmitSync = (e: React.FormEvent) => {
    e.preventDefault();
    onSyncNow(pin.trim() || undefined);
  };

  return (
    <section
      aria-label="Practice streak and cross-device sync"
      className="grid grid-cols-1 gap-3 md:grid-cols-2"
    >
      {/* Practice Streak & Stats Card */}
      <div className="flex flex-col justify-between rounded-3xl border border-hairline bg-charcoal p-5 sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-spruce">
              Practice Streak
            </span>
            <span className="font-mono text-[11px] text-stoneDim">
              Today: {stats.todayMinutes} min
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-hairline bg-obsidian/70 p-3">
              <div className="flex items-center gap-1.5 text-amberGlow">
                <Flame className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span className="font-mono text-[10px] uppercase tracking-wider text-stoneDim">
                  Streak
                </span>
              </div>
              <div className="mt-1.5 font-display text-3xl font-semibold leading-none tabular-nums text-ivory">
                {stats.currentStreak}
                <span className="ml-0.5 font-sans text-xs font-normal text-stoneDim">
                  d
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-hairline bg-obsidian/70 p-3">
              <div className="flex items-center gap-1.5 text-spruce">
                <Timer className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span className="font-mono text-[10px] uppercase tracking-wider text-stoneDim">
                  Total
                </span>
              </div>
              <div className="mt-1.5 font-display text-3xl font-semibold leading-none tabular-nums text-ivory">
                {stats.totalMinutes}
                <span className="ml-0.5 font-sans text-xs font-normal text-stoneDim">
                  m
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-hairline bg-obsidian/70 p-3">
              <div className="flex items-center gap-1.5 text-stoneMuted">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                <span className="font-mono text-[10px] uppercase tracking-wider text-stoneDim">
                  Lessons
                </span>
              </div>
              <div className="mt-1.5 font-display text-3xl font-semibold leading-none tabular-nums text-ivory">
                {completedLessonsCount}
                <span className="font-sans text-sm font-normal text-stoneDim">
                  /{totalLessonsCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick manual practice log */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
          <span className="font-mono text-[11px] text-stoneDim">
            Quick log:
          </span>
          <div className="flex items-center gap-1.5">
            {[5, 10, 15].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onLogMinutes(mins)}
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-obsidian px-3 py-1 font-mono text-xs text-ivory transition-colors hover:border-spruce/70 hover:text-amberGlow active:scale-[0.97]"
              >
                <Plus className="h-3 w-3 text-spruce" />
                {mins}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cross-Device Sync Card (Phone + Tab S9 FE Plus) */}
      <form
        onSubmit={handleSubmitSync}
        className="flex flex-col justify-between rounded-3xl border border-hairline bg-charcoal p-5 sm:p-6"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {isNeon ? (
                <Cloud className="h-3.5 w-3.5 text-amberGlow" />
              ) : (
                <CloudOff className="h-3.5 w-3.5 text-stoneDim" />
              )}
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-spruce">
                Cross-Device Sync
              </span>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                isNeon
                  ? 'border-amberGlow/40 bg-amberGlow/10 text-amberGlow'
                  : 'border-hairline bg-obsidian text-stoneDim'
              }`}
            >
              {isNeon
                ? 'Neon Connected'
                : isLocalOnly
                  ? 'Local-only'
                  : 'Offline-first'}
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-stoneMuted">
            Use the same code on your phone and tablet to merge streaks,
            lessons, and song bookmarks. Always saved locally first.
          </p>

          <div className="mt-3.5 flex items-center gap-2">
            <input
              type="text"
              value={store.syncCode}
              onChange={(e) => onChangeSyncCode(normalizeSyncCode(e.target.value))}
              placeholder="UKI-4821"
              aria-label="Sync code"
              maxLength={24}
              className="w-full rounded-xl border border-hairline bg-obsidian px-3 py-2 font-mono text-xs tracking-wider text-ivory placeholder:text-stoneDim/60 focus:border-spruce/80 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleGenerate}
              className="shrink-0 rounded-xl border border-hairline bg-obsidian px-3 py-2 text-xs font-medium text-stoneMuted transition-colors hover:border-stoneDim hover:text-ivory"
            >
              New
            </button>
          </div>

          <div className="mt-2.5">
            {showPinInput || syncFeedback?.status === 'pin-required' ? (
              <div className="flex items-center gap-2">
                <KeyRound className="h-3.5 w-3.5 shrink-0 text-stoneDim" />
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="Optional 4–8 digit PIN"
                  aria-label="Optional sync PIN"
                  className="w-full rounded-xl border border-hairline bg-obsidian px-3 py-1.5 font-mono text-xs text-ivory placeholder:text-stoneDim/60 focus:border-spruce/80 focus:outline-none"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowPinInput(true)}
                className="inline-flex items-center gap-1.5 text-[11px] text-stoneDim transition-colors hover:text-stoneMuted"
              >
                <KeyRound className="h-3 w-3" />
                Add optional PIN
              </button>
            )}
          </div>

          {syncFeedback && (
            <p
              className={`mt-2.5 text-[11px] leading-relaxed ${
                syncFeedback.status === 'synced'
                  ? 'text-amberGlow'
                  : syncFeedback.status === 'error' ||
                      syncFeedback.status === 'pin-required'
                    ? 'text-spruce'
                    : 'text-stoneMuted'
              }`}
            >
              {syncFeedback.message}
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
          <span className="font-mono text-[11px] text-stoneDim">
            {formatLastSynced(store.lastSyncedAt)}
          </span>
          <button
            type="submit"
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 rounded-full bg-spruce px-4 py-1.5 text-xs font-medium text-obsidian transition-colors hover:bg-amberGlow disabled:opacity-60 active:scale-[0.98]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
              strokeWidth={2.2}
            />
            {isSyncing ? 'Syncing…' : 'Sync now'}
          </button>
        </div>
      </form>
    </section>
  );
}

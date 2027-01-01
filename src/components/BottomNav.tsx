import { useEffect } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { BookOpen, Grid2X2, Gauge, Music, SlidersHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type TabId = 'learn' | 'chords' | 'tuner' | 'tools' | 'songs';

export interface NavItem {
  id: TabId;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'chords', label: 'Chords', icon: Grid2X2 },
  { id: 'tuner', label: 'Tuner', icon: Gauge },
  { id: 'tools', label: 'Tools', icon: SlidersHorizontal },
  { id: 'songs', label: 'Songs', icon: Music },
];

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}

const SCRUB_DISTANCE_PX = 120;
const DOCK_EXPANDED_PX = 296;
const DOCK_COMPACT_PX = 210;

// Module-level persistence so compaction state survives tab switches cleanly.
let persistedCompactProgress = 0;

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeTab)
  );

  // Zero-latency scroll-scrubbed motion value (0 = expanded 296px, 1 = compact 210px)
  const compactProgress = useMotionValue(persistedCompactProgress);

  const dockWidth = useTransform(
    compactProgress,
    [0, 1],
    [DOCK_EXPANDED_PX, DOCK_COMPACT_PX]
  );
  const labelOpacity = useTransform(compactProgress, [0, 0.55], [1, 0]);
  const labelY = useTransform(compactProgress, [0, 0.6], [0, 5]);
  const iconY = useTransform(compactProgress, [0, 1], [0, 6]);
  const dockScale = useTransform(compactProgress, [0, 1], [1, 0.96]);

  useEffect(() => {
    let lastY = window.scrollY;

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastY;
      lastY = currentY;

      if (currentY <= 12) {
        persistedCompactProgress = 0;
        compactProgress.set(0);
        return;
      }

      // Scrub directly with finger/wheel movement (no sluggish spring lag)
      const next = Math.max(
        0,
        Math.min(1, persistedCompactProgress + delta / SCRUB_DISTANCE_PX)
      );
      if (next !== persistedCompactProgress) {
        persistedCompactProgress = next;
        compactProgress.set(next);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [compactProgress]);

  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <motion.div
        style={{ width: dockWidth, scale: dockScale }}
        className="pointer-events-auto relative flex h-[58px] items-center rounded-full border border-hairline bg-charcoal/95 p-1.5 shadow-dock backdrop-blur-xl will-change-transform sm:min-w-[340px]"
      >
        {/* Horizontal-only sliding active pill (zero vertical jump) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 overflow-hidden rounded-full"
        >
          <motion.span
            className="block h-full w-1/5 rounded-full bg-hairline/95 will-change-transform"
            initial={false}
            animate={{ x: `${activeIndex * 100}%` }}
            transition={{
              type: 'spring',
              stiffness: 460,
              damping: 36,
              mass: 0.75,
            }}
          />
        </div>

        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              aria-label={label}
              className={`relative z-10 flex h-full flex-1 flex-col items-center justify-center rounded-full transition-colors duration-150 ${
                active
                  ? 'text-amberGlow'
                  : 'text-stoneDim hover:text-stoneMuted'
              }`}
            >
              <motion.span
                style={{ y: iconY }}
                className="flex items-center justify-center will-change-transform"
              >
                <Icon
                  className="h-[18px] w-[18px]"
                  strokeWidth={active ? 2.15 : 1.75}
                />
              </motion.span>
              <motion.span
                style={{ opacity: labelOpacity, y: labelY }}
                className="mt-0.5 text-[10px] font-medium leading-none tracking-tight will-change-transform"
              >
                {label}
              </motion.span>
            </button>
          );
        })}
      </motion.div>
    </nav>
  );
}

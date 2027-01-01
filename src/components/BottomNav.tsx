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

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-1 rounded-full border border-hairline bg-charcoal/95 p-1.5 shadow-dock backdrop-blur-xl sm:max-w-lg">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-1 flex-col items-center justify-center gap-1 rounded-full px-2 py-2 text-[11px] font-medium transition-all duration-150 ${
                active
                  ? 'bg-hairline/90 text-amberGlow'
                  : 'text-stoneDim hover:text-stoneMuted'
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] transition-transform duration-150 ${
                  active ? 'scale-105' : ''
                }`}
                strokeWidth={active ? 2.1 : 1.7}
              />
              <span className="leading-none tracking-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

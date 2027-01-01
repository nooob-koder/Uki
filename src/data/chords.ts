export type ChordCategory = 'all' | 'major' | 'minor' | 'seventh';

export interface ChordDefinition {
  id: string;
  name: string;
  fullName: string;
  category: Exclude<ChordCategory, 'all'>;
  /** Fret numbers in G-C-E-A order (0 = open string) */
  frets: [number, number, number, number];
  /** Suggested finger numbers in G-C-E-A order (0 = open, 1 = index, 2 = middle, 3 = ring, 4 = pinky) */
  fingers: [number, number, number, number];
  difficulty: 'First day' | 'Beginner' | 'Essential';
  notes: [string, string, string, string];
  tip: string;
  /** Optional starting fret if shifted up the neck (default 1) */
  baseFret?: number;
}

export const STRING_NAMES = ['G', 'C', 'E', 'A'] as const;

export const OPEN_FREQUENCIES = [392.0, 261.63, 329.63, 440.0] as const;

export const CHORDS: ChordDefinition[] = [
  {
    id: 'C',
    name: 'C',
    fullName: 'C Major',
    category: 'major',
    frets: [0, 0, 0, 3],
    fingers: [0, 0, 0, 3],
    difficulty: 'First day',
    notes: ['G4', 'C4', 'E4', 'C5'],
    tip: 'Your home base. Use your ring finger so your other fingers hover ready for F and G7.',
  },
  {
    id: 'Am',
    name: 'Am',
    fullName: 'A Minor',
    category: 'minor',
    frets: [2, 0, 0, 0],
    fingers: [2, 0, 0, 0],
    difficulty: 'First day',
    notes: ['A4', 'C4', 'E4', 'A4'],
    tip: 'One finger on the top G string. Arch your middle finger so the open C string rings clearly.',
  },
  {
    id: 'F',
    name: 'F',
    fullName: 'F Major',
    category: 'major',
    frets: [2, 0, 1, 0],
    fingers: [2, 0, 1, 0],
    difficulty: 'First day',
    notes: ['A4', 'C4', 'F4', 'A4'],
    tip: 'Keep your middle finger anchored from Am, then drop your index finger on the E string.',
  },
  {
    id: 'G',
    name: 'G',
    fullName: 'G Major',
    category: 'major',
    frets: [0, 2, 3, 2],
    fingers: [0, 1, 3, 2],
    difficulty: 'Beginner',
    notes: ['G4', 'D4', 'G4', 'B4'],
    tip: 'Form a small triangle. Angle your knuckles slightly toward the headstock for clean clearance.',
  },
  {
    id: 'G7',
    name: 'G7',
    fullName: 'G Dominant 7th',
    category: 'seventh',
    frets: [0, 2, 1, 2],
    fingers: [0, 2, 1, 3],
    difficulty: 'Beginner',
    notes: ['G4', 'D4', 'F4', 'B4'],
    tip: 'Pivot from F by keeping your index finger on fret 1 of the E string and adding fingers 2 and 3.',
  },
  {
    id: 'Dm',
    name: 'Dm',
    fullName: 'D Minor',
    category: 'minor',
    frets: [2, 2, 1, 0],
    fingers: [2, 3, 1, 0],
    difficulty: 'Beginner',
    notes: ['A4', 'D4', 'F4', 'A4'],
    tip: 'Start with F, then tuck your ring finger right beneath your middle finger on the C string.',
  },
  {
    id: 'Em',
    name: 'Em',
    fullName: 'E Minor',
    category: 'minor',
    frets: [0, 4, 3, 2],
    fingers: [0, 3, 2, 1],
    difficulty: 'Essential',
    notes: ['G4', 'E4', 'G4', 'B4'],
    tip: 'Walk diagonally down the neck like a staircase. Rest your thumb lower behind fret 3.',
  },
  {
    id: 'A',
    name: 'A',
    fullName: 'A Major',
    category: 'major',
    frets: [2, 1, 0, 0],
    fingers: [2, 1, 0, 0],
    difficulty: 'Beginner',
    notes: ['A4', 'C#4', 'E4', 'A4'],
    tip: 'Bright and open. From Am, simply add your index finger to the 1st fret of the C string.',
  },
  {
    id: 'D',
    name: 'D',
    fullName: 'D Major',
    category: 'major',
    frets: [2, 2, 2, 0],
    fingers: [1, 2, 3, 0],
    difficulty: 'Essential',
    notes: ['A4', 'D4', 'F#4', 'A4'],
    tip: 'Stack three fingertips snugly behind the 2nd fret, leaving the bottom A string ringing open.',
  },
  {
    id: 'E7',
    name: 'E7',
    fullName: 'E Dominant 7th',
    category: 'seventh',
    frets: [1, 2, 0, 2],
    fingers: [1, 2, 0, 3],
    difficulty: 'Essential',
    notes: ['G#4', 'D4', 'E4', 'B4'],
    tip: 'A classic turnaround chord. Curve fingers 2 and 3 so the open E string stays unmuted.',
  },
];

export const CHORD_CATEGORIES: { id: ChordCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'major', label: 'Major' },
  { id: 'minor', label: 'Minor' },
  { id: 'seventh', label: '7th' },
];

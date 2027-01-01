export interface LessonStep {
  day: number;
  dayLabel: string;
  id: string;
  title: string;
  duration: string;
  summary: string;
  checklist: string[];
  practiceGoal: string;
  chords: string[];
  suggestedTab?: 'chords' | 'tuner' | 'songs';
}

export interface OngoingFocus {
  id: string;
  slotLabel: string;
  title: string;
  duration: string;
  summary: string;
  cue: string;
  suggestedTab: 'chords' | 'tuner' | 'songs';
  ctaLabel: string;
}

export const WEEK2_LOOP_FOCUSES: OngoingFocus[] = [
  {
    id: 'focus-mukhda-transpose',
    slotLabel: 'Focus 01',
    title: 'Anchor Mukhda + Transpose Check',
    duration: '8 min',
    summary:
      'Lock in one song opening and test transposing ±2 semitones until the melody sits comfortably in your voice.',
    cue: 'Play the mukhda twice in its home key, then shift once and match the shapes without peeking.',
    suggestedTab: 'songs',
    ctaLabel: 'Open Songs',
  },
  {
    id: 'focus-groove-control',
    slotLabel: 'Focus 02',
    title: '3/4 vs 4/4 Groove Control',
    duration: '8 min',
    summary:
      'Alternate between a waltz sway (D – U – U) and the relaxed Island Strum (D – D U – U D U) with even dynamics.',
    cue: 'Keep your wrist swinging like a pendulum so downbeats stay warm and unhurried.',
    suggestedTab: 'tuner',
    ctaLabel: 'Open Tuner',
  },
  {
    id: 'focus-f-g-em-transitions',
    slotLabel: 'Focus 03',
    title: 'Clean F ↔ G & Em Transitions',
    duration: '8 min',
    summary:
      'Build effortless muscle memory on trickier shapes by plucking each string after every switch.',
    cue: 'Land all fingertips together on beat 1—aim for zero buzz before adding speed.',
    suggestedTab: 'chords',
    ctaLabel: 'Open Chords',
  },
];

export const LESSONS: LessonStep[] = [
  {
    id: 'day-1-posture',
    day: 1,
    dayLabel: '1st Day',
    title: 'Holding & Posture',
    duration: '5 min',
    summary:
      'Let the ukulele rest naturally against your torso so your fretting hand never has to carry the neck.',
    checklist: [
      'Cradle the lower bout inside your strumming forearm against your ribs.',
      'Angle the headstock gently upward (around 30–40 degrees) for easy wrist comfort.',
      'Rest the pad of your left thumb behind the neck around fret 2—avoid gripping with your palm.',
      'Brush the strings lightly with the soft flesh of your thumb where the neck meets the body.',
    ],
    practiceGoal: 'Strum all four open strings slowly 10 times with a relaxed right wrist.',
    chords: [],
    suggestedTab: 'chords',
  },
  {
    id: 'day-2-tuning',
    day: 2,
    dayLabel: '2nd Day',
    title: 'Tuning G-C-E-A',
    duration: '5 min',
    summary:
      'Standard re-entrant tuning puts the high G on top, C in the middle-low, E above it, and A at the bottom.',
    checklist: [
      'Open the Tuner tab and tap each string button to hear the target pitch.',
      'Turn the tuning peg slowly upward from just below pitch until the needle centers in amber.',
      'Pluck with your thumb softly—hard plucks briefly bend nylon strings sharp.',
      'Check all four strings twice; nylon settles as tension evens out.',
    ],
    practiceGoal: 'Bring every string within ±4 cents of G4 · C4 · E4 · A4.',
    chords: [],
    suggestedTab: 'tuner',
  },
  {
    id: 'day-3-first-chords',
    day: 3,
    dayLabel: '3rd Day',
    title: 'First Chords: C, Am & F',
    duration: '10 min',
    summary:
      'Three essential shapes unlock dozens of folk and pop songs—and two of them share an anchor finger.',
    checklist: [
      'Press C with your ring finger on the 3rd fret of the bottom A string.',
      'Press Am with your middle finger on the 2nd fret of the top G string.',
      'Keep that middle finger planted on Am, then add your index finger on fret 1 of the E string to form F.',
      'Pluck each string one by one to check for buzzes or muted notes.',
    ],
    practiceGoal: 'Strum 4 steady beats on C → Am → F → C without stopping.',
    chords: ['C', 'Am', 'F'],
    suggestedTab: 'chords',
  },
  {
    id: 'day-4-g-and-transitions',
    day: 4,
    dayLabel: '4th Day',
    title: 'Adding G & Smooth Transitions',
    duration: '10 min',
    summary:
      'G is the classic triangle shape. Moving cleanly between C, G, Am, and F builds real musical fluency.',
    checklist: [
      'Place index on C fret 2, middle on A fret 2, and ring on E fret 3 to build G.',
      'Angle your knuckles slightly toward the headstock so your fingertips drop straight down.',
      'Look for the quiet moment between beats—lift slightly and land all fingers together.',
      'Start slowly: clean sound always beats fast switching.',
    ],
    practiceGoal: 'Count how many clean C ↔ G switches you can make in 60 seconds.',
    chords: ['C', 'G', 'Am', 'F'],
    suggestedTab: 'chords',
  },
  {
    id: 'day-5-strumming-groove',
    day: 5,
    dayLabel: '5th Day',
    title: 'First Strumming Groove',
    duration: '10 min',
    summary:
      'Keep your right hand moving down and up on every beat—the groove comes from choosing which strokes touch the strings.',
    checklist: [
      'Keep a steady count around 76–84 BPM in 4/4 time and tap your foot on each beat.',
      'Practice the relaxed Island Strum: D – D U – U D U.',
      'Use your index nail lightly on downstrokes and the pad on upstrokes.',
      'Stay looped on C → G → Am → F until your hand moves automatically.',
    ],
    practiceGoal: 'Play one full loop of Raabta or Pehla Nasha from the Songs tab.',
    chords: ['C', 'G7', 'F', 'Am'],
    suggestedTab: 'songs',
  },
];

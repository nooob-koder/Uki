export interface SongLineSegment {
  chord?: string;
  lyric: string;
}

export interface SongSection {
  label: string;
  lines: SongLineSegment[][];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  timeSignature: '4/4' | '3/4';
  bpm: number;
  key: string;
  difficulty: 'Beginner' | 'Easy';
  strumHint: string;
  sections: SongSection[];
}

export const SONGS: Song[] = [
  {
    id: 'amazing-grace',
    title: 'Amazing Grace',
    artist: 'Traditional · Public Domain',
    timeSignature: '3/4',
    bpm: 78,
    key: 'C',
    difficulty: 'Beginner',
    strumHint: 'D – D U – D U',
    sections: [
      {
        label: 'Verse 1',
        lines: [
          [
            { lyric: 'A-' },
            { chord: 'C', lyric: 'mazing grace, how ' },
            { chord: 'F', lyric: 'sweet the ' },
            { chord: 'C', lyric: 'sound' },
          ],
          [
            { lyric: 'That saved a wretch like ' },
            { chord: 'G7', lyric: 'me' },
          ],
          [
            { lyric: 'I ' },
            { chord: 'C', lyric: 'once was lost, but ' },
            { chord: 'F', lyric: 'now am ' },
            { chord: 'C', lyric: 'found' },
          ],
          [
            { lyric: 'Was blind, but ' },
            { chord: 'G7', lyric: 'now I ' },
            { chord: 'C', lyric: 'see' },
          ],
        ],
      },
      {
        label: 'Verse 2',
        lines: [
          [
            { lyric: "'Twas " },
            { chord: 'C', lyric: 'grace that taught my ' },
            { chord: 'F', lyric: 'heart to ' },
            { chord: 'C', lyric: 'fear' },
          ],
          [
            { lyric: 'And grace my fears re-' },
            { chord: 'G7', lyric: 'lieved' },
          ],
          [
            { lyric: 'How ' },
            { chord: 'C', lyric: 'precious did that ' },
            { chord: 'F', lyric: 'grace ap-' },
            { chord: 'C', lyric: 'pear' },
          ],
          [
            { lyric: 'The hour I ' },
            { chord: 'G7', lyric: 'first be-' },
            { chord: 'C', lyric: 'lieved' },
          ],
        ],
      },
    ],
  },
  {
    id: 'when-the-saints',
    title: 'When the Saints Go Marching In',
    artist: 'Traditional · Public Domain',
    timeSignature: '4/4',
    bpm: 112,
    key: 'C',
    difficulty: 'Beginner',
    strumHint: 'D – D U – U D U',
    sections: [
      {
        label: 'Chorus',
        lines: [
          [
            { lyric: 'Oh, when the ' },
            { chord: 'C', lyric: 'saints go marching in' },
          ],
          [
            { lyric: 'Oh, when the saints go marching ' },
            { chord: 'G7', lyric: 'in' },
          ],
          [
            { lyric: 'Oh Lord, I ' },
            { chord: 'C', lyric: 'want to be in that ' },
            { chord: 'F', lyric: 'number' },
          ],
          [
            { lyric: 'When the ' },
            { chord: 'C', lyric: 'saints go ' },
            { chord: 'G7', lyric: 'marching ' },
            { chord: 'C', lyric: 'in' },
          ],
        ],
      },
      {
        label: 'Verse',
        lines: [
          [
            { lyric: 'And when the ' },
            { chord: 'C', lyric: 'sun begins to shine' },
          ],
          [
            { lyric: 'And when the sun begins to ' },
            { chord: 'G7', lyric: 'shine' },
          ],
          [
            { lyric: 'Oh Lord, I ' },
            { chord: 'C', lyric: 'want to be in that ' },
            { chord: 'F', lyric: 'number' },
          ],
          [
            { lyric: 'When the ' },
            { chord: 'C', lyric: 'sun be-' },
            { chord: 'G7', lyric: 'gins to ' },
            { chord: 'C', lyric: 'shine' },
          ],
        ],
      },
    ],
  },
  {
    id: 'twinkle-twinkle',
    title: 'Twinkle, Twinkle, Little Star',
    artist: 'Traditional · Public Domain',
    timeSignature: '4/4',
    bpm: 92,
    key: 'C',
    difficulty: 'Beginner',
    strumHint: 'D – D – D – D',
    sections: [
      {
        label: 'Verse',
        lines: [
          [
            { chord: 'C', lyric: 'Twinkle, twinkle, ' },
            { chord: 'F', lyric: 'little ' },
            { chord: 'C', lyric: 'star' },
          ],
          [
            { chord: 'F', lyric: 'How I ' },
            { chord: 'C', lyric: 'wonder ' },
            { chord: 'G', lyric: 'what you ' },
            { chord: 'C', lyric: 'are' },
          ],
          [
            { chord: 'C', lyric: 'Up a-' },
            { chord: 'F', lyric: 'bove the ' },
            { chord: 'C', lyric: 'world so ' },
            { chord: 'G', lyric: 'high' },
          ],
          [
            { chord: 'C', lyric: 'Like a ' },
            { chord: 'F', lyric: 'diamond ' },
            { chord: 'C', lyric: 'in the ' },
            { chord: 'G', lyric: 'sky' },
          ],
          [
            { chord: 'C', lyric: 'Twinkle, twinkle, ' },
            { chord: 'F', lyric: 'little ' },
            { chord: 'C', lyric: 'star' },
          ],
          [
            { chord: 'F', lyric: 'How I ' },
            { chord: 'C', lyric: 'wonder ' },
            { chord: 'G', lyric: 'what you ' },
            { chord: 'C', lyric: 'are' },
          ],
        ],
      },
    ],
  },
  {
    id: 'clementine',
    title: 'Oh My Darling, Clementine',
    artist: 'Traditional · Public Domain',
    timeSignature: '3/4',
    bpm: 100,
    key: 'C',
    difficulty: 'Easy',
    strumHint: 'D – D U – D U',
    sections: [
      {
        label: 'Verse',
        lines: [
          [
            { lyric: 'In a ' },
            { chord: 'C', lyric: 'cavern, in a canyon' },
          ],
          [
            { lyric: 'Excavating for a ' },
            { chord: 'G7', lyric: 'mine' },
          ],
          [
            { lyric: 'Dwelt a miner, forty-' },
            { chord: 'C', lyric: 'niner' },
          ],
          [
            { lyric: 'And his ' },
            { chord: 'G7', lyric: 'daughter Clemen-' },
            { chord: 'C', lyric: 'tine' },
          ],
        ],
      },
      {
        label: 'Chorus',
        lines: [
          [
            { lyric: 'Oh my ' },
            { chord: 'C', lyric: 'darling, oh my darling' },
          ],
          [
            { lyric: 'Oh my darling, Clemen-' },
            { chord: 'G7', lyric: 'tine' },
          ],
          [
            { lyric: 'Thou art lost and gone for-' },
            { chord: 'C', lyric: 'ever' },
          ],
          [
            { lyric: 'Dreadful ' },
            { chord: 'G7', lyric: 'sorry, Clemen-' },
            { chord: 'C', lyric: 'tine' },
          ],
        ],
      },
    ],
  },
];

const CHROMATIC_SHARP = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

const FLAT_TO_SHARP: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

export function transposeChord(chord: string, semitones: number): string {
  if (semitones === 0) return chord;
  const match = chord.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return chord;

  const rawRoot = match[1];
  const suffix = match[2];
  const normalizedRoot = FLAT_TO_SHARP[rawRoot] ?? rawRoot;
  const index = CHROMATIC_SHARP.indexOf(
    normalizedRoot as (typeof CHROMATIC_SHARP)[number]
  );
  if (index === -1) return chord;

  const nextIndex = (index + semitones + 120) % 12;
  return `${CHROMATIC_SHARP[nextIndex]}${suffix}`;
}

export function getUniqueChords(song: Song, semitones: number): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  song.sections.forEach((section) => {
    section.lines.forEach((line) => {
      line.forEach((segment) => {
        if (!segment.chord) return;
        const transposed = transposeChord(segment.chord, semitones);
        if (!seen.has(transposed)) {
          seen.add(transposed);
          ordered.push(transposed);
        }
      });
    });
  });
  return ordered;
}

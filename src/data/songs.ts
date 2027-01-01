export interface SongLineSegment {
  chord?: string;
  lyric: string;
}

export interface SongSection {
  label: string;
  sargam?: string;
  lines: SongLineSegment[][];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  era: 'Classic' | '90s' | 'Indie / Modern';
  timeSignature: '4/4' | '3/4';
  bpm: number;
  key: string;
  difficulty: 'Beginner' | 'Easy';
  strumHint: string;
  sections: SongSection[];
}

export const SONGS: Song[] = [
  {
    id: 'lag-ja-gale',
    title: 'Lag Ja Gale',
    artist: 'Lata Mangeshkar · Madan Mohan',
    era: 'Classic',
    timeSignature: '3/4',
    bpm: 72,
    key: 'C',
    difficulty: 'Beginner',
    strumHint: 'D – D U – D U',
    sections: [
      {
        label: 'Mukhda',
        sargam: 'Sa · Ga · Ma · Pa · Dha · Pa · Ma · Ga',
        lines: [
          [
            { chord: 'C', lyric: 'Lag ja gale ke ' },
            { chord: 'Am', lyric: 'phir yeh haseen ' },
            { chord: 'Dm', lyric: 'raat ho na ' },
            { chord: 'G', lyric: 'ho' },
          ],
          [
            { chord: 'C', lyric: 'Shayad phir is ' },
            { chord: 'Am', lyric: 'janam mein mula-' },
            { chord: 'F', lyric: 'qaat ho na ' },
            { chord: 'G7', lyric: 'ho' },
          ],
          [
            { chord: 'C', lyric: 'Hum ko mili hai ' },
            { chord: 'F', lyric: 'aaj yeh ghadi-' },
            { chord: 'G', lyric: 'yaan naseeb ' },
            { chord: 'C', lyric: 'se' },
          ],
          [
            { chord: 'C', lyric: 'Jee bhar ke dekh ' },
            { chord: 'Am', lyric: 'lijiye hum-' },
            { chord: 'F', lyric: 'ko qareeb ' },
            { chord: 'G', lyric: 'se' },
          ],
        ],
      },
      {
        label: 'Antara',
        lines: [
          [
            { chord: 'C', lyric: 'Phir aap ke na-' },
            { chord: 'Am', lyric: 'seeb mein yeh ' },
            { chord: 'Dm', lyric: 'baat ho na ' },
            { chord: 'G', lyric: 'ho' },
          ],
          [
            { chord: 'C', lyric: 'Shayad phir is ' },
            { chord: 'Am', lyric: 'janam mein mula-' },
            { chord: 'F', lyric: 'qaat ho na ' },
            { chord: 'C', lyric: 'ho' },
          ],
        ],
      },
    ],
  },
  {
    id: 'pehla-nasha',
    title: 'Pehla Nasha',
    artist: 'Udit Narayan & Sadhana Sargam',
    era: '90s',
    timeSignature: '4/4',
    bpm: 82,
    key: 'C',
    difficulty: 'Beginner',
    strumHint: 'D – D U – U D U',
    sections: [
      {
        label: 'Mukhda',
        sargam: 'Sa · Re · Ga · Pa · Ma · Ga · Re · Sa',
        lines: [
          [
            { chord: 'C', lyric: 'Pehla nasha, pehla khumar' },
          ],
          [
            { chord: 'Am', lyric: 'Naya pyaar hai, naya intezar' },
          ],
          [
            { chord: 'F', lyric: 'Kar loon main kya apna haal' },
          ],
          [
            { chord: 'G', lyric: 'Aye dil-e-bekarar' },
          ],
          [
            { chord: 'C', lyric: 'Mere dil-e-be-' },
            { chord: 'G', lyric: 'karar, tu hi ba-' },
            { chord: 'C', lyric: 'ta' },
          ],
        ],
      },
      {
        label: 'Antara',
        lines: [
          [
            { chord: 'C', lyric: 'Udta hi phiroon in ' },
            { chord: 'Am', lyric: 'hawaon mein kahin' },
          ],
          [
            { chord: 'F', lyric: 'Ya main jhool jaoon in ' },
            { chord: 'G', lyric: 'ghataon mein kahin' },
          ],
          [
            { chord: 'Em', lyric: 'Ek kar doon aasman aur ' },
            { chord: 'Am', lyric: 'zameen' },
          ],
          [
            { chord: 'Dm', lyric: 'Kaho yaaron kya karoon, kya na-' },
            { chord: 'G', lyric: 'hin' },
          ],
        ],
      },
    ],
  },
  {
    id: 'kahin-door',
    title: 'Kahin Door Jab Din Dhal Jaye',
    artist: 'Mukesh · Salil Chowdhury',
    era: 'Classic',
    timeSignature: '4/4',
    bpm: 78,
    key: 'C',
    difficulty: 'Easy',
    strumHint: 'D – D U – U D U',
    sections: [
      {
        label: 'Mukhda',
        sargam: 'Pa · Dha · Sa · Re · Ga · Re · Sa',
        lines: [
          [
            { chord: 'C', lyric: 'Kahin door jab din dhal ' },
            { chord: 'Am', lyric: 'jaye' },
          ],
          [
            { chord: 'F', lyric: 'Saanjh ki dulhan badan chu-' },
            { chord: 'G', lyric: 'raye chupke ' },
            { chord: 'C', lyric: 'se' },
          ],
          [
            { chord: 'C', lyric: 'Aaye mere khayalon mein ' },
            { chord: 'Am', lyric: 'koi' },
          ],
          [
            { chord: 'Dm', lyric: 'Kabhi yuhi dil mein sama ' },
            { chord: 'G', lyric: 'jaye chupke ' },
            { chord: 'C', lyric: 'se' },
          ],
        ],
      },
      {
        label: 'Antara',
        lines: [
          [
            { chord: 'C', lyric: 'Kabhi yuhi jab ' },
            { chord: 'Em', lyric: 'hui bo-' },
            { chord: 'F', lyric: 'jhal saansein' },
          ],
          [
            { chord: 'G', lyric: 'Bhar aayi baithe baithe ' },
            { chord: 'C', lyric: 'jab yuhi aankhein' },
          ],
          [
            { chord: 'Am', lyric: 'Tabhi machal ke pyaar se ' },
            { chord: 'Dm', lyric: 'chal ke' },
          ],
          [
            { chord: 'F', lyric: 'Chhuye koi mujhe par nazar na ' },
            { chord: 'G', lyric: 'aaye' },
          ],
        ],
      },
    ],
  },
  {
    id: 'tum-hi-ho',
    title: 'Tum Hi Ho',
    artist: 'Arijit Singh · Mithoon',
    era: 'Indie / Modern',
    timeSignature: '4/4',
    bpm: 80,
    key: 'Am',
    difficulty: 'Easy',
    strumHint: 'D – D U – U D U',
    sections: [
      {
        label: 'Mukhda',
        sargam: 'Ma · Pa · Dha · Ma · Pa · Ga · Re',
        lines: [
          [
            { chord: 'Am', lyric: 'Hum tere bin ab ' },
            { chord: 'F', lyric: 'reh nahi sakte' },
          ],
          [
            { chord: 'Dm', lyric: 'Tere bina kya wa-' },
            { chord: 'G', lyric: 'jood mera' },
          ],
          [
            { chord: 'Am', lyric: 'Tujhse juda gar ' },
            { chord: 'F', lyric: 'ho jayenge' },
          ],
          [
            { chord: 'Dm', lyric: 'Toh khud se hi ho ' },
            { chord: 'G', lyric: 'jayenge juda' },
          ],
        ],
      },
      {
        label: 'Chorus',
        lines: [
          [
            { chord: 'Am', lyric: 'Kyunki tum hi ' },
            { chord: 'F', lyric: 'ho, ab tum hi ' },
            { chord: 'G', lyric: 'ho' },
          ],
          [
            { chord: 'Em', lyric: 'Zindagi ab ' },
            { chord: 'Am', lyric: 'tum hi ho' },
          ],
          [
            { chord: 'Dm', lyric: 'Chain bhi, mera ' },
            { chord: 'F', lyric: 'dard bhi' },
          ],
          [
            { chord: 'G', lyric: 'Meri aashiqui ab ' },
            { chord: 'Am', lyric: 'tum hi ho' },
          ],
        ],
      },
    ],
  },
  {
    id: 'raabta',
    title: 'Raabta',
    artist: 'Arijit Singh · Pritam',
    era: 'Indie / Modern',
    timeSignature: '4/4',
    bpm: 92,
    key: 'C',
    difficulty: 'Beginner',
    strumHint: 'D – D U – U D U',
    sections: [
      {
        label: 'Mukhda',
        sargam: 'Ga · Ma · Pa · Sa · Re · Ga · Ma',
        lines: [
          [
            { chord: 'C', lyric: 'Kehte hain khuda ne is jahaan mein sabhi ke liye' },
          ],
          [
            { chord: 'Am', lyric: 'Kisi na kisi ko hai banaya har kisi ke liye' },
          ],
          [
            { chord: 'F', lyric: 'Tera milna hai uss rab ka ishaara maano' },
          ],
          [
            { chord: 'G', lyric: 'Mujhko banaya tere jaise hi kisi ke liye' },
          ],
        ],
      },
      {
        label: 'Chorus',
        lines: [
          [
            { chord: 'C', lyric: 'Kuch toh hai tujhse ' },
            { chord: 'Em', lyric: 'raabta' },
          ],
          [
            { chord: 'F', lyric: 'Kuch toh hai tujhse ' },
            { chord: 'G', lyric: 'raabta' },
          ],
          [
            { chord: 'Am', lyric: 'Kaise hum jaane humein ' },
            { chord: 'F', lyric: 'kya pata' },
          ],
          [
            { chord: 'G', lyric: 'Kuch toh hai tujhse ' },
            { chord: 'C', lyric: 'raabta' },
          ],
        ],
      },
    ],
  },
  {
    id: 'tujh-mein-rab',
    title: 'Tujh Mein Rab Dikhta Hai',
    artist: 'Roop Kumar Rathod · Salim-Sulaiman',
    era: 'Indie / Modern',
    timeSignature: '4/4',
    bpm: 86,
    key: 'C',
    difficulty: 'Beginner',
    strumHint: 'D – D U – U D U',
    sections: [
      {
        label: 'Mukhda',
        sargam: 'Sa · Re · Ga · Ga · Ma · Ga · Re',
        lines: [
          [
            { chord: 'C', lyric: 'Tu hi toh jannat meri, ' },
            { chord: 'G', lyric: 'tu hi mera junoon' },
          ],
          [
            { chord: 'Am', lyric: 'Tu hi toh mannat meri, ' },
            { chord: 'F', lyric: 'tu hi rooh ka sukoon' },
          ],
          [
            { chord: 'C', lyric: 'Tu hi ankhiyon ki thandak, ' },
            { chord: 'G', lyric: 'tu hi dil ki dastak' },
          ],
          [
            { chord: 'Am', lyric: 'Aur kuch na jaanoon ' },
            { chord: 'F', lyric: 'bas itna hi jaanoon' },
          ],
        ],
      },
      {
        label: 'Chorus',
        lines: [
          [
            { chord: 'C', lyric: 'Tujh mein rab dikhta ' },
            { chord: 'G', lyric: 'hai' },
          ],
          [
            { chord: 'Am', lyric: 'Yaara main kya ' },
            { chord: 'F', lyric: 'karoon' },
          ],
          [
            { chord: 'C', lyric: 'Sajde sar jhukta ' },
            { chord: 'G', lyric: 'hai' },
          ],
          [
            { chord: 'Am', lyric: 'Yaara main kya ' },
            { chord: 'F', lyric: 'karoon' },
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

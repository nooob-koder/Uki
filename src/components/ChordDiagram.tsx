import { ChordDefinition, STRING_NAMES } from '../data/chords';

interface ChordDiagramProps {
  chord: ChordDefinition;
  size?: 'compact' | 'large';
  showFingers?: boolean;
  onStringPress?: (stringIndex: number, fret: number) => void;
  activeString?: number | null;
}

export function ChordDiagram({
  chord,
  size = 'compact',
  showFingers = true,
  onStringPress,
  activeString = null,
}: ChordDiagramProps) {
  const isLarge = size === 'large';
  const width = isLarge ? 228 : 132;
  const height = isLarge ? 256 : 152;
  const leftPad = isLarge ? 42 : 24;
  const rightPad = isLarge ? 30 : 18;
  const topPad = isLarge ? 46 : 30;
  const bottomPad = isLarge ? 34 : 22;

  const fretCount = 4;
  const gridW = width - leftPad - rightPad;
  const gridH = height - topPad - bottomPad;
  const stringGap = gridW / 3;
  const fretGap = gridH / fretCount;

  const maxFret = Math.max(...chord.frets);
  const nonZeroFrets = chord.frets.filter((f) => f > 0);
  const baseFret =
    chord.baseFret ?? (maxFret > 4 && nonZeroFrets.length > 0 ? Math.min(...nonZeroFrets) : 1);

  const stringStrokeWidths = isLarge ? [1.6, 2.2, 1.9, 1.4] : [1.1, 1.5, 1.3, 1.0];
  const dotRadius = isLarge ? 13 : 8.5;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full select-none overflow-visible"
      role="img"
      aria-label={`${chord.fullName} ukulele chord diagram, frets ${chord.frets.join('-')}`}
    >
      {/* Fret position indicator on the left when shifted */}
      {baseFret > 1 && (
        <text
          x={leftPad - (isLarge ? 14 : 9)}
          y={topPad + fretGap * 0.5 + (isLarge ? 4 : 3)}
          textAnchor="end"
          fill="#A8A29E"
          fontSize={isLarge ? 12 : 9}
          fontFamily="JetBrains Mono, monospace"
        >
          {baseFret}fr
        </text>
      )}

      {/* Subtle fret numbers along the left side for large view */}
      {isLarge &&
        Array.from({ length: fretCount }).map((_, i) => {
          const fretNum = baseFret + i;
          return (
            <text
              key={`fret-label-${fretNum}`}
              x={leftPad - 14}
              y={topPad + i * fretGap + fretGap * 0.5 + 4}
              textAnchor="end"
              fill="#57534E"
              fontSize={10}
              fontFamily="JetBrains Mono, monospace"
            >
              {fretNum}
            </text>
          );
        })}

      {/* Open string markers above nut */}
      {chord.frets.map((fret, stringIdx) => {
        const x = leftPad + stringIdx * stringGap;
        const isOpen = fret === 0;
        const isActive = activeString === stringIdx;
        if (!isOpen) return null;
        return (
          <circle
            key={`open-${stringIdx}`}
            cx={x}
            cy={topPad - (isLarge ? 14 : 10)}
            r={isLarge ? 4.5 : 3.2}
            fill="none"
            stroke={isActive ? '#F59E0B' : '#A8A29E'}
            strokeWidth={isLarge ? 1.8 : 1.4}
          />
        );
      })}

      {/* Nut bar */}
      <line
        x1={leftPad - (isLarge ? 2 : 1)}
        y1={topPad}
        x2={leftPad + gridW + (isLarge ? 2 : 1)}
        y2={topPad}
        stroke={baseFret === 1 ? '#D6D3D1' : '#44403C'}
        strokeWidth={baseFret === 1 ? (isLarge ? 5 : 3.2) : isLarge ? 1.5 : 1}
        strokeLinecap="round"
      />

      {/* Horizontal frets */}
      {Array.from({ length: fretCount }).map((_, i) => {
        const y = topPad + (i + 1) * fretGap;
        return (
          <line
            key={`fret-${i}`}
            x1={leftPad}
            y1={y}
            x2={leftPad + gridW}
            y2={y}
            stroke="#292524"
            strokeWidth={isLarge ? 1.5 : 1}
          />
        );
      })}

      {/* Vertical strings (G-C-E-A) */}
      {STRING_NAMES.map((name, stringIdx) => {
        const x = leftPad + stringIdx * stringGap;
        const isActive = activeString === stringIdx;
        return (
          <g key={`string-${name}`}>
            <line
              x1={x}
              y1={topPad}
              x2={x}
              y2={topPad + gridH}
              stroke={isActive ? '#F59E0B' : '#57534E'}
              strokeOpacity={isActive ? 1 : 0.85}
              strokeWidth={isActive ? stringStrokeWidths[stringIdx] + 0.8 : stringStrokeWidths[stringIdx]}
              className="transition-colors duration-150"
            />
            {/* String name label */}
            <text
              x={x}
              y={topPad + gridH + (isLarge ? 22 : 15)}
              textAnchor="middle"
              fill={isActive ? '#F59E0B' : '#78716C'}
              fontSize={isLarge ? 11.5 : 9}
              fontFamily="JetBrains Mono, monospace"
              fontWeight={isActive ? 600 : 500}
            >
              {name}
            </text>
          </g>
        );
      })}

      {/* Finger position dots */}
      {chord.frets.map((fret, stringIdx) => {
        if (fret <= 0) return null;
        const relativeFret = fret - baseFret + 1;
        if (relativeFret < 1 || relativeFret > fretCount) return null;
        const x = leftPad + stringIdx * stringGap;
        const y = topPad + (relativeFret - 0.5) * fretGap;
        const finger = chord.fingers[stringIdx];
        const isActive = activeString === stringIdx;

        return (
          <g key={`dot-${stringIdx}`}>
            {isActive && (
              <circle
                cx={x}
                cy={y}
                r={dotRadius + 5}
                fill="#F59E0B"
                fillOpacity={0.22}
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={dotRadius}
              fill={isActive ? '#F59E0B' : '#D97706'}
              stroke="#0C0A09"
              strokeWidth={isLarge ? 2 : 1.2}
            />
            {showFingers && finger > 0 && (
              <text
                x={x}
                y={y + (isLarge ? 4.2 : 3.2)}
                textAnchor="middle"
                fill="#0C0A09"
                fontSize={isLarge ? 12 : 8.5}
                fontWeight={700}
                fontFamily="Instrument Sans, sans-serif"
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}

      {/* Optional invisible hit zones to pluck individual strings */}
      {onStringPress &&
        STRING_NAMES.map((name, stringIdx) => {
          const x = leftPad + stringIdx * stringGap;
          const hitWidth = stringGap;
          return (
            <rect
              key={`hit-${name}`}
              x={x - hitWidth / 2}
              y={topPad - 22}
              width={hitWidth}
              height={gridH + 46}
              fill="transparent"
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onStringPress(stringIdx, chord.frets[stringIdx]);
              }}
            />
          );
        })}
    </svg>
  );
}

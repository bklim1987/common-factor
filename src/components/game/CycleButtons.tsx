import { ChevronUp, ChevronDown } from 'lucide-react';
import type { PuzzleNumber, Placements, Position, Difficulty } from '../../types/game';

const BASIC_ALL: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const BASIC_UNIQUE: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const ADVANCED_ALL: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];
const ADVANCED_UNIQUE: PuzzleNumber[] = [1, 5, 7, 11, 13];

interface CycleButtonsProps {
  position: Position;
  placements: Placements;
  locked: boolean;
  accentColor: string;
  difficulty?: Difficulty;
  onPlace: (position: Position, num: PuzzleNumber | null) => void;
  onRemoveMultiplier?: (position: Position) => void;
  horizontal?: boolean;
}

export default function CycleButtons({
  position,
  placements,
  locked,
  accentColor,
  difficulty = 'basic',
  onPlace,
  onRemoveMultiplier,
  horizontal = false,
}: CycleButtonsProps) {
  const allNumbers = difficulty === 'advanced' ? ADVANCED_ALL : BASIC_ALL;
  const uniqueNumbers = difficulty === 'advanced' ? ADVANCED_UNIQUE : BASIC_UNIQUE;

  const currentValue = placements[position] ?? null;

  const otherPlacedCounts = new Map<PuzzleNumber, number>();
  for (const [pos, val] of Object.entries(placements)) {
    if (pos !== position && val != null) {
      otherPlacedCounts.set(val as PuzzleNumber, (otherPlacedCounts.get(val as PuzzleNumber) ?? 0) + 1);
    }
  }

  const available: PuzzleNumber[] = uniqueNumbers.filter((n) => {
    const total = allNumbers.filter((x) => x === n).length;
    const usedElsewhere = otherPlacedCounts.get(n) ?? 0;
    return total - usedElsewhere > 0;
  });

  const cycle = (direction: 1 | -1) => {
    if (locked || available.length === 0) return;

    if (currentValue === null) {
      onPlace(position, direction === 1 ? available[0] : available[available.length - 1]);
      return;
    }

    const currentIdx = available.indexOf(currentValue as PuzzleNumber);
    if (currentIdx === -1) {
      onRemoveMultiplier?.(position);
      onPlace(position, available[0]);
      return;
    }

    const nextIdx = currentIdx + direction;
    if (nextIdx < 0 || nextIdx >= available.length) {
      onRemoveMultiplier?.(position);
      onPlace(position, null);
    } else {
      onRemoveMultiplier?.(position);
      onPlace(position, available[nextIdx]);
    }
  };

  if (horizontal) {
    return (
      <div className="flex flex-col items-center gap-[76px]">
        <button
          onClick={() => cycle(1)}
          disabled={locked}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/30 transition-colors disabled:opacity-30 pointer-events-auto"
          style={{ color: accentColor }}
        >
          <ChevronUp size={18} />
        </button>
        <button
          onClick={() => cycle(-1)}
          disabled={locked}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/30 transition-colors disabled:opacity-30 pointer-events-auto"
          style={{ color: accentColor }}
        >
          <ChevronDown size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        onClick={() => cycle(1)}
        disabled={locked}
        className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/30 transition-colors disabled:opacity-30 pointer-events-auto"
        style={{ color: accentColor }}
      >
        <ChevronUp size={18} />
      </button>
      <button
        onClick={() => cycle(-1)}
        disabled={locked}
        className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/30 transition-colors disabled:opacity-30 pointer-events-auto"
        style={{ color: accentColor }}
      >
        <ChevronDown size={18} />
      </button>
    </div>
  );
}

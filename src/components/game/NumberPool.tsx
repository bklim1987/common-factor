import type { PuzzleNumber, Placements, Difficulty } from '../../types/game';

const BASIC_POOL: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const ADVANCED_POOL: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];

interface NumberPoolProps {
  placements: Placements;
  locked: boolean;
  accentColor: string;
  difficulty?: Difficulty;
  onDragStart: (num: PuzzleNumber, e: React.DragEvent) => void;
  onNumberClick: (num: PuzzleNumber) => void;
  onTouchStartNumber: (num: PuzzleNumber, e: React.TouchEvent) => void;
  onTouchStartNumberTap?: (num: PuzzleNumber, e: React.TouchEvent) => void;
}

export default function NumberPool({
  placements,
  locked,
  accentColor,
  difficulty = 'basic',
  onDragStart,
  onNumberClick,
  onTouchStartNumber,
  onTouchStartNumberTap,
}: NumberPoolProps) {
  const poolNumbers = difficulty === 'advanced' ? ADVANCED_POOL : BASIC_POOL;

  const placedValues = Object.values(placements).filter((v) => v != null) as PuzzleNumber[];
  const placedCounts = new Map<PuzzleNumber, number>();
  for (const v of placedValues) {
    placedCounts.set(v, (placedCounts.get(v) ?? 0) + 1);
  }

  const usedCountPerValue = new Map<PuzzleNumber, number>();

  return (
    <div className="flex gap-2 justify-center flex-wrap">
      {poolNumbers.map((num, idx) => {
        const usedSoFar = usedCountPerValue.get(num) ?? 0;
        const totalPlaced = placedCounts.get(num) ?? 0;
        const used = usedSoFar < totalPlaced;
        usedCountPerValue.set(num, usedSoFar + 1);

        return (
          <button
            key={idx}
            disabled={locked || used}
            draggable={!locked && !used}
            onDragStart={(e) => {
              if (!locked && !used) {
                e.dataTransfer.setData('number', String(num));
                e.dataTransfer.setData('source', 'pool');
                onDragStart(num, e);
              }
            }}
            onClick={() => !locked && !used && onNumberClick(num)}
            onTouchStart={(e) => {
              if (locked || used) return;
              onTouchStartNumber(num, e);
              if (onTouchStartNumberTap) onTouchStartNumberTap(num, e);
            }}
            className="w-12 h-12 rounded-lg text-lg font-bold transition-all duration-200 border-2 flex items-center justify-center"
            style={{
              background: used ? '#e5e7eb' : `linear-gradient(135deg, ${accentColor}90 0%, ${accentColor} 50%, ${accentColor}90 100%)`,
              borderColor: used ? '#d1d5db' : accentColor,
              color: used ? '#9ca3af' : '#ffffff',
              opacity: used ? 0.5 : 1,
              cursor: locked || used ? 'default' : 'grab',
              boxShadow: used
                ? 'none'
                : `0 0 6px ${accentColor}60, 0 0 12px ${accentColor}30, inset 0 1px 2px ${accentColor}20`,
            }}
          >
            {num}
          </button>
        );
      })}
    </div>
  );
}

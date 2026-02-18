import { NUMBERS, type PuzzleNumber, type Placements } from '../../types/game';

interface NumberPoolProps {
  placements: Placements;
  locked: boolean;
  accentColor: string;
  onDragStart: (num: PuzzleNumber, e: React.DragEvent) => void;
  onNumberClick: (num: PuzzleNumber) => void;
  onTouchStartNumber: (num: PuzzleNumber, e: React.TouchEvent) => void;
}

export default function NumberPool({
  placements,
  locked,
  accentColor,
  onDragStart,
  onNumberClick,
  onTouchStartNumber,
}: NumberPoolProps) {
  const usedNumbers = new Set(Object.values(placements));

  return (
    <div className="flex gap-2 justify-center flex-wrap">
      {NUMBERS.map((num) => {
        const used = usedNumbers.has(num);
        return (
          <button
            key={num}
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
            onTouchStart={(e) => !locked && !used && onTouchStartNumber(num, e)}
            className="w-12 h-12 rounded-lg text-lg font-bold transition-all duration-200 border-2 flex items-center justify-center"
            style={{
              backgroundColor: used ? '#e5e7eb' : accentColor,
              borderColor: used ? '#d1d5db' : accentColor,
              color: used ? '#9ca3af' : '#ffffff',
              opacity: used ? 0.5 : 1,
              cursor: locked || used ? 'default' : 'grab',
            }}
          >
            {num}
          </button>
        );
      })}
    </div>
  );
}

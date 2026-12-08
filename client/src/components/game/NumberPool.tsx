import type { PuzzleNumber, Placements, Difficulty } from '../../types/game';

const BASIC_POOL: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const ADVANCED_POOL: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];

interface NumberPoolProps {
  placements: Placements;
  locked: boolean;
  accentColor: string;
  difficulty?: Difficulty;
  activeNumber?: PuzzleNumber | null;
  onDragStart: (num: PuzzleNumber, e: React.DragEvent) => void;
  onNumberClick: (num: PuzzleNumber) => void;
  onTouchStartNumber: (num: PuzzleNumber, e: React.TouchEvent) => void;
  onTouchStartNumberTap?: (num: PuzzleNumber, e: React.TouchEvent) => void;
  onMouseDownNumber?: (num: PuzzleNumber, e: React.MouseEvent) => void;
  onMouseDownNumberTap?: (num: PuzzleNumber, e: React.MouseEvent) => void;
}

export default function NumberPool({
  placements,
  locked,
  accentColor,
  difficulty = 'basic',
  activeNumber = null,
  onDragStart,
  onNumberClick,
  onTouchStartNumber,
  onTouchStartNumberTap,
  onMouseDownNumber,
  onMouseDownNumberTap,
}: NumberPoolProps) {
  const poolNumbers = difficulty === 'advanced' ? ADVANCED_POOL : BASIC_POOL;

  const placedValues = Object.values(placements).filter((v) => v != null) as PuzzleNumber[];
  const placedCounts = new Map<PuzzleNumber, number>();
  for (const v of placedValues) {
    placedCounts.set(v, (placedCounts.get(v) ?? 0) + 1);
  }

  const usedCountPerValue = new Map<PuzzleNumber, number>();
  let foundActiveIndex = -1;

  return (
    <div className="flex gap-2 justify-center flex-wrap">
      {poolNumbers.map((num, idx) => {
        const usedSoFar = usedCountPerValue.get(num) ?? 0;
        const totalPlaced = placedCounts.get(num) ?? 0;
        const used = usedSoFar < totalPlaced;
        usedCountPerValue.set(num, usedSoFar + 1);

        const isActive = !used && activeNumber === num && foundActiveIndex === -1;
        if (isActive) foundActiveIndex = idx;

        return (
          <button
            key={idx}
            disabled={locked || used}
            draggable={!locked && !used}
            onDragStart={(e) => {
              if (!locked && !used) {
                e.dataTransfer.setData('number', String(num));
                e.dataTransfer.setData('source', 'pool');
                const ghost = document.createElement('div');
                ghost.style.cssText = `
                  position: fixed; top: -1000px; left: -1000px;
                  width: 56px; height: 56px; border-radius: 50%;
                  display: flex; align-items: center; justify-content: center;
                  background-color: ${accentColor};
                  color: #ffffff; font-weight: bold; font-size: 20px;
                  opacity: 0.85; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                `;
                ghost.textContent = String(num);
                document.body.appendChild(ghost);
                e.dataTransfer.setDragImage(ghost, 28, 28);
                requestAnimationFrame(() => document.body.removeChild(ghost));
                onDragStart(num, e);
              }
            }}
            onClick={() => !locked && !used && !onMouseDownNumberTap && onNumberClick(num)}
            onTouchStart={(e) => {
              if (locked || used) return;
              onTouchStartNumber(num, e);
              if (onTouchStartNumberTap) onTouchStartNumberTap(num, e);
            }}
            onMouseDown={(e) => {
              if (locked || used) return;
              if (onMouseDownNumber) onMouseDownNumber(num, e);
              if (onMouseDownNumberTap) onMouseDownNumberTap(num, e);
            }}
            className="w-12 h-12 rounded-lg text-lg font-bold transition-all duration-200 border-2 flex items-center justify-center"
            style={{
              background: used ? '#111a2e' : `linear-gradient(135deg, ${accentColor}90 0%, ${accentColor} 50%, ${accentColor}90 100%)`,
              borderColor: used ? 'rgba(148,163,184,0.22)' : accentColor,
              color: used ? '#64748b' : '#ffffff',
              textShadow: used ? 'none' : '0 1px 2px rgba(0,0,0,0.45)',
              opacity: used ? 0.5 : 1,
              cursor: locked || used ? 'default' : 'grab',
              boxShadow: used
                ? 'none'
                : isActive
                  ? `0 0 0 3px ${accentColor}, 0 0 12px ${accentColor}80, 0 0 20px ${accentColor}50`
                  : `0 0 6px ${accentColor}60, 0 0 12px ${accentColor}30, inset 0 1px 2px ${accentColor}20`,
              transform: isActive ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            {num}
          </button>
        );
      })}
    </div>
  );
}

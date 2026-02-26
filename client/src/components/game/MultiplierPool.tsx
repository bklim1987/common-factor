import type { MultiplierCard, MultiplierPlacements, Position } from '../../types/game';
import { MULTIPLIER_CARDS } from '../../types/game';

interface MultiplierPoolProps {
  multiplierPlacements: MultiplierPlacements;
  locked: boolean;
  accentColor: string;
  activeMultiplier: MultiplierCard | null;
  onMultiplierClick: (card: MultiplierCard) => void;
  onDragStart: (card: MultiplierCard, e: React.DragEvent) => void;
  onTouchStart: (card: MultiplierCard, e: React.TouchEvent) => void;
  onTouchStartTap?: (card: MultiplierCard, e: React.TouchEvent) => void;
  onMouseDown?: (card: MultiplierCard, e: React.MouseEvent) => void;
  onMouseDownTap?: (card: MultiplierCard, e: React.MouseEvent) => void;
}

function isCardPlaced(card: MultiplierCard, multiplierPlacements: MultiplierPlacements): boolean {
  for (const cards of Object.values(multiplierPlacements)) {
    if (cards && cards.includes(card)) return true;
  }
  return false;
}

function getPlacedPosition(card: MultiplierCard, multiplierPlacements: MultiplierPlacements): Position | null {
  for (const [pos, cards] of Object.entries(multiplierPlacements)) {
    if (cards && cards.includes(card)) return pos as Position;
  }
  return null;
}

export default function MultiplierPool({
  multiplierPlacements,
  locked,
  accentColor,
  activeMultiplier,
  onMultiplierClick,
  onDragStart,
  onTouchStart,
  onTouchStartTap,
  onMouseDown,
  onMouseDownTap,
}: MultiplierPoolProps) {
  return (
    <div className="flex gap-3 justify-center items-center">
      <span className="text-slate-400 text-xs font-medium uppercase tracking-wide">Multipliers</span>
      {MULTIPLIER_CARDS.map((card) => {
        const placed = isCardPlaced(card, multiplierPlacements);
        const placedAt = getPlacedPosition(card, multiplierPlacements);
        const isActive = activeMultiplier === card;

        return (
          <button
            key={card}
            disabled={locked || placed}
            draggable={!locked && !placed}
            onDragStart={(e) => {
              if (!locked && !placed) {
                e.dataTransfer.setData('multiplier', String(card));
                e.dataTransfer.setData('source', 'multiplier-pool');
                onDragStart(card, e);
              }
            }}
            onClick={() => !locked && !placed && !onMouseDownTap && onMultiplierClick(card)}
            onTouchStart={(e) => {
              if (locked || placed) return;
              onTouchStart(card, e);
              if (onTouchStartTap) onTouchStartTap(card, e);
            }}
            onMouseDown={(e) => {
              if (locked || placed) return;
              if (onMouseDown) onMouseDown(card, e);
              if (onMouseDownTap) onMouseDownTap(card, e);
            }}
            title={placed ? `×${card} placed at ${placedAt}` : `Apply ×${card} multiplier`}
            className="relative w-12 h-12 flex items-center justify-center font-bold text-base transition-all duration-200 border-2 select-none"
            style={{
              borderRadius: '6px',
              transform: isActive ? 'scale(1.15)' : placed ? 'scale(0.9)' : 'scale(1)',
              background: placed
                ? '#1e293b'
                : `linear-gradient(135deg, ${accentColor}40 0%, ${accentColor}80 50%, ${accentColor}60 100%)`,
              borderColor: placed
                ? '#475569'
                : isActive
                  ? accentColor
                  : accentColor,
              color: placed ? '#475569' : '#fef3c7',
              opacity: placed ? 0.45 : 1,
              cursor: locked || placed ? 'default' : 'grab',
              clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              boxShadow: placed
                ? 'none'
                : isActive
                  ? `0 0 12px ${accentColor}80, 0 0 20px ${accentColor}40, inset 0 1px 2px ${accentColor}30`
                  : `0 0 8px ${accentColor}60, 0 0 16px ${accentColor}30, inset 0 1px 2px ${accentColor}20`,
            }}
          >
            <span className="pointer-events-none">×{card}</span>
          </button>
        );
      })}
    </div>
  );
}

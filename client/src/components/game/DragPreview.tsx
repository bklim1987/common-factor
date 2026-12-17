import type { TouchDragState } from '../../hooks/useTouchDrag';

interface DragPreviewProps {
  touchDrag: TouchDragState;
  accentColor: string;
  /** Solo uses a fixed amber fill for multipliers; versus tints with accent. */
  multiplierStyle?: 'versus' | 'solo';
}

export default function DragPreview({
  touchDrag,
  accentColor,
  multiplierStyle = 'versus',
}: DragPreviewProps) {
  const isMultiplier =
    touchDrag.source === 'multiplier-pool' ||
    touchDrag.source === 'circle-multiplier';

  return (
    <div
      className="fixed pointer-events-none z-50"
      style={{
        left: touchDrag.x,
        top: touchDrag.y - 36,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {isMultiplier ? (
        <div
          className={`w-12 h-12 flex items-center justify-center font-bold text-base shadow-xl ${
            multiplierStyle === 'solo' ? 'text-amber-100' : 'text-white'
          }`}
          style={{
            backgroundColor:
              multiplierStyle === 'solo' ? '#92400e' : `${accentColor}80`,
            border: multiplierStyle === 'versus' ? `2px solid ${accentColor}` : undefined,
            opacity: 0.9,
            clipPath:
              'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          }}
        >
          ×{touchDrag.number}
        </div>
      ) : (
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-xl"
          style={{ backgroundColor: accentColor, opacity: 0.85 }}
        >
          {touchDrag.number}
        </div>
      )}
    </div>
  );
}

import type { TriangleProducts, Placements, Position, PuzzleNumber, MultiplierPlacements, MultiplierCard } from '../../types/game';

interface CirclePosition {
  x: number;
  y: number;
  position: Position;
}

const CIRCLE_POSITIONS: CirclePosition[] = [
  { x: 200, y: 46, position: 'top' },
  { x: 115, y: 193, position: 'middleLeft' },
  { x: 285, y: 193, position: 'middleRight' },
  { x: 30, y: 340, position: 'bottomLeft' },
  { x: 200, y: 340, position: 'bottomCenter' },
  { x: 370, y: 340, position: 'bottomRight' },
];

const CIRCLE_R = 34;

interface TriangleSVGProps {
  products: TriangleProducts;
  placements: Placements;
  multiplierPlacements?: MultiplierPlacements;
  activePosition: Position | null;
  activeMultiplier?: MultiplierCard | null;
  dragOverPosition: Position | null;
  locked: boolean;
  accentColor: string;
  onCircleClick: (position: Position, e?: React.MouseEvent) => void;
  onDragOver: (position: Position, e: React.DragEvent) => void;
  onDrop: (position: Position, e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDragStart: (position: Position, num: PuzzleNumber, e: React.DragEvent) => void;
  onTouchStartCircle: (position: Position, num: PuzzleNumber, e: React.TouchEvent) => void;
  onRemoveMultiplier?: (position: Position) => void;
  onPeelMultiplierDragStart?: (position: Position, card: MultiplierCard, e: React.DragEvent) => void;
  onPeelMultiplierTouchStart?: (position: Position, card: MultiplierCard, e: React.TouchEvent) => void;
}

export default function TriangleSVG({
  products,
  placements,
  multiplierPlacements = {},
  activePosition,
  activeMultiplier = null,
  dragOverPosition,
  locked,
  accentColor,
  onCircleClick,
  onDragOver,
  onDrop,
  onDragLeave,
  onDragStart,
  onTouchStartCircle,
  onRemoveMultiplier,
  onPeelMultiplierDragStart,
  onPeelMultiplierTouchStart,
}: TriangleSVGProps) {
  const getPos = (p: Position) => CIRCLE_POSITIONS.find((c) => c.position === p)!;

  const topTri = [getPos('top'), getPos('middleLeft'), getPos('middleRight')];
  const blTri = [getPos('middleLeft'), getPos('bottomLeft'), getPos('bottomCenter')];
  const brTri = [getPos('middleRight'), getPos('bottomCenter'), getPos('bottomRight')];
  const centerTri = [getPos('middleLeft'), getPos('middleRight'), getPos('bottomCenter')];

  const trianglePath = (points: CirclePosition[]) =>
    `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y} L ${points[2].x} ${points[2].y} Z`;

  const centroid = (points: CirclePosition[]) => ({
    x: (points[0].x + points[1].x + points[2].x) / 3,
    y: (points[0].y + points[1].y + points[2].y) / 3,
  });

  const topCenter = centroid(topTri);
  const blCenter = centroid(blTri);
  const brCenter = centroid(brTri);

  return (
    <svg viewBox="-10 0 420 390" className="w-full max-w-[420px] mx-auto select-none">
      <path d={trianglePath(topTri)} fill="none" stroke="#64748b" strokeWidth="2" />
      <path d={trianglePath(blTri)} fill="none" stroke="#64748b" strokeWidth="2" />
      <path d={trianglePath(brTri)} fill="none" stroke="#64748b" strokeWidth="2" />
      <path d={trianglePath(centerTri)} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="6 4" />

      <text
        x={topCenter.x}
        y={topCenter.y + 7}
        textAnchor="middle"
        fontSize="22"
        fontWeight="700"
        fill={accentColor}
      >
        {products.top}
      </text>
      <text
        x={blCenter.x}
        y={blCenter.y + 7}
        textAnchor="middle"
        fontSize="22"
        fontWeight="700"
        fill={accentColor}
      >
        {products.bottomLeft}
      </text>
      <text
        x={brCenter.x}
        y={brCenter.y + 7}
        textAnchor="middle"
        fontSize="22"
        fontWeight="700"
        fill={accentColor}
      >
        {products.bottomRight}
      </text>

      {CIRCLE_POSITIONS.map(({ x, y, position }) => {
        const value = placements[position];
        const multiplierArr = multiplierPlacements[position] ?? [];
        const hasMultiplier = multiplierArr.length > 0;
        const effectiveValue = value != null && hasMultiplier
          ? multiplierArr.reduce((acc, c) => acc * c, value as number)
          : value;
        const multLabel = hasMultiplier
          ? multiplierArr.map((c) => `×${c}`).join('')
          : null;
        const isActive = activePosition === position;
        const isDragOver = dragOverPosition === position;
        const canReceiveMultiplier = activeMultiplier != null && value != null && multiplierArr.length < 2 && !locked;
        const isMultiplierDragOver = isDragOver && activeMultiplier != null;

        return (
          <g
            key={position}
            onClick={(e) => !locked && onCircleClick(position, e)}
            onDragOver={(e) => {
              if (!locked) {
                e.preventDefault();
                onDragOver(position, e);
              }
            }}
            onDrop={(e) => !locked && onDrop(position, e)}
            onDragLeave={onDragLeave}
            className={locked ? '' : 'cursor-pointer'}
          >
            <circle
              cx={x}
              cy={y}
              r={CIRCLE_R + 10}
              fill="transparent"
              stroke="none"
            />
            <circle
              cx={x}
              cy={y}
              r={CIRCLE_R}
              fill={hasMultiplier ? '#1c1917' : '#1e293b'}
              stroke={
                isMultiplierDragOver
                  ? '#f59e0b'
                  : isDragOver
                    ? '#22c55e'
                    : canReceiveMultiplier
                      ? '#f59e0b'
                      : isActive
                        ? accentColor
                        : value != null
                          ? (hasMultiplier ? '#d97706' : accentColor)
                          : '#475569'
              }
              strokeWidth={isDragOver || isActive || canReceiveMultiplier ? 4 : hasMultiplier ? 3 : 2.5}
              className="transition-all duration-150"
            />

            {hasMultiplier && (
              <circle
                cx={x}
                cy={y}
                r={CIRCLE_R}
                fill="none"
                stroke="#d97706"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                opacity="0.5"
              />
            )}

            {effectiveValue != null && (
              <text
                x={x}
                y={y + (hasMultiplier ? 6 : 8)}
                textAnchor="middle"
                fill={hasMultiplier ? '#fef3c7' : '#ffffff'}
                fontSize={hasMultiplier ? '18' : '22'}
                fontWeight="700"
                className="pointer-events-none"
              >
                {effectiveValue}
              </text>
            )}

            {hasMultiplier && value != null && (
              <text
                x={x}
                y={y + 18}
                textAnchor="middle"
                fill="#d97706"
                fontSize="9"
                fontWeight="600"
                className="pointer-events-none"
                opacity="0.9"
              >
                {value}{multLabel}
              </text>
            )}

            {value == null && (
              <text
                x={x}
                y={y + 5}
                textAnchor="middle"
                fill="#64748b"
                fontSize="14"
                className="pointer-events-none"
              >
                ?
              </text>
            )}

            {hasMultiplier && !locked && onRemoveMultiplier && (
              <g
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveMultiplier(position);
                }}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={x + CIRCLE_R - 8} cy={y - CIRCLE_R + 8} r={9} fill="#92400e" stroke="#d97706" strokeWidth="1.5" />
                <text
                  x={x + CIRCLE_R - 8}
                  y={y - CIRCLE_R + 12}
                  textAnchor="middle"
                  fill="#fef3c7"
                  fontSize="10"
                  fontWeight="700"
                  className="pointer-events-none"
                >
                  ×
                </text>
              </g>
            )}

            {value != null && !locked && (
              <foreignObject
                x={x - CIRCLE_R}
                y={y - CIRCLE_R}
                width={CIRCLE_R * 2}
                height={CIRCLE_R * 2}
              >
                {hasMultiplier && onPeelMultiplierDragStart && onPeelMultiplierTouchStart ? (
                  <div
                    draggable
                    onDragStart={(e) => onPeelMultiplierDragStart(position, multiplierArr[multiplierArr.length - 1], e)}
                    onTouchStart={(e) => onPeelMultiplierTouchStart(position, multiplierArr[multiplierArr.length - 1], e)}
                    style={{ width: '100%', height: '100%', cursor: 'grab' }}
                  />
                ) : (
                  <div
                    draggable
                    onDragStart={(e) => onDragStart(position, value, e)}
                    onTouchStart={(e) => onTouchStartCircle(position, value, e)}
                    style={{ width: '100%', height: '100%', cursor: 'grab' }}
                  />
                )}
              </foreignObject>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export { CIRCLE_POSITIONS, CIRCLE_R };

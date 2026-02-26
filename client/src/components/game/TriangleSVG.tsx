import { useRef } from 'react';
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
  activeNumber?: PuzzleNumber | null;
  activeMultiplier?: MultiplierCard | null;
  dragOverPosition: Position | null;
  locked: boolean;
  accentColor: string;
  isAdvanced?: boolean;
  canAutoFillOneAt?: (position: Position) => boolean;
  onCircleClick: (position: Position) => void;
  onDragOver: (position: Position, e: React.DragEvent) => void;
  onDrop: (position: Position, e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDragStart: (position: Position, num: PuzzleNumber, e: React.DragEvent) => void;
  onTouchStartCircle: (position: Position, num: PuzzleNumber, e: React.TouchEvent) => void;
  onTouchStartCircleTap?: (position: Position, e: React.TouchEvent) => void;
  onMouseDownCircle?: (position: Position, num: PuzzleNumber, e: React.MouseEvent) => void;
  onMouseDownCircleTap?: (position: Position, e: React.MouseEvent) => void;
  onRemoveMultiplier?: (position: Position) => void;
  onPeelMultiplierDragStart?: (position: Position, card: MultiplierCard, e: React.DragEvent) => void;
  onPeelMultiplierTouchStart?: (position: Position, card: MultiplierCard, e: React.TouchEvent) => void;
  onPeelMultiplierMouseDown?: (position: Position, card: MultiplierCard, e: React.MouseEvent) => void;
}

export default function TriangleSVG({
  products,
  placements,
  multiplierPlacements = {},
  activeNumber = null,
  activeMultiplier = null,
  dragOverPosition,
  locked,
  accentColor,
  isAdvanced = false,
  canAutoFillOneAt,
  onCircleClick,
  onDragOver,
  onDrop,
  onDragLeave,
  onDragStart,
  onTouchStartCircle,
  onTouchStartCircleTap,
  onMouseDownCircle,
  onMouseDownCircleTap,
  onRemoveMultiplier,
  onPeelMultiplierDragStart,
  onPeelMultiplierTouchStart,
  onPeelMultiplierMouseDown,
}: TriangleSVGProps) {
  const isDraggingRef = useRef(false);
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
      <defs>
        <filter id="lineGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="circleGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="textGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="circleGradient">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </radialGradient>
        <radialGradient id="circleGradientDark">
          <stop offset="0%" stopColor="#0c0a09" />
          <stop offset="100%" stopColor="#1c1917" />
        </radialGradient>
      </defs>

      <path d={trianglePath(topTri)} fill={accentColor} fillOpacity="0.05" stroke={accentColor} strokeWidth="8" strokeOpacity="0.2" filter="url(#lineGlow)" />
      <path d={trianglePath(topTri)} fill="none" stroke={accentColor} strokeWidth="2" />

      <path d={trianglePath(blTri)} fill={accentColor} fillOpacity="0.05" stroke={accentColor} strokeWidth="8" strokeOpacity="0.2" filter="url(#lineGlow)" />
      <path d={trianglePath(blTri)} fill="none" stroke={accentColor} strokeWidth="2" />

      <path d={trianglePath(brTri)} fill={accentColor} fillOpacity="0.05" stroke={accentColor} strokeWidth="8" strokeOpacity="0.2" filter="url(#lineGlow)" />
      <path d={trianglePath(brTri)} fill="none" stroke={accentColor} strokeWidth="2" />

      <path d={trianglePath(centerTri)} fill="none" stroke={accentColor} strokeWidth="6" strokeOpacity="0.15" strokeDasharray="6 4" filter="url(#lineGlow)" />
      <path d={trianglePath(centerTri)} fill="none" stroke={accentColor} strokeWidth="2" strokeDasharray="6 4" strokeOpacity="0.6" />

      <text
        x={topCenter.x}
        y={topCenter.y + 7}
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill={accentColor}
        opacity="0.5"
        filter="url(#textGlow)"
      >
        {products.top}
      </text>
      <text
        x={topCenter.x}
        y={topCenter.y + 7}
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill={accentColor}
      >
        {products.top}
      </text>

      <text
        x={blCenter.x}
        y={blCenter.y + 7}
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill={accentColor}
        opacity="0.5"
        filter="url(#textGlow)"
      >
        {products.bottomLeft}
      </text>
      <text
        x={blCenter.x}
        y={blCenter.y + 7}
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill={accentColor}
      >
        {products.bottomLeft}
      </text>

      <text
        x={brCenter.x}
        y={brCenter.y + 7}
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill={accentColor}
        opacity="0.5"
        filter="url(#textGlow)"
      >
        {products.bottomRight}
      </text>
      <text
        x={brCenter.x}
        y={brCenter.y + 7}
        textAnchor="middle"
        fontSize="24"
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
        const isTargetForNumber = activeNumber != null && !locked;
        const isDragOver = dragOverPosition === position;
        const canAutoFill = value == null && canAutoFillOneAt?.(position);
        const canReceiveMultiplier = activeMultiplier != null && (value != null || canAutoFill || isAdvanced) && multiplierArr.length < 2 && !locked;

        return (
          <g
            key={position}
            onClick={() => {
              if (isDraggingRef.current) {
                isDraggingRef.current = false;
                return;
              }
              if (!locked && !onMouseDownCircleTap) onCircleClick(position);
            }}
            onTouchStart={(e) => {
              if (!locked && onTouchStartCircleTap) {
                onTouchStartCircleTap(position, e);
              }
            }}
            onMouseDown={(e) => {
              if (!locked && onMouseDownCircleTap) {
                onMouseDownCircleTap(position, e);
              }
            }}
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
            {(value != null || isTargetForNumber || isDragOver || canReceiveMultiplier) && (
              <circle
                cx={x}
                cy={y}
                r={CIRCLE_R + 6}
                fill="none"
                stroke={
                  isDragOver
                    ? '#22c55e'
                    : canReceiveMultiplier
                      ? accentColor
                      : accentColor
                }
                strokeWidth="2"
                strokeOpacity="0.25"
                filter="url(#circleGlow)"
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={CIRCLE_R}
              fill={hasMultiplier ? 'url(#circleGradientDark)' : 'url(#circleGradient)'}
              stroke={
                isDragOver
                  ? '#22c55e'
                  : canReceiveMultiplier
                    ? accentColor
                    : isTargetForNumber
                      ? accentColor
                      : value != null
                        ? accentColor
                        : '#475569'
              }
              strokeWidth={isDragOver || isTargetForNumber || canReceiveMultiplier ? 5 : hasMultiplier ? 3 : 2.5}
              className="transition-all duration-150"
              filter={value != null || isTargetForNumber ? 'url(#circleGlow)' : 'none'}
            />

            {hasMultiplier && (
              <circle
                cx={x}
                cy={y}
                r={CIRCLE_R}
                fill="none"
                stroke={accentColor}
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
                fill={accentColor}
                fontSize="9"
                fontWeight="600"
                className="pointer-events-none"
                opacity="0.9"
              >
                {value}{multLabel}
              </text>
            )}

            {hasMultiplier && value == null && (
              <text
                x={x}
                y={y + 8}
                textAnchor="middle"
                fill="#fef3c7"
                fontSize="16"
                fontWeight="700"
                className="pointer-events-none"
              >
                {multLabel}
              </text>
            )}

            {value == null && !hasMultiplier && (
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
                <circle cx={x + CIRCLE_R - 8} cy={y - CIRCLE_R + 8} r={9} fill={accentColor + '80'} stroke={accentColor} strokeWidth="1.5" />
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
                    onDragStart={(e) => { isDraggingRef.current = true; onPeelMultiplierDragStart(position, multiplierArr[multiplierArr.length - 1], e); }}
                    onDragEnd={() => { setTimeout(() => { isDraggingRef.current = false; }, 0); }}
                    onDragOver={(e) => { if (!locked) { e.preventDefault(); e.stopPropagation(); onDragOver(position, e); } }}
                    onDrop={(e) => { if (!locked) { e.preventDefault(); e.stopPropagation(); onDrop(position, e); } }}
                    onDragLeave={onDragLeave}
                    onTouchStart={(e) => onPeelMultiplierTouchStart(position, multiplierArr[multiplierArr.length - 1], e)}
                    onMouseDown={(e) => onPeelMultiplierMouseDown && onPeelMultiplierMouseDown(position, multiplierArr[multiplierArr.length - 1], e)}
                    style={{ width: '100%', height: '100%', cursor: 'grab' }}
                  />
                ) : (
                  <div
                    draggable
                    onDragStart={(e) => { isDraggingRef.current = true; onDragStart(position, value, e); }}
                    onDragEnd={() => { setTimeout(() => { isDraggingRef.current = false; }, 0); }}
                    onDragOver={(e) => { if (!locked) { e.preventDefault(); e.stopPropagation(); onDragOver(position, e); } }}
                    onDrop={(e) => { if (!locked) { e.preventDefault(); e.stopPropagation(); onDrop(position, e); } }}
                    onDragLeave={onDragLeave}
                    onTouchStart={(e) => onTouchStartCircle(position, value, e)}
                    onMouseDown={(e) => onMouseDownCircle && onMouseDownCircle(position, value, e)}
                    style={{ width: '100%', height: '100%', cursor: 'grab' }}
                  />
                )}
              </foreignObject>
            )}

            {value == null && hasMultiplier && !locked && onPeelMultiplierDragStart && onPeelMultiplierTouchStart && (
              <foreignObject
                x={x - CIRCLE_R}
                y={y - CIRCLE_R}
                width={CIRCLE_R * 2}
                height={CIRCLE_R * 2}
              >
                <div
                  draggable
                  onDragStart={(e) => { isDraggingRef.current = true; onPeelMultiplierDragStart(position, multiplierArr[multiplierArr.length - 1], e); }}
                  onDragEnd={() => { setTimeout(() => { isDraggingRef.current = false; }, 0); }}
                  onDragOver={(e) => { if (!locked) { e.preventDefault(); e.stopPropagation(); onDragOver(position, e); } }}
                  onDrop={(e) => { if (!locked) { e.preventDefault(); e.stopPropagation(); onDrop(position, e); } }}
                  onDragLeave={onDragLeave}
                  onTouchStart={(e) => onPeelMultiplierTouchStart(position, multiplierArr[multiplierArr.length - 1], e)}
                  onMouseDown={(e) => onPeelMultiplierMouseDown && onPeelMultiplierMouseDown(position, multiplierArr[multiplierArr.length - 1], e)}
                  style={{ width: '100%', height: '100%', cursor: 'grab' }}
                />
              </foreignObject>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export { CIRCLE_POSITIONS, CIRCLE_R };

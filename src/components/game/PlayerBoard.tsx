import { useState, useCallback, useRef, useEffect } from 'react';
import { Send, Lock } from 'lucide-react';
import type { Puzzle, Placements, Position, PuzzleNumber, MultiplierPlacements, MultiplierCard } from '../../types/game';
import TriangleSVG from './TriangleSVG';
import NumberPool from './NumberPool';
import MultiplierPool from './MultiplierPool';
import Timer, { CountdownBar } from './Timer';
import CycleButtons from './CycleButtons';
import { useTouchDrag } from '../../hooks/useTouchDrag';

interface PlayerBoardProps {
  playerName: string;
  puzzle: Puzzle;
  placements: Placements;
  multiplierPlacements: MultiplierPlacements;
  submitted: boolean;
  timeMs: number | null;
  roundStartTime: number | null;
  opponentDeadline: number | null;
  showCountdownBar: boolean;
  locked: boolean;
  accentColor: string;
  isAdvanced: boolean;
  onPlace: (position: Position, num: PuzzleNumber | null) => void;
  onSwap: (from: Position, to: Position) => void;
  onSubmit: () => void;
  onPlaceMultiplier: (position: Position, card: MultiplierCard) => void;
  onRemoveMultiplier: (position: Position) => void;
  onPeelMultiplier: (position: Position) => MultiplierCard | null;
}

export default function PlayerBoard({
  playerName,
  puzzle,
  placements,
  multiplierPlacements,
  submitted,
  timeMs,
  roundStartTime,
  opponentDeadline,
  showCountdownBar,
  locked,
  accentColor,
  isAdvanced,
  onPlace,
  onSwap,
  onSubmit,
  onPlaceMultiplier,
  onRemoveMultiplier,
  onPeelMultiplier,
}: PlayerBoardProps) {
  const [activePosition, setActivePosition] = useState<Position | null>(null);
  const [activeMultiplier, setActiveMultiplier] = useState<MultiplierCard | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<Position | null>(null);
  const [floatingMultiplier, setFloatingMultiplier] = useState<{ card: MultiplierCard; x: number; y: number } | null>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!floatingMultiplier) return;
    const onMove = (e: MouseEvent) => {
      setFloatingMultiplier((prev) => prev ? { ...prev, x: e.clientX, y: e.clientY } : null);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [floatingMultiplier !== null]);

  const { touchDrag, startTracking, startTrackingMultiplier, startTrackingPeelMultiplier } = useTouchDrag(
    svgContainerRef,
    onPlace,
    onSwap,
    onPlaceMultiplier,
    onPeelMultiplier,
  );
  const allFilled = Object.keys(placements).length === 6;
  const effectiveDragOver = touchDrag?.overPosition ?? dragOverPosition;
  const activeTouchIsMultiplier = touchDrag?.source === 'multiplier-pool';

  const handleCircleClick = useCallback(
    (position: Position, e?: React.MouseEvent) => {
      if (locked) return;

      if (floatingMultiplier !== null) {
        if (placements[position] != null) {
          onPlaceMultiplier(position, floatingMultiplier.card);
        }
        setFloatingMultiplier(null);
        return;
      }

      if (activeMultiplier !== null) {
        if (placements[position] != null) {
          onPlaceMultiplier(position, activeMultiplier);
          setActiveMultiplier(null);
        }
        return;
      }

      if (activePosition && activePosition !== position) {
        const activeValue = placements[activePosition];
        const clickedValue = placements[position];

        if (activeValue != null && clickedValue != null) {
          onSwap(activePosition, position);
        } else if (activeValue != null) {
          onPlace(position, activeValue);
          onPlace(activePosition, null);
        }
        setActivePosition(null);
        return;
      }

      const stack = multiplierPlacements[position];
      if (isAdvanced && stack && stack.length > 0) {
        const peeled = onPeelMultiplier(position);
        if (peeled !== null) {
          const clientX = e?.clientX ?? window.innerWidth / 2;
          const clientY = e?.clientY ?? window.innerHeight / 2;
          setFloatingMultiplier({ card: peeled, x: clientX, y: clientY });
        }
        return;
      }

      if (placements[position] != null) {
        setActivePosition(position === activePosition ? null : position);
      } else {
        setActivePosition(position);
      }
    },
    [activePosition, activeMultiplier, floatingMultiplier, placements, multiplierPlacements, locked, isAdvanced, onSwap, onPlace, onPlaceMultiplier, onPeelMultiplier]
  );

  const handleNumberClick = useCallback(
    (num: PuzzleNumber) => {
      if (locked) return;

      if (activeMultiplier !== null) {
        setActiveMultiplier(null);
        return;
      }

      if (activePosition) {
        onPlace(activePosition, num);
        setActivePosition(null);
      }
    },
    [activePosition, activeMultiplier, locked, onPlace]
  );

  const handleMultiplierClick = useCallback(
    (card: MultiplierCard) => {
      if (locked) return;
      setActiveMultiplier(activeMultiplier === card ? null : card);
      setActivePosition(null);
    },
    [locked, activeMultiplier]
  );

  const handleDragOverCircle = useCallback(
    (position: Position, e: React.DragEvent) => {
      e.preventDefault();
      setDragOverPosition(position);
    },
    []
  );

  const handleDropOnCircle = useCallback(
    (position: Position, e: React.DragEvent) => {
      e.preventDefault();
      setDragOverPosition(null);

      const multiplierStr = e.dataTransfer.getData('multiplier');
      const source = e.dataTransfer.getData('source');

      if (multiplierStr && (source === 'multiplier-pool' || source === 'circle-multiplier-peel')) {
        const card = Number(multiplierStr) as MultiplierCard;
        onPlaceMultiplier(position, card);
        return;
      }

      const numStr = e.dataTransfer.getData('number');
      const sourcePos = e.dataTransfer.getData('sourcePosition');

      if (numStr) {
        const num = Number(numStr) as PuzzleNumber;
        if (source === 'circle' && sourcePos) {
          onSwap(sourcePos as Position, position);
        } else {
          onPlace(position, num);
        }
      }
    },
    [onPlace, onSwap, onPlaceMultiplier]
  );

  const handleDragStartFromCircle = useCallback(
    (position: Position, _num: PuzzleNumber, e: React.DragEvent) => {
      e.dataTransfer.setData('number', String(_num));
      e.dataTransfer.setData('source', 'circle');
      e.dataTransfer.setData('sourcePosition', position);
    },
    []
  );

  const handlePeelMultiplierDragStart = useCallback(
    (position: Position, card: MultiplierCard, e: React.DragEvent) => {
      onPeelMultiplier(position);
      e.dataTransfer.setData('multiplier', String(card));
      e.dataTransfer.setData('source', 'circle-multiplier-peel');
      e.dataTransfer.setData('sourcePosition', position);
    },
    [onPeelMultiplier]
  );

  const handleEmptySpaceDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const source = e.dataTransfer.getData('source');
      const sourcePos = e.dataTransfer.getData('sourcePosition');

      if (source === 'circle' && sourcePos) {
        onPlace(sourcePos as Position, null);
      }
    },
    [onPlace]
  );

  return (
    <div
      className="flex flex-col h-full px-3 py-3"
      style={{ cursor: floatingMultiplier ? 'none' : undefined }}
      onDragOver={(e) => !locked && e.preventDefault()}
      onDrop={(e) => !locked && handleEmptySpaceDrop(e)}
      onClick={(e) => {
        if (floatingMultiplier && e.target === e.currentTarget) {
          setFloatingMultiplier(null);
        }
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-bold" style={{ color: accentColor }}>
          {playerName}
        </h2>
        <Timer
          startTime={roundStartTime}
          frozen={submitted}
          frozenMs={timeMs}
        />
      </div>

      {showCountdownBar && opponentDeadline && (
        <div className="mb-2">
          <CountdownBar deadline={opponentDeadline} accentColor={accentColor} />
        </div>
      )}

      {submitted && (
        <div
          className="flex items-center justify-center gap-2 py-2 mb-2 rounded-lg text-white font-bold text-sm"
          style={{ backgroundColor: accentColor }}
        >
          <Lock size={16} />
          SUBMITTED
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-end pb-4 gap-3">
        <div ref={svgContainerRef} className="w-full max-w-[420px] relative touch-none">
          <TriangleSVG
            products={puzzle.products}
            placements={placements}
            multiplierPlacements={multiplierPlacements}
            activePosition={activePosition}
            activeMultiplier={activeTouchIsMultiplier ? (touchDrag?.number as MultiplierCard) : activeMultiplier}
            dragOverPosition={effectiveDragOver}
            locked={locked}
            accentColor={accentColor}
            onCircleClick={handleCircleClick}
            onDragOver={handleDragOverCircle}
            onDrop={handleDropOnCircle}
            onDragLeave={() => setDragOverPosition(null)}
            onDragStart={handleDragStartFromCircle}
            onTouchStartCircle={(pos, num, e) => !locked && startTracking(pos, num, e)}
            onRemoveMultiplier={!locked ? onRemoveMultiplier : undefined}
            onPeelMultiplierDragStart={!locked && isAdvanced ? handlePeelMultiplierDragStart : undefined}
            onPeelMultiplierTouchStart={!locked && isAdvanced ? (pos, card, e) => startTrackingPeelMultiplier(pos, card, e) : undefined}
          />
          <CycleButtonsOverlay
            placements={placements}
            locked={locked}
            accentColor={accentColor}
            difficulty={isAdvanced ? 'advanced' : 'basic'}
            onPlace={onPlace}
            onRemoveMultiplier={onRemoveMultiplier}
          />
        </div>

        <div
          className="w-full max-w-[420px] touch-none"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.stopPropagation();
            handleEmptySpaceDrop(e);
          }}
        >
          <NumberPool
            placements={placements}
            locked={locked}
            accentColor={accentColor}
            difficulty={isAdvanced ? 'advanced' : 'basic'}
            onDragStart={() => {}}
            onNumberClick={handleNumberClick}
            onTouchStartNumber={(num, e) => !locked && startTracking('pool', num, e)}
          />
        </div>

        {isAdvanced && (
          <div className="w-full max-w-[420px]">
            <MultiplierPool
              multiplierPlacements={multiplierPlacements}
              locked={locked}
              accentColor={accentColor}
              activeMultiplier={activeMultiplier}
              onMultiplierClick={handleMultiplierClick}
              onDragStart={() => {}}
              onTouchStart={(card, e) => !locked && startTrackingMultiplier(card, e)}
            />
          </div>
        )}

        {!submitted && (
          <button
            onClick={onSubmit}
            disabled={!allFilled}
            className="flex items-center gap-2 px-8 py-3 rounded-xl text-white font-bold text-base transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
            style={{
              backgroundColor: allFilled ? accentColor : '#9ca3af',
            }}
          >
            <Send size={18} />
            SUBMIT
          </button>
        )}
      </div>

      {touchDrag && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: touchDrag.x,
            top: touchDrag.y - 36,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {touchDrag.source === 'multiplier-pool' ? (
            <div
              className="w-12 h-12 flex items-center justify-center text-amber-100 font-bold text-base shadow-xl"
              style={{
                backgroundColor: '#92400e',
                opacity: 0.9,
                clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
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
      )}

      {floatingMultiplier && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: floatingMultiplier.x,
            top: floatingMultiplier.y,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="w-12 h-12 flex items-center justify-center text-amber-100 font-bold text-base shadow-xl"
            style={{
              backgroundColor: '#92400e',
              opacity: 0.9,
              clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
            }}
          >
            ×{floatingMultiplier.card}
          </div>
        </div>
      )}
    </div>
  );
}

interface CycleButtonsOverlayProps {
  placements: Placements;
  locked: boolean;
  accentColor: string;
  difficulty?: import('../../types/game').Difficulty;
  onPlace: (position: Position, num: PuzzleNumber | null) => void;
  onRemoveMultiplier?: (position: Position) => void;
}

function CycleButtonsOverlay({
  placements,
  locked,
  accentColor,
  difficulty = 'basic',
  onPlace,
  onRemoveMultiplier,
}: CycleButtonsOverlayProps) {
  const buttonPositions: Record<Position, { left: string; top: string; transform: string }> = {
    top: { left: '60%', top: '12%', transform: 'translateY(-50%)' },
    middleLeft: { left: '20%', top: '49.5%', transform: 'translate(-100%, -50%)' },
    middleRight: { left: '80%', top: '49.5%', transform: 'translateY(-50%)' },
    bottomLeft: { left: '0%', top: '87%', transform: 'translate(-100%, -50%)' },
    bottomCenter: { left: '50%', top: '87%', transform: 'translate(-50%, -50%)' },
    bottomRight: { left: '100%', top: '87%', transform: 'translateY(-50%)' },
  };

  const positions: Position[] = [
    'top',
    'middleLeft',
    'middleRight',
    'bottomLeft',
    'bottomCenter',
    'bottomRight',
  ];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {positions.map((position) => (
        <div
          key={position}
          className="absolute pointer-events-none"
          style={{
            left: buttonPositions[position].left,
            top: buttonPositions[position].top,
            transform: buttonPositions[position].transform,
          }}
        >
          <CycleButtons
            position={position}
            placements={placements}
            locked={locked}
            accentColor={accentColor}
            difficulty={difficulty}
            onPlace={onPlace}
            onRemoveMultiplier={onRemoveMultiplier}
            horizontal={position === 'bottomCenter'}
          />
        </div>
      ))}
    </div>
  );
}

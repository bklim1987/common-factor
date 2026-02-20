import { useState, useCallback, useRef, useMemo } from 'react';
import { Send, Lock, X } from 'lucide-react';
import type { Puzzle, Placements, Position, PuzzleNumber, MultiplierPlacements, MultiplierCard, Difficulty, FloatingMarker } from '../../types/game';
import TriangleSVG from './TriangleSVG';
import NumberPool from './NumberPool';
import MultiplierPool from './MultiplierPool';
import Timer, { CountdownBar } from './Timer';
import CycleButtons from './CycleButtons';
import { useTouchDrag } from '../../hooks/useTouchDrag';

const BASIC_POOL: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const ADVANCED_POOL: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];

function countAvailableOnes(placements: Placements, difficulty: Difficulty): number {
  const pool = difficulty === 'advanced' ? ADVANCED_POOL : BASIC_POOL;
  const onesInPool = pool.filter(n => n === 1).length;
  const placedOnes = Object.values(placements).filter(v => v === 1).length;
  return onesInPool - placedOnes;
}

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
  const [floatingMarkers, setFloatingMarkers] = useState<FloatingMarker[]>([]);
  const [draggingMarkerId, setDraggingMarkerId] = useState<string | null>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const difficulty: Difficulty = isAdvanced ? 'advanced' : 'basic';
  const availableOnes = useMemo(() => countAvailableOnes(placements, difficulty), [placements, difficulty]);

  const canAutoFillOneAt = useCallback((position: Position): boolean => {
    return placements[position] == null && availableOnes > 0;
  }, [placements, availableOnes]);

  const handleMultiplierPlacedFromPool = useCallback((card: MultiplierCard) => {
    setFloatingMarkers(prev => prev.filter(m => m.card !== card));
  }, []);

  const { touchDrag, startTracking, startTrackingMultiplier, startTrackingPeelMultiplier } = useTouchDrag(
    svgContainerRef,
    onPlace,
    onSwap,
    onPlaceMultiplier,
    onPeelMultiplier,
    canAutoFillOneAt,
    handleMultiplierPlacedFromPool,
  );
  const allFilled = Object.keys(placements).length === 6;
  const effectiveDragOver = touchDrag?.overPosition ?? dragOverPosition;
  const activeTouchIsMultiplier = touchDrag?.source === 'multiplier-pool';

  const handleCircleClick = useCallback(
    (position: Position) => {
      if (locked) return;

      if (activeMultiplier !== null) {
        if (placements[position] != null) {
          setFloatingMarkers(prev => prev.filter(m => m.card !== activeMultiplier));
          onPlaceMultiplier(position, activeMultiplier);
          setActiveMultiplier(null);
        } else if (canAutoFillOneAt(position)) {
          onPlace(position, 1 as PuzzleNumber);
          setFloatingMarkers(prev => prev.filter(m => m.card !== activeMultiplier));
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

      if (placements[position] != null) {
        setActivePosition(position === activePosition ? null : position);
      } else {
        setActivePosition(position);
      }
    },
    [activePosition, activeMultiplier, placements, locked, onSwap, onPlace, onPlaceMultiplier, canAutoFillOneAt]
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

      if (multiplierStr && (source === 'multiplier-pool' || source === 'circle-multiplier-peel' || source === 'floating-marker')) {
        const card = Number(multiplierStr) as MultiplierCard;
        if (source === 'floating-marker') {
          const markerId = e.dataTransfer.getData('markerId');
          setFloatingMarkers(prev => prev.filter(m => m.id !== markerId));
        } else {
          setFloatingMarkers(prev => prev.filter(m => m.card !== card));
        }
        if (canAutoFillOneAt(position)) {
          onPlace(position, 1 as PuzzleNumber);
        }
        onPlaceMultiplier(position, card);
        return;
      }

      const numStr = e.dataTransfer.getData('number');
      const sourcePos = e.dataTransfer.getData('sourcePosition');

      if (numStr) {
        const num = Number(numStr) as PuzzleNumber;
        if (source === 'circle' && sourcePos) {
          const targetValue = placements[position];
          if (targetValue != null) {
            onSwap(sourcePos as Position, position);
          } else {
            onPlace(position, num);
            onPlace(sourcePos as Position, null);
          }
        } else {
          onPlace(position, num);
        }
      }
    },
    [onPlace, onSwap, onPlaceMultiplier, canAutoFillOneAt, placements]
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

      const ghost = document.createElement('div');
      ghost.style.cssText = `
        position: fixed;
        top: -1000px;
        left: -1000px;
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: ${accentColor}80;
        border: 2px solid ${accentColor};
        color: #ffffff;
        font-weight: bold;
        font-size: 14px;
        clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
        opacity: 0.9;
      `;
      ghost.textContent = `×${card}`;
      document.body.appendChild(ghost);
      e.dataTransfer.setDragImage(ghost, 24, 24);
      requestAnimationFrame(() => document.body.removeChild(ghost));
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
        return;
      }

      if (source === 'floating-marker') {
        const markerId = e.dataTransfer.getData('markerId');
        setFloatingMarkers(prev => prev.filter(m => m.id !== markerId));
        return;
      }
    },
    [onPlace]
  );

  const handleBoardDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const source = e.dataTransfer.getData('source');
      const multiplierStr = e.dataTransfer.getData('multiplier');

      if (multiplierStr && (source === 'multiplier-pool' || source === 'circle-multiplier-peel')) {
        const card = Number(multiplierStr) as MultiplierCard;
        const rect = svgContainerRef.current?.getBoundingClientRect();
        if (rect) {
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          const newMarker: FloatingMarker = {
            id: `marker-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            card,
            x: Math.max(5, Math.min(95, x)),
            y: Math.max(5, Math.min(95, y)),
          };
          setFloatingMarkers(prev => [...prev, newMarker]);
        }
        return;
      }

      if (source === 'floating-marker') {
        const markerId = e.dataTransfer.getData('markerId');
        const rect = svgContainerRef.current?.getBoundingClientRect();
        if (rect) {
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setFloatingMarkers(prev => prev.map(m =>
            m.id === markerId
              ? { ...m, x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) }
              : m
          ));
        }
        return;
      }

      if (source === 'circle') {
        const sourcePosition = e.dataTransfer.getData('sourcePosition');
        if (sourcePosition) {
          onPlace(sourcePosition as Position, null);
        }
      }
    },
    [onPlace]
  );

  const handleMarkerDragStart = useCallback(
    (marker: FloatingMarker, e: React.DragEvent) => {
      e.dataTransfer.setData('multiplier', String(marker.card));
      e.dataTransfer.setData('source', 'floating-marker');
      e.dataTransfer.setData('markerId', marker.id);
      setDraggingMarkerId(marker.id);

      const ghost = document.createElement('div');
      ghost.style.cssText = `
        position: fixed;
        top: -1000px;
        left: -1000px;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: ${accentColor}80;
        border: 2px solid ${accentColor};
        color: #ffffff;
        font-weight: bold;
        font-size: 12px;
        clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
        opacity: 0.9;
      `;
      ghost.textContent = `×${marker.card}`;
      document.body.appendChild(ghost);
      e.dataTransfer.setDragImage(ghost, 18, 18);
      requestAnimationFrame(() => document.body.removeChild(ghost));
    },
    [accentColor]
  );

  const handleMarkerDragEnd = useCallback(() => {
    setDraggingMarkerId(null);
  }, []);

  const handleRemoveMarker = useCallback((markerId: string) => {
    setFloatingMarkers(prev => prev.filter(m => m.id !== markerId));
  }, []);

  return (
    <div
      className="flex flex-col h-full px-3 py-3"
      onDragOver={(e) => !locked && e.preventDefault()}
      onDrop={(e) => !locked && handleEmptySpaceDrop(e)}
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
        <div
          ref={svgContainerRef}
          className="w-full max-w-[420px] relative touch-none"
          onDragOver={(e) => !locked && isAdvanced && e.preventDefault()}
          onDrop={(e) => !locked && isAdvanced && handleBoardDrop(e)}
        >
          <TriangleSVG
            products={puzzle.products}
            placements={placements}
            multiplierPlacements={multiplierPlacements}
            activePosition={activePosition}
            activeMultiplier={activeTouchIsMultiplier ? (touchDrag?.number as MultiplierCard) : activeMultiplier}
            dragOverPosition={effectiveDragOver}
            locked={locked}
            accentColor={accentColor}
            canAutoFillOneAt={isAdvanced ? canAutoFillOneAt : undefined}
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
          {isAdvanced && floatingMarkers.map((marker) => (
            <div
              key={marker.id}
              draggable={!locked}
              onDragStart={(e) => !locked && handleMarkerDragStart(marker, e)}
              onDragEnd={handleMarkerDragEnd}
              className="absolute pointer-events-auto group"
              style={{
                left: `${marker.x}%`,
                top: `${marker.y}%`,
                transform: 'translate(-50%, -50%)',
                opacity: draggingMarkerId === marker.id ? 0.3 : 1,
                cursor: locked ? 'default' : 'grab',
                zIndex: 20,
              }}
            >
              <div
                className="w-9 h-9 flex items-center justify-center font-bold text-sm transition-all duration-150"
                style={{
                  background: `linear-gradient(135deg, ${accentColor}50 0%, ${accentColor}90 50%, ${accentColor}70 100%)`,
                  border: `2px solid ${accentColor}`,
                  color: '#fef3c7',
                  clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                  boxShadow: `0 0 8px ${accentColor}60, 0 0 16px ${accentColor}30`,
                }}
              >
                x{marker.card}
              </div>
              {!locked && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveMarker(marker.id);
                  }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-700/90 border border-slate-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} className="text-slate-300" />
                </button>
              )}
            </div>
          ))}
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
              floatingMarkers={floatingMarkers}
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
              className="w-12 h-12 flex items-center justify-center text-white font-bold text-base shadow-xl"
              style={{
                backgroundColor: accentColor + '80',
                border: `2px solid ${accentColor}`,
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

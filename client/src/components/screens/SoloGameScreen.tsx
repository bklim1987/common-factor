import { useState, useRef, useMemo, useCallback } from 'react';
import { Send, RefreshCw, Home } from 'lucide-react';
import type { SoloGameState, Position, PuzzleNumber, Placements, MultiplierCard, Difficulty } from '../../types/game';
import TriangleSVG from '../game/TriangleSVG';
import NumberPool from '../game/NumberPool';
import MultiplierPool from '../game/MultiplierPool';
import Timer from '../game/Timer';
import CycleButtons from '../game/CycleButtons';
import { useTouchDrag } from '../../hooks/useTouchDrag';
import type { TrailPoint } from '../../hooks/useTouchDrag';

const BASIC_POOL: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const ADVANCED_POOL: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];

function countAvailableOnes(placements: Placements, difficulty: Difficulty): number {
  const pool = difficulty === 'advanced' ? ADVANCED_POOL : BASIC_POOL;
  const onesInPool = pool.filter(n => n === 1).length;
  const placedOnes = Object.values(placements).filter(v => v === 1).length;
  return onesInPool - placedOnes;
}

interface SoloGameScreenProps {
  state: SoloGameState;
  onPlace: (position: Position, num: PuzzleNumber | null) => void;
  onSwap: (from: Position, to: Position) => void;
  onSubmit: () => void;
  onPlaceMultiplier: (position: Position, card: MultiplierCard) => void;
  onRemoveMultiplier: (position: Position) => void;
  onPeelMultiplier: (position: Position) => MultiplierCard | null;
  onHome?: () => void;
}

export default function SoloGameScreen({
  state,
  onPlace,
  onSwap,
  onSubmit,
  onPlaceMultiplier,
  onRemoveMultiplier,
  onPeelMultiplier,
  onHome,
}: SoloGameScreenProps) {
  const { puzzle, placements, multiplierPlacements, currentRound, roundStartTime, phase, roundResults, difficulty } = state;

  const [activeNumber, setActiveNumber] = useState<PuzzleNumber | null>(null);
  const [activeMultiplier, setActiveMultiplier] = useState<MultiplierCard | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<Position | null>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const availableOnes = useMemo(() => countAvailableOnes(placements, difficulty), [placements, difficulty]);

  const canAutoFillOneAt = useCallback((position: Position): boolean => {
    return placements[position] == null && availableOnes > 0;
  }, [placements, availableOnes]);

  const locked = phase === 'correct';
  const isWrong = phase === 'wrong';
  const isCorrect = phase === 'correct';
  const isAdvanced = difficulty === 'advanced';
  const accentColor = '#7c3aed';

  const handleCircleClick = useCallback((position: Position) => {
    if (locked) return;

    const hasNumber = placements[position] != null;
    const hasMultiplier = (multiplierPlacements[position]?.length ?? 0) > 0;

    if (activeMultiplier !== null) {
      if (hasNumber || isAdvanced) {
        onPlaceMultiplier(position, activeMultiplier);
        setActiveMultiplier(null);
      } else if (canAutoFillOneAt(position)) {
        onPlace(position, 1 as PuzzleNumber);
        onPlaceMultiplier(position, activeMultiplier);
        setActiveMultiplier(null);
      }
      return;
    }

    if (activeNumber !== null) {
      onPlace(position, activeNumber);
      setActiveNumber(null);
      return;
    }

    if (hasNumber) {
      onPlace(position, null);
    } else if (hasMultiplier) {
      onRemoveMultiplier(position);
    }
  }, [activeMultiplier, activeNumber, locked, isAdvanced, placements, multiplierPlacements, canAutoFillOneAt, onPlace, onPlaceMultiplier, onRemoveMultiplier]);

  const handleNumberClick = useCallback((num: PuzzleNumber) => {
    if (locked) return;

    if (activeMultiplier !== null) {
      setActiveMultiplier(null);
    }

    setActiveNumber(activeNumber === num ? null : num);
  }, [locked, activeMultiplier, activeNumber]);

  const handleMultiplierClick = useCallback((card: MultiplierCard) => {
    if (locked) return;
    setActiveMultiplier(activeMultiplier === card ? null : card);
    setActiveNumber(null);
  }, [locked, activeMultiplier]);

  const {
    touchDrag,
    dragTrail,
    startTracking,
    startTrackingMultiplier,
    startTrackingPeelMultiplier,
    startTapTracking,
    startMouseTracking,
    startMouseTrackingMultiplier,
    startMouseTrackingPeelMultiplier,
    startClickTracking,
  } = useTouchDrag(
    svgContainerRef,
    onPlace,
    onSwap,
    onPlaceMultiplier,
    onPeelMultiplier,
    canAutoFillOneAt,
    handleCircleClick,
    handleNumberClick,
    handleMultiplierClick,
  );

  if (!puzzle) return null;

  const allFilled = Object.keys(placements).length === 6;
  const effectiveDragOver = touchDrag?.overPosition ?? dragOverPosition;
  const activeTouchIsMultiplier = touchDrag?.source === 'multiplier-pool';
  const totalCompleted = roundResults.length;

  const handleDragOverCircle = (position: Position, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverPosition(position);
  };

  const handleDropOnCircle = (position: Position, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverPosition(null);

    const multiplierStr = e.dataTransfer.getData('multiplier');
    const source = e.dataTransfer.getData('source');
    const sourcePos = e.dataTransfer.getData('sourcePosition');

    if (multiplierStr && source === 'multiplier-pool') {
      const card = Number(multiplierStr) as MultiplierCard;
      onPlaceMultiplier(position, card);
      return;
    }

    if (multiplierStr && source === 'circle-multiplier-peel' && sourcePos) {
      const card = Number(multiplierStr) as MultiplierCard;
      if (sourcePos !== position) {
        onPeelMultiplier(sourcePos as Position);
        onPlaceMultiplier(position, card);
      }
      return;
    }

    const numStr = e.dataTransfer.getData('number');

    if (numStr) {
      const num = Number(numStr) as PuzzleNumber;
      if (source === 'circle' && sourcePos) {
        onSwap(sourcePos as Position, position);
      } else {
        onPlace(position, num);
      }
    }
  };

  const handleDragStartFromCircle = (position: Position, _num: PuzzleNumber, e: React.DragEvent) => {
    e.dataTransfer.setData('number', String(_num));
    e.dataTransfer.setData('source', 'circle');
    e.dataTransfer.setData('sourcePosition', position);
    const ghost = document.createElement('div');
    ghost.style.cssText = `
      position: fixed; top: -1000px; left: -1000px;
      width: 56px; height: 56px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      background-color: ${accentColor};
      color: #ffffff; font-weight: bold; font-size: 20px;
      opacity: 0.85; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    ghost.textContent = String(_num);
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 28, 28);
    requestAnimationFrame(() => document.body.removeChild(ghost));
  };

  const handlePeelMultiplierDragStart = (position: Position, card: MultiplierCard, e: React.DragEvent) => {
    e.dataTransfer.setData('multiplier', String(card));
    e.dataTransfer.setData('source', 'circle-multiplier-peel');
    e.dataTransfer.setData('sourcePosition', position);
    const ghost = document.createElement('div');
    ghost.style.cssText = `
      position: fixed; top: -1000px; left: -1000px;
      width: 48px; height: 48px;
      display: flex; align-items: center; justify-content: center;
      background-color: ${accentColor}80;
      border: 2px solid ${accentColor};
      color: #ffffff; font-weight: bold; font-size: 14px;
      clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
      opacity: 0.9;
    `;
    ghost.textContent = `×${card}`;
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 24, 24);
    requestAnimationFrame(() => document.body.removeChild(ghost));
  };

  const handleEmptySpaceDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const source = e.dataTransfer.getData('source');
    const sourcePos = e.dataTransfer.getData('sourcePosition');
    if (source === 'circle' && sourcePos) {
      onPlace(sourcePos as Position, null);
    }
    if (source === 'circle-multiplier-peel' && sourcePos) {
      onPeelMultiplier(sourcePos as Position);
    }
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#1a0533] via-[#2d1052] to-[#0f172a] flex flex-col overflow-auto"
      onContextMenu={(e) => e.preventDefault()}
      onDragOver={(e) => !locked && e.preventDefault()}
      onDrop={(e) => !locked && handleEmptySpaceDrop(e)}
    >
      <div className="flex items-center justify-between py-3 px-4 bg-purple-950/80 border-b border-purple-800/50 shadow-sm">
        <div className="flex items-center gap-2">
          {onHome && (
            <button
              onClick={onHome}
              className="text-purple-400/70 hover:text-purple-300 transition-colors p-1 mr-1 flex items-center gap-1 text-xs"
              data-testid="button-home"
              title="返回首页"
            >
              <Home size={14} />
              <span>回到首页</span>
            </button>
          )}
          <span className="text-purple-400 font-bold text-base">{state.playerName}</span>
          <span className="text-purple-300/70 text-xs bg-purple-800/50 px-2 py-0.5 rounded-full">
            Training
          </span>
          {isAdvanced && (
            <span className="text-amber-400 text-xs bg-amber-900/30 px-2 py-0.5 rounded-full font-medium border border-amber-700/40">
              Advanced
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-purple-200 text-sm font-medium">
            Q{currentRound}
          </span>
          {totalCompleted > 0 && (
            <span className="text-purple-300 text-xs bg-purple-800/40 px-2 py-0.5 rounded-full font-medium">
              Done: {totalCompleted}
            </span>
          )}
        </div>
      </div>

      {isWrong && (
        <div className="bg-red-900/30 border-b border-red-500/30 px-4 py-3 flex items-center justify-center gap-2">
          <span className="text-red-400 font-bold text-sm">Incorrect — keep adjusting!</span>
          <span className="text-red-300/70 text-xs">(Attempt {state.currentAttempts})</span>
        </div>
      )}

      {isCorrect && (
        <div className="bg-purple-800/30 border-b border-purple-500/30 px-4 py-3 flex items-center justify-center gap-2">
          <span className="text-purple-300 font-bold text-sm">Correct!</span>
          {state.currentAttempts > 1 && (
            <span className="text-purple-300/70 text-xs">({state.currentAttempts} attempts)</span>
          )}
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 gap-3">
        <div className="self-end mr-2">
          <Timer
            startTime={roundStartTime}
            frozen={isCorrect}
            frozenMs={isCorrect && roundResults.length > 0 ? roundResults[roundResults.length - 1].timeMs : null}
          />
        </div>

        <div ref={svgContainerRef} className="w-full max-w-[360px] relative touch-none">
          <TriangleSVG
            products={puzzle.products}
            placements={placements}
            multiplierPlacements={multiplierPlacements}
            activeNumber={activeNumber}
            activeMultiplier={activeTouchIsMultiplier ? (touchDrag?.number as MultiplierCard) : activeMultiplier}
            dragOverPosition={effectiveDragOver}
            locked={locked}
            accentColor={accentColor}
            dragOverColor="#d97706"
            isAdvanced={isAdvanced}
            canAutoFillOneAt={isAdvanced ? canAutoFillOneAt : undefined}
            onCircleClick={handleCircleClick}
            onDragOver={handleDragOverCircle}
            onDrop={handleDropOnCircle}
            onDragLeave={() => setDragOverPosition(null)}
            onDragStart={handleDragStartFromCircle}
            onTouchStartCircle={(pos, num, e) => !locked && startTracking(pos, num, e)}
            onTouchStartCircleTap={!locked ? (pos, e) => startTapTracking('circle', e, pos) : undefined}
            onMouseDownCircle={!locked ? (pos, num, e) => startMouseTracking(pos, num, e) : undefined}
            onMouseDownCircleTap={!locked ? (pos, e) => startClickTracking('circle', e, pos) : undefined}
            onRemoveMultiplier={!locked ? onRemoveMultiplier : undefined}
            onPeelMultiplierDragStart={!locked && isAdvanced ? handlePeelMultiplierDragStart : undefined}
            onPeelMultiplierTouchStart={!locked && isAdvanced ? (pos, card, e) => startTrackingPeelMultiplier(pos, card, e) : undefined}
            onPeelMultiplierMouseDown={!locked && isAdvanced ? (pos, card, e) => startMouseTrackingPeelMultiplier(pos, card, e) : undefined}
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
          className="w-full max-w-[360px] touch-none"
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
            activeNumber={activeNumber}
            onDragStart={() => {}}
            onNumberClick={handleNumberClick}
            onTouchStartNumber={(num, e) => !locked && startTracking('pool', num, e)}
            onTouchStartNumberTap={!locked ? (num, e) => startTapTracking('number', e, undefined, num) : undefined}
            onMouseDownNumber={!locked ? (num, e) => startMouseTracking('pool', num, e) : undefined}
            onMouseDownNumberTap={!locked ? (num, e) => startClickTracking('number', e, undefined, num) : undefined}
          />
        </div>

        {isAdvanced && (
          <div className="w-full max-w-[360px]">
            <MultiplierPool
              multiplierPlacements={multiplierPlacements}
              locked={locked}
              accentColor={accentColor}
              activeMultiplier={activeMultiplier}
              onMultiplierClick={handleMultiplierClick}
              onDragStart={() => {}}
              onTouchStart={(card, e) => !locked && startTrackingMultiplier(card, e)}
              onTouchStartTap={!locked ? (card, e) => startTapTracking('multiplier', e, undefined, undefined, card) : undefined}
              onMouseDown={!locked ? (card, e) => startMouseTrackingMultiplier(card, e) : undefined}
              onMouseDownTap={!locked ? (card, e) => startClickTracking('multiplier', e, undefined, undefined, card) : undefined}
            />
          </div>
        )}

        {!isCorrect && (
          <button
            onClick={onSubmit}
            disabled={!allFilled}
            className="flex items-center gap-2 px-8 py-3 rounded-xl text-white font-bold text-base transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95 mt-2"
            style={{
              backgroundColor: isWrong
                ? (allFilled ? '#ef4444' : '#9ca3af')
                : (allFilled ? accentColor : '#9ca3af'),
            }}
          >
            {isWrong ? (
              <>
                <RefreshCw size={18} />
                Resubmit
              </>
            ) : (
              <>
                <Send size={18} />
                Submit
              </>
            )}
          </button>
        )}
      </div>

      <DragTrail trail={dragTrail} accentColor={accentColor} />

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
    </div>
  );
}

function DragTrail({ trail, accentColor }: { trail: TrailPoint[]; accentColor: string }) {
  if (trail.length < 2) return null;
  const now = Date.now();
  return (
    <>
      {trail.map((pt, i) => {
        const age = now - pt.t;
        const ageFactor = Math.max(0, 1 - age / 400);
        const indexFactor = trail.length > 1 ? i / (trail.length - 1) : 1;
        const size = (6 + indexFactor * 10) * ageFactor;
        const opacity = (0.15 + indexFactor * 0.5) * ageFactor;
        const scale = size / 16;
        if (scale < 0.0625 || opacity < 0.02) return null;
        return (
          <div
            key={i}
            className="fixed pointer-events-none z-40 rounded-full"
            style={{
              left: pt.x,
              top: pt.y,
              width: 16,
              height: 16,
              background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)`,
              opacity,
              transform: `translate(-50%, -50%) scale(${scale})`,
              willChange: 'transform, opacity',
            }}
          />
        );
      })}
    </>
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

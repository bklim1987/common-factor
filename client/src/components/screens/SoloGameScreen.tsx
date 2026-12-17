import { Send, RefreshCw, Home } from 'lucide-react';
import type { SoloGameState, Position, PuzzleNumber, MultiplierCard } from '../../types/game';
import TriangleSVG from '../game/TriangleSVG';
import NumberPool from '../game/NumberPool';
import MultiplierPool from '../game/MultiplierPool';
import Timer from '../game/Timer';
import CycleButtonsOverlay from '../game/CycleButtonsOverlay';
import DragTrail from '../game/DragTrail';
import DragPreview from '../game/DragPreview';
import { useBoardInteraction } from '../../hooks/useBoardInteraction';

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
  const {
    puzzle,
    placements,
    multiplierPlacements,
    currentRound,
    roundStartTime,
    phase,
    roundResults,
    difficulty,
  } = state;

  const locked = phase === 'correct';
  const isWrong = phase === 'wrong';
  const isCorrect = phase === 'correct';
  const isAdvanced = difficulty === 'advanced';
  const accentColor = '#f59e0b';

  const board = useBoardInteraction({
    placements,
    multiplierPlacements,
    locked,
    isAdvanced,
    accentColor,
    onPlace,
    onSwap,
    onPlaceMultiplier,
    onRemoveMultiplier,
    onPeelMultiplier,
  });

  if (!puzzle) return null;

  const totalCompleted = roundResults.length;

  return (
    <div
      className="min-h-screen nm-bg is-quiet flex flex-col overflow-auto"
      onContextMenu={(e) => e.preventDefault()}
      onDragOver={(e) => !locked && e.preventDefault()}
      onDrop={(e) => !locked && board.handleEmptySpaceDrop(e)}
    >
      <div className="flex items-center justify-between py-3 px-4 bg-slate-900/80 border-b border-slate-400/20 shadow-sm">
        <div className="flex items-center gap-2">
          {onHome && (
            <button
              onClick={onHome}
              className="text-amber-400/70 hover:text-amber-300 transition-colors p-1 mr-1 flex items-center gap-1 text-xs"
              data-testid="button-home"
              title="返回首页"
            >
              <Home size={14} />
              <span>回到首页</span>
            </button>
          )}
          <span className="text-amber-400 font-bold text-base">{state.playerName}</span>
          <span className="text-amber-300/70 text-xs bg-amber-800/50 px-2 py-0.5 rounded-full">
            Training
          </span>
          {isAdvanced && (
            <span className="text-amber-400 text-xs bg-amber-900/30 px-2 py-0.5 rounded-full font-medium border border-amber-700/40">
              Advanced
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-amber-200 text-sm font-medium">
            Q{currentRound}
          </span>
          {totalCompleted > 0 && (
            <span className="text-amber-300 text-xs bg-amber-800/40 px-2 py-0.5 rounded-full font-medium">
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
        <div className="bg-amber-800/30 border-b border-amber-500/30 px-4 py-3 flex items-center justify-center gap-2">
          <span className="text-amber-300 font-bold text-sm">Correct!</span>
          {state.currentAttempts > 1 && (
            <span className="text-amber-300/70 text-xs">({state.currentAttempts} attempts)</span>
          )}
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 gap-3">
        <div className="self-end mr-2">
          <Timer
            startTime={roundStartTime}
            frozen={isCorrect}
            frozenMs={
              isCorrect && roundResults.length > 0
                ? roundResults[roundResults.length - 1].timeMs
                : null
            }
          />
        </div>

        <div ref={board.svgContainerRef} className="w-full max-w-[360px] relative touch-none">
          <TriangleSVG
            products={puzzle.products}
            placements={placements}
            multiplierPlacements={multiplierPlacements}
            activeNumber={board.activeNumber}
            activeMultiplier={board.displayActiveMultiplier}
            dragOverPosition={board.effectiveDragOver}
            locked={locked}
            accentColor={accentColor}
            dragOverColor="#0ea5e9"
            isAdvanced={isAdvanced}
            canAutoFillOneAt={isAdvanced ? board.canAutoFillOneAt : undefined}
            onCircleClick={board.handleCircleClick}
            onDragOver={board.handleDragOverCircle}
            onDrop={board.handleDropOnCircle}
            onDragLeave={board.clearDragOver}
            onDragStart={board.handleDragStartFromCircle}
            onTouchStartCircle={(pos, num, e) => !locked && board.startTracking(pos, num, e)}
            onTouchStartCircleTap={
              !locked ? (pos, e) => board.startTapTracking('circle', e, pos) : undefined
            }
            onMouseDownCircle={
              !locked ? (pos, num, e) => board.startMouseTracking(pos, num, e) : undefined
            }
            onMouseDownCircleTap={
              !locked ? (pos, e) => board.startClickTracking('circle', e, pos) : undefined
            }
            onRemoveMultiplier={!locked ? onRemoveMultiplier : undefined}
            onPeelMultiplierDragStart={
              !locked && isAdvanced ? board.handlePeelMultiplierDragStart : undefined
            }
            onPeelMultiplierTouchStart={
              !locked && isAdvanced
                ? (pos, card, e) => board.startTrackingPeelMultiplier(pos, card, e)
                : undefined
            }
            onPeelMultiplierMouseDown={
              !locked && isAdvanced
                ? (pos, card, e) => board.startMouseTrackingPeelMultiplier(pos, card, e)
                : undefined
            }
          />
          <CycleButtonsOverlay
            placements={placements}
            locked={locked}
            accentColor={accentColor}
            difficulty={board.difficulty}
            onPlace={onPlace}
            onRemoveMultiplier={onRemoveMultiplier}
          />
        </div>

        <div
          className="w-full max-w-[360px] touch-none"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.stopPropagation();
            board.handleEmptySpaceDrop(e);
          }}
        >
          <NumberPool
            placements={placements}
            locked={locked}
            accentColor={accentColor}
            difficulty={board.difficulty}
            activeNumber={board.activeNumber}
            onDragStart={() => {}}
            onNumberClick={board.handleNumberClick}
            onTouchStartNumber={(num, e) => !locked && board.startTracking('pool', num, e)}
            onTouchStartNumberTap={
              !locked
                ? (num, e) => board.startTapTracking('number', e, undefined, num)
                : undefined
            }
            onMouseDownNumber={
              !locked ? (num, e) => board.startMouseTracking('pool', num, e) : undefined
            }
            onMouseDownNumberTap={
              !locked
                ? (num, e) => board.startClickTracking('number', e, undefined, num)
                : undefined
            }
          />
        </div>

        {isAdvanced && (
          <div className="w-full max-w-[360px]">
            <MultiplierPool
              multiplierPlacements={multiplierPlacements}
              locked={locked}
              accentColor={accentColor}
              activeMultiplier={board.activeMultiplier}
              onMultiplierClick={board.handleMultiplierClick}
              onDragStart={() => {}}
              onTouchStart={(card, e) => !locked && board.startTrackingMultiplier(card, e)}
              onTouchStartTap={
                !locked
                  ? (card, e) =>
                      board.startTapTracking('multiplier', e, undefined, undefined, card)
                  : undefined
              }
              onMouseDown={
                !locked
                  ? (card, e) => board.startMouseTrackingMultiplier(card, e)
                  : undefined
              }
              onMouseDownTap={
                !locked
                  ? (card, e) =>
                      board.startClickTracking('multiplier', e, undefined, undefined, card)
                  : undefined
              }
            />
          </div>
        )}

        {!isCorrect && (
          <button
            onClick={onSubmit}
            disabled={!board.allFilled}
            className="flex items-center gap-2 px-8 py-3 rounded-xl text-white font-bold text-base transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95 mt-2"
            style={{
              backgroundColor: isWrong
                ? board.allFilled
                  ? '#ef4444'
                  : '#9ca3af'
                : board.allFilled
                  ? accentColor
                  : '#9ca3af',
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

      <DragTrail trail={board.dragTrail} accentColor={accentColor} />
      {board.touchDrag && (
        <DragPreview
          touchDrag={board.touchDrag}
          accentColor={accentColor}
          multiplierStyle="solo"
        />
      )}
    </div>
  );
}

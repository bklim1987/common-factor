import { Send, Lock } from 'lucide-react';
import type {
  Puzzle,
  Placements,
  Position,
  PuzzleNumber,
  MultiplierPlacements,
  MultiplierCard,
} from '../../types/game';
import TriangleSVG from './TriangleSVG';
import NumberPool from './NumberPool';
import MultiplierPool from './MultiplierPool';
import Timer, { CountdownBar } from './Timer';
import CycleButtonsOverlay from './CycleButtonsOverlay';
import DragTrail from './DragTrail';
import DragPreview from './DragPreview';
import { useBoardInteraction } from '../../hooks/useBoardInteraction';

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
  opponentAccentColor?: string;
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
  opponentAccentColor,
  isAdvanced,
  onPlace,
  onSwap,
  onSubmit,
  onPlaceMultiplier,
  onRemoveMultiplier,
  onPeelMultiplier,
}: PlayerBoardProps) {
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

  return (
    <div
      className="flex flex-col h-full px-3 py-3"
      onDragOver={(e) => !locked && e.preventDefault()}
      onDrop={(e) => !locked && board.handleEmptySpaceDrop(e)}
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
          ref={board.svgContainerRef}
          className="w-full max-w-[420px] relative touch-none"
        >
          <TriangleSVG
            products={puzzle.products}
            placements={placements}
            multiplierPlacements={multiplierPlacements}
            activeNumber={board.activeNumber}
            activeMultiplier={board.displayActiveMultiplier}
            dragOverPosition={board.effectiveDragOver}
            locked={locked}
            accentColor={accentColor}
            dragOverColor={opponentAccentColor}
            isAdvanced={isAdvanced}
            canAutoFillOneAt={isAdvanced ? board.canAutoFillOneAt : undefined}
            onCircleClick={board.handleCircleClick}
            onDragOver={board.handleDragOverCircle}
            onDrop={board.handleDropOnCircle}
            onDragLeave={board.clearDragOver}
            onDragStart={board.handleDragStartFromCircle}
            onTouchStartCircle={(pos, num, e) =>
              !locked && board.startTracking(pos, num, e)
            }
            onTouchStartCircleTap={
              !locked
                ? (pos, e) => board.startTapTracking('circle', e, pos)
                : undefined
            }
            onMouseDownCircle={
              !locked
                ? (pos, num, e) => board.startMouseTracking(pos, num, e)
                : undefined
            }
            onMouseDownCircleTap={
              !locked
                ? (pos, e) => board.startClickTracking('circle', e, pos)
                : undefined
            }
            onRemoveMultiplier={!locked ? onRemoveMultiplier : undefined}
            onPeelMultiplierDragStart={
              !locked && isAdvanced
                ? board.handlePeelMultiplierDragStart
                : undefined
            }
            onPeelMultiplierTouchStart={
              !locked && isAdvanced
                ? (pos, card, e) =>
                    board.startTrackingPeelMultiplier(pos, card, e)
                : undefined
            }
            onPeelMultiplierMouseDown={
              !locked && isAdvanced
                ? (pos, card, e) =>
                    board.startMouseTrackingPeelMultiplier(pos, card, e)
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
          className="w-full max-w-[420px] touch-none"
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
            onTouchStartNumber={(num, e) =>
              !locked && board.startTracking('pool', num, e)
            }
            onTouchStartNumberTap={
              !locked
                ? (num, e) => board.startTapTracking('number', e, undefined, num)
                : undefined
            }
            onMouseDownNumber={
              !locked
                ? (num, e) => board.startMouseTracking('pool', num, e)
                : undefined
            }
            onMouseDownNumberTap={
              !locked
                ? (num, e) =>
                    board.startClickTracking('number', e, undefined, num)
                : undefined
            }
          />
        </div>

        {isAdvanced && (
          <div className="w-full max-w-[420px]">
            <MultiplierPool
              multiplierPlacements={multiplierPlacements}
              locked={locked}
              accentColor={accentColor}
              activeMultiplier={board.activeMultiplier}
              onMultiplierClick={board.handleMultiplierClick}
              onDragStart={() => {}}
              onTouchStart={(card, e) =>
                !locked && board.startTrackingMultiplier(card, e)
              }
              onTouchStartTap={
                !locked
                  ? (card, e) =>
                      board.startTapTracking(
                        'multiplier',
                        e,
                        undefined,
                        undefined,
                        card,
                      )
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
                      board.startClickTracking(
                        'multiplier',
                        e,
                        undefined,
                        undefined,
                        card,
                      )
                  : undefined
              }
            />
          </div>
        )}

        {!submitted && (
          <button
            onClick={onSubmit}
            onTouchEnd={(e) => {
              if (board.allFilled) {
                e.preventDefault();
                onSubmit();
              }
            }}
            disabled={!board.allFilled}
            className="flex items-center gap-2 px-8 py-3 rounded-xl text-white font-bold text-base transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
            style={{
              backgroundColor: board.allFilled ? accentColor : '#9ca3af',
            }}
          >
            <Send size={18} />
            SUBMIT
          </button>
        )}
      </div>

      <DragTrail trail={board.dragTrail} accentColor={accentColor} />
      {board.touchDrag && (
        <DragPreview touchDrag={board.touchDrag} accentColor={accentColor} />
      )}
    </div>
  );
}

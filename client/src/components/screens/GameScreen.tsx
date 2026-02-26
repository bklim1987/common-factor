import { Home } from 'lucide-react';
import type { GameState, Position, PuzzleNumber, MultiplierCard } from '../../types/game';
import PlayerBoard from '../game/PlayerBoard';

interface GameScreenProps {
  state: GameState;
  onPlace: (player: 'player1' | 'player2', position: Position, num: PuzzleNumber | null) => void;
  onSwap: (player: 'player1' | 'player2', from: Position, to: Position) => void;
  onSubmit: (player: 'player1' | 'player2') => void;
  onPlaceMultiplier: (player: 'player1' | 'player2', position: Position, card: MultiplierCard) => void;
  onRemoveMultiplier: (player: 'player1' | 'player2', position: Position) => void;
  onPeelMultiplier: (player: 'player1' | 'player2', position: Position) => MultiplierCard | null;
  onHome?: () => void;
}

export default function GameScreen({
  state,
  onPlace,
  onSwap,
  onSubmit,
  onPlaceMultiplier,
  onRemoveMultiplier,
  onPeelMultiplier,
  onHome,
}: GameScreenProps) {
  const { player1, player2, player1Puzzle, player2Puzzle, currentRound, totalRounds, roundResults, roundStartTime, opponentDeadline, difficulty } = state;

  if (!player1Puzzle || !player2Puzzle) return null;

  const p1Score = roundResults.filter((r) => r.winner === 'player1').length;
  const p2Score = roundResults.filter((r) => r.winner === 'player2').length;

  const showP1CountdownBar = !player1.submitted && player2.submitted && opponentDeadline != null;
  const showP2CountdownBar = !player2.submitted && player1.submitted && opponentDeadline != null;
  const isAdvanced = difficulty === 'advanced';

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col overflow-hidden" onContextMenu={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between py-2 px-4 bg-slate-800/80 border-b border-slate-700/50 shadow-sm">
        {onHome ? (
          <button
            onClick={onHome}
            className="text-slate-500 hover:text-slate-300 transition-colors p-1"
            data-testid="button-home"
            title="返回首页"
          >
            <Home size={16} />
          </button>
        ) : <div className="w-6" />}
        <div className="flex items-center gap-4">
          {totalRounds > 1 && (
            <span className="text-white font-bold text-lg tabular-nums">
              {p1Score} - {p2Score}
            </span>
          )}
          <span className="text-slate-300 text-sm">
            Round {currentRound}/{totalRounds}
          </span>
          {isAdvanced && (
            <span className="text-amber-400 text-xs bg-amber-900/30 px-2 py-0.5 rounded-full font-medium border border-amber-700/40">
              Advanced
            </span>
          )}
        </div>
        <div className="w-6" />
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 border-r border-slate-600 overflow-y-auto">
          <PlayerBoard
            playerName={player1.name}
            puzzle={player1Puzzle}
            placements={player1.placements}
            multiplierPlacements={player1.multiplierPlacements}
            submitted={player1.submitted}
            timeMs={player1.timeMs}
            roundStartTime={roundStartTime}
            opponentDeadline={opponentDeadline}
            showCountdownBar={showP1CountdownBar}
            locked={player1.submitted}
            accentColor="#d97706"
            opponentAccentColor="#10b981"
            isAdvanced={isAdvanced}
            onPlace={(pos, num) => onPlace('player1', pos, num)}
            onSwap={(from, to) => onSwap('player1', from, to)}
            onSubmit={() => onSubmit('player1')}
            onPlaceMultiplier={(pos, card) => onPlaceMultiplier('player1', pos, card)}
            onRemoveMultiplier={(pos) => onRemoveMultiplier('player1', pos)}
            onPeelMultiplier={(pos) => onPeelMultiplier('player1', pos)}
          />
        </div>

        <div className="w-px bg-gradient-to-b from-amber-400 via-slate-600 to-teal-400/80" />

        <div className="flex-1 overflow-y-auto">
          <PlayerBoard
            playerName={player2.name}
            puzzle={player2Puzzle}
            placements={player2.placements}
            multiplierPlacements={player2.multiplierPlacements}
            submitted={player2.submitted}
            timeMs={player2.timeMs}
            roundStartTime={roundStartTime}
            opponentDeadline={opponentDeadline}
            showCountdownBar={showP2CountdownBar}
            locked={player2.submitted}
            accentColor="#10b981"
            opponentAccentColor="#d97706"
            isAdvanced={isAdvanced}
            onPlace={(pos, num) => onPlace('player2', pos, num)}
            onSwap={(from, to) => onSwap('player2', from, to)}
            onSubmit={() => onSubmit('player2')}
            onPlaceMultiplier={(pos, card) => onPlaceMultiplier('player2', pos, card)}
            onRemoveMultiplier={(pos) => onRemoveMultiplier('player2', pos)}
            onPeelMultiplier={(pos) => onPeelMultiplier('player2', pos)}
          />
        </div>
      </div>
    </div>
  );
}

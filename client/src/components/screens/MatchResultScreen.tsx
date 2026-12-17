import { useEffect } from 'react';
import { Trophy, RotateCcw } from 'lucide-react';
import type { GameState, RoundResult } from '../../types/game';
import { playWinner, playDraw, playerSide } from '../../lib/sounds';

interface MatchResultScreenProps {
  state: GameState;
  onPlayAgain: () => void;
}

export default function MatchResultScreen({
  state,
  onPlayAgain,
}: MatchResultScreenProps) {
  const { player1, player2, roundResults, mode } = state;

  const p1Wins = roundResults.filter((r) => r.winner === 'player1').length;
  const p2Wins = roundResults.filter((r) => r.winner === 'player2').length;
  let overallWinner: 'player1' | 'player2' | 'draw';
  if (p1Wins > p2Wins) overallWinner = 'player1';
  else if (p2Wins > p1Wins) overallWinner = 'player2';
  else overallWinner = 'draw';

  useEffect(() => {
    if (overallWinner === 'draw') {
      playDraw();
    } else {
      playWinner(playerSide(overallWinner));
    }
  }, [overallWinner]);

  const winnerName =
    overallWinner === 'player1'
      ? player1.name
      : overallWinner === 'player2'
        ? player2.name
        : null;

  const winnerColor =
    overallWinner === 'player1'
      ? '#f59e0b'
      : overallWinner === 'player2'
        ? '#0ea5e9'
        : '#64748b';

  return (
    <div className="min-h-screen nm-bg flex items-center justify-center p-6">
      <div className="max-w-lg w-full text-center">
        <div
          className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6"
          style={{
            background: `linear-gradient(135deg, ${winnerColor}40, ${winnerColor}20)`,
            border: `3px solid ${winnerColor}`,
          }}
        >
          <Trophy size={44} style={{ color: winnerColor }} />
        </div>

        {winnerName ? (
          <>
            <h1 className="text-4xl font-extrabold text-white mb-2">
              {winnerName} Wins!
            </h1>
            <p className="text-slate-400 text-lg mb-8">
              {mode === 'bo3'
                ? `Final score: ${p1Wins} - ${p2Wins}`
                : 'Congratulations on the victory!'}
            </p>
          </>
        ) : (
          <>
            <h1 className="text-4xl font-extrabold text-white mb-2">
              It's a Draw!
            </h1>
            <p className="text-slate-400 text-lg mb-8">
              Both players matched evenly.
            </p>
          </>
        )}

        {mode === 'bo3' && (
          <div className="bg-slate-800/60 rounded-xl p-6 mb-8 border border-slate-700/50">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400">
                  <th className="py-2 text-left">Round</th>
                  <th className="py-2" style={{ color: '#f59e0b' }}>
                    {player1.name}
                  </th>
                  <th className="py-2" style={{ color: '#0ea5e9' }}>
                    {player2.name}
                  </th>
                  <th className="py-2 text-right">Winner</th>
                </tr>
              </thead>
              <tbody>
                {roundResults.map((r) => (
                  <RoundRow
                    key={r.roundNumber}
                    result={r}
                    p1Name={player1.name}
                    p2Name={player2.name}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          onClick={onPlayAgain}
          className="inline-flex items-center gap-2 px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <RotateCcw size={18} />
          Play Again
        </button>
      </div>
    </div>
  );
}

function RoundRow({
  result,
  p1Name,
  p2Name,
}: {
  result: RoundResult;
  p1Name: string;
  p2Name: string;
}) {
  const formatTime = (ms: number | null) => {
    if (ms === null) return '--';
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const winnerLabel =
    result.winner === 'player1'
      ? p1Name
      : result.winner === 'player2'
        ? p2Name
        : 'Draw';

  const winnerColor =
    result.winner === 'player1'
      ? '#f59e0b'
      : result.winner === 'player2'
        ? '#0ea5e9'
        : '#64748b';

  return (
    <tr className="border-t border-slate-700/50">
      <td className="py-3 text-left text-slate-300 font-medium">
        #{result.roundNumber}
      </td>
      <td className="py-3 text-center">
        <span
          className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
            result.player1Correct
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-300'
          }`}
        >
          {result.player1Correct ? 'Correct' : 'Wrong'}{' '}
          <span className="text-slate-500">{formatTime(result.player1TimeMs)}</span>
        </span>
      </td>
      <td className="py-3 text-center">
        <span
          className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
            result.player2Correct
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-300'
          }`}
        >
          {result.player2Correct ? 'Correct' : 'Wrong'}{' '}
          <span className="text-slate-500">{formatTime(result.player2TimeMs)}</span>
        </span>
      </td>
      <td className="py-3 text-right font-medium text-sm" style={{ color: winnerColor }}>
        {winnerLabel}
      </td>
    </tr>
  );
}

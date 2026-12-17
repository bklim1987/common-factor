import { useEffect } from 'react';
import { Check, X, Clock, ArrowRight, Trophy } from 'lucide-react';
import type { GameState } from '../../types/game';
import { playWinner, playDraw, playerSide } from '../../lib/sounds';

interface RoundResultScreenProps {
  state: GameState;
  onNextRound: () => void;
  onShowMatchResult: () => void;
}

export default function RoundResultScreen({
  state,
  onNextRound,
  onShowMatchResult,
}: RoundResultScreenProps) {
  const { player1, player2, currentRound, totalRounds, roundResults } = state;
  const latestResult = roundResults[roundResults.length - 1];

  useEffect(() => {
    if (!latestResult) return;
    if (latestResult.winner === 'draw') {
      playDraw();
    } else {
      playWinner(playerSide(latestResult.winner));
    }
  }, [latestResult?.roundNumber, latestResult?.winner]);

  if (!latestResult) return null;

  const hasMoreRounds = currentRound < totalRounds;

  const p1Wins = roundResults.filter((r) => r.winner === 'player1').length;
  const p2Wins = roundResults.filter((r) => r.winner === 'player2').length;
  const earlyWin = p1Wins >= 2 || p2Wins >= 2;

  const formatTime = (ms: number | null) => {
    if (ms === null) return '--';
    const secs = (ms / 1000).toFixed(2);
    return `${secs}s`;
  };

  return (
    <div className="fixed inset-x-0 top-1/4 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto flex flex-col items-center gap-3">
        <div className="bg-slate-800/95 backdrop-blur-md rounded-2xl shadow-[0_4px_30px_rgba(0,0,0,0.4)] border border-slate-700 px-5 py-4 animate-slide-down min-w-[340px]">
          <div className="flex items-center justify-center gap-3 mb-3">
            <h2 className="text-base font-bold text-slate-100">
              Round {latestResult.roundNumber}
            </h2>
            {latestResult.winner !== 'draw' ? (
              <div className="flex items-center gap-1.5 text-emerald-400">
                <Trophy size={15} />
                <span className="font-semibold text-sm">
                  {latestResult.winner === 'player1' ? player1.name : player2.name} wins!
                </span>
              </div>
            ) : (
              <span className="text-slate-400 font-medium text-sm">Draw</span>
            )}
            {totalRounds > 1 && (
              <div className="text-sm font-bold text-slate-300">
                <span style={{ color: '#f59e0b' }}>{p1Wins}</span>
                {' - '}
                <span style={{ color: '#0ea5e9' }}>{p2Wins}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <PlayerResultCard
              name={player1.name}
              correct={latestResult.player1Correct}
              timeMs={latestResult.player1TimeMs}
              isWinner={latestResult.winner === 'player1'}
              accentColor="#f59e0b"
              formatTime={formatTime}
            />
            <div className="flex items-center text-slate-500 font-bold text-xs">VS</div>
            <PlayerResultCard
              name={player2.name}
              correct={latestResult.player2Correct}
              timeMs={latestResult.player2TimeMs}
              isWinner={latestResult.winner === 'player2'}
              accentColor="#0ea5e9"
              formatTime={formatTime}
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {hasMoreRounds && !earlyWin ? (
            <button
              data-testid="button-next-round"
              onClick={onNextRound}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] border border-slate-600"
            >
              Next
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              data-testid="button-show-match-result"
              onClick={onShowMatchResult}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-amber-300 to-orange-500 hover:brightness-105 text-amber-950 shadow-lg shadow-orange-500/30 font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Trophy size={16} />
            </button>
          )}
          {!hasMoreRounds || earlyWin ? (
            <span className="text-white text-xs font-semibold">Results</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PlayerResultCard({
  name,
  correct,
  timeMs,
  isWinner,
  accentColor,
  formatTime,
}: {
  name: string;
  correct: boolean;
  timeMs: number | null;
  isWinner: boolean;
  accentColor: string;
  formatTime: (ms: number | null) => string;
}) {
  return (
    <div
      className="flex-1 rounded-lg px-3 py-3 border-2 transition-all flex flex-col items-center gap-2"
      style={{
        borderColor: isWinner ? accentColor : '#334155',
        backgroundColor: isWinner ? `${accentColor}15` : '#1e293b',
      }}
    >
      <span className="font-bold text-sm" style={{ color: accentColor }}>
        {name}
      </span>
      <div className="flex items-center gap-1.5">
        {correct ? (
          <>
            <div className="w-5 h-5 rounded-full bg-emerald-900/50 flex items-center justify-center">
              <Check size={12} className="text-emerald-400" />
            </div>
            <span className="text-emerald-400 font-medium text-xs">Correct</span>
          </>
        ) : (
          <>
            <div className="w-5 h-5 rounded-full bg-rose-900/50 flex items-center justify-center">
              <X size={12} className="text-rose-300" />
            </div>
            <span className="text-rose-300 font-medium text-xs">
              {timeMs === null ? 'No sub' : 'Wrong'}
            </span>
          </>
        )}
      </div>
      <span className="text-slate-400 text-xs flex items-center gap-0.5">
        <Clock size={11} />
        {formatTime(timeMs)}
      </span>
    </div>
  );
}

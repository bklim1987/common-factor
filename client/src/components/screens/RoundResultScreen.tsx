import { Check, X, Clock, ArrowRight, Trophy } from 'lucide-react';
import type { GameState } from '../../types/game';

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
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_4px_30px_rgba(0,0,0,0.15)] border border-slate-200 px-5 py-4 animate-slide-down">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-bold text-slate-800">
                Round {latestResult.roundNumber}
              </h2>
              {latestResult.winner !== 'draw' ? (
                <div className="flex items-center gap-1.5 text-green-600">
                  <Trophy size={15} />
                  <span className="font-semibold text-sm">
                    {latestResult.winner === 'player1' ? player1.name : player2.name} wins!
                  </span>
                </div>
              ) : (
                <span className="text-slate-500 font-medium text-sm">Draw</span>
              )}
            </div>

            {totalRounds > 1 && (
              <div className="text-sm font-bold text-slate-700">
                <span style={{ color: '#d97706' }}>{p1Wins}</span>
                {' - '}
                <span style={{ color: '#0d9488' }}>{p2Wins}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <PlayerResultCard
              name={player1.name}
              correct={latestResult.player1Correct}
              timeMs={latestResult.player1TimeMs}
              isWinner={latestResult.winner === 'player1'}
              accentColor="#d97706"
              formatTime={formatTime}
            />
            <PlayerResultCard
              name={player2.name}
              correct={latestResult.player2Correct}
              timeMs={latestResult.player2TimeMs}
              isWinner={latestResult.winner === 'player2'}
              accentColor="#0d9488"
              formatTime={formatTime}
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {hasMoreRounds && !earlyWin ? (
            <button
              onClick={onNextRound}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Next
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              onClick={onShowMatchResult}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-teal-500 hover:from-amber-400 hover:to-teal-400 text-white font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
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
      className="rounded-lg px-3 py-2.5 border-2 transition-all"
      style={{
        borderColor: isWinner ? accentColor : '#e2e8f0',
        backgroundColor: isWinner ? `${accentColor}08` : '#fafafa',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-sm" style={{ color: accentColor }}>
          {name}
        </span>
        <div className="flex items-center gap-1.5">
          {correct ? (
            <>
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                <Check size={12} className="text-green-600" />
              </div>
              <span className="text-green-600 font-medium text-xs">Correct</span>
            </>
          ) : (
            <>
              <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center">
                <X size={12} className="text-red-500" />
              </div>
              <span className="text-red-500 font-medium text-xs">
                {timeMs === null ? 'No sub' : 'Wrong'}
              </span>
            </>
          )}
          <span className="text-slate-400 text-xs flex items-center gap-0.5">
            <Clock size={11} />
            {formatTime(timeMs)}
          </span>
        </div>
      </div>
    </div>
  );
}

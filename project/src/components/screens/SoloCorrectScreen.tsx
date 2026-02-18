import { Check, ArrowRight, BarChart3 } from 'lucide-react';
import type { SoloGameState } from '../../types/game';

interface SoloCorrectScreenProps {
  state: SoloGameState;
  countdownSeconds: number | null;
  onNextQuestion: () => void;
  onShowSummary: () => void;
}

export default function SoloCorrectScreen({
  state,
  countdownSeconds,
  onNextQuestion,
  onShowSummary,
}: SoloCorrectScreenProps) {
  const latestResult = state.roundResults[state.roundResults.length - 1];
  if (!latestResult) return null;

  const formatTime = (ms: number) => {
    const secs = (ms / 1000).toFixed(2);
    return `${secs}s`;
  };

  const isCountingDown = countdownSeconds !== null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-md bg-white/95 backdrop-blur-md rounded-t-2xl shadow-[0_-4px_30px_rgba(0,0,0,0.15)] border-t border-slate-200 px-5 py-5 animate-slide-up">
        {/* Success header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
            <Check size={20} className="text-green-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">回答正确！</h2>
            <p className="text-sm text-slate-500">
              用时 {formatTime(latestResult.timeMs)}
              {latestResult.attempts > 1 && ` · ${latestResult.attempts} 次尝试`}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 mb-4 text-sm">
          <div className="flex-1 bg-purple-50 rounded-lg px-3 py-2 text-center">
            <div className="text-purple-600 font-bold text-lg">{state.roundResults.length}</div>
            <div className="text-purple-400 text-xs">已完成</div>
          </div>
          <div className="flex-1 bg-green-50 rounded-lg px-3 py-2 text-center">
            <div className="text-green-600 font-bold text-lg">{formatTime(latestResult.timeMs)}</div>
            <div className="text-green-400 text-xs">本题用时</div>
          </div>
          <div className="flex-1 bg-amber-50 rounded-lg px-3 py-2 text-center">
            <div className="text-amber-600 font-bold text-lg">
              {formatTime(
                Math.round(
                  state.roundResults.reduce((acc, r) => acc + r.timeMs, 0) / state.roundResults.length
                )
              )}
            </div>
            <div className="text-amber-400 text-xs">平均用时</div>
          </div>
        </div>

        {/* Action buttons */}
        {isCountingDown ? (
          <div className="flex items-center justify-center gap-2 py-3 bg-purple-50 rounded-xl">
            <span className="text-purple-600 font-bold text-lg">
              下一题倒计时: {countdownSeconds}s
            </span>
          </div>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={onNextQuestion}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <ArrowRight size={16} />
              再来一题
            </button>
            <button
              onClick={onShowSummary}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <BarChart3 size={16} />
              总结成绩
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

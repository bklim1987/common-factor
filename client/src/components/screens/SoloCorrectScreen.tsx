import { Check, ArrowRight, BarChart3 } from 'lucide-react';
import type { SoloGameState } from '../../types/game';

interface SoloCorrectScreenProps {
  state: SoloGameState;
  onNextQuestion: () => void;
  onShowSummary: () => void;
}

export default function SoloCorrectScreen({
  state,
  onNextQuestion,
  onShowSummary,
}: SoloCorrectScreenProps) {
  const latestResult = state.roundResults[state.roundResults.length - 1];
  if (!latestResult) return null;

  const formatTime = (ms: number) => {
    const secs = (ms / 1000).toFixed(2);
    return `${secs}s`;
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-md bg-slate-800/95 backdrop-blur-md rounded-t-2xl shadow-[0_-4px_30px_rgba(0,0,0,0.4)] border-t border-slate-700 px-5 py-5 animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-green-900/50 border border-green-500/30 flex items-center justify-center">
            <Check size={20} className="text-green-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">回答正确！</h2>
            <p className="text-sm text-slate-400">
              用时 {formatTime(latestResult.timeMs)}
              {latestResult.attempts > 1 && ` · ${latestResult.attempts} 次尝试`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4 text-sm">
          <div className="flex-1 bg-purple-900/40 border border-purple-500/20 rounded-lg px-3 py-2 text-center">
            <div className="text-purple-400 font-bold text-lg">{state.roundResults.length}</div>
            <div className="text-purple-500/70 text-xs">已完成</div>
          </div>
          <div className="flex-1 bg-green-900/40 border border-green-500/20 rounded-lg px-3 py-2 text-center">
            <div className="text-green-400 font-bold text-lg">{formatTime(latestResult.timeMs)}</div>
            <div className="text-green-500/70 text-xs">本题用时</div>
          </div>
          <div className="flex-1 bg-amber-900/40 border border-amber-500/20 rounded-lg px-3 py-2 text-center">
            <div className="text-amber-400 font-bold text-lg">
              {formatTime(
                Math.round(
                  state.roundResults.reduce((acc, r) => acc + r.timeMs, 0) / state.roundResults.length
                )
              )}
            </div>
            <div className="text-amber-500/70 text-xs">平均用时</div>
          </div>
        </div>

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
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] border border-slate-600"
          >
            <BarChart3 size={16} />
            总结成绩
          </button>
        </div>
      </div>
    </div>
  );
}

import { Check, ArrowRight, BarChart3, Clock, Target, TrendingUp } from 'lucide-react';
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

  const avgTime = Math.round(
    state.roundResults.reduce((acc, r) => acc + r.timeMs, 0) / state.roundResults.length
  );

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-md bg-slate-800/95 backdrop-blur-md border-t border-slate-700 px-4 py-3 animate-slide-up">
        <div className="flex items-center gap-3 mb-2.5">
          <div className="w-7 h-7 rounded-full bg-green-900/50 border border-green-500/30 flex items-center justify-center flex-shrink-0">
            <Check size={14} className="text-green-400" />
          </div>
          <span className="text-sm font-bold text-green-400">回答正确！</span>
          <div className="flex items-center gap-3 ml-auto text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Target size={11} />
              {state.roundResults.length} 题
            </span>
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {formatTime(latestResult.timeMs)}
              {latestResult.attempts > 1 && ` (${latestResult.attempts}次)`}
            </span>
            <span className="flex items-center gap-1">
              <TrendingUp size={11} />
              均 {formatTime(avgTime)}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            data-testid="button-next-question"
            onClick={onNextQuestion}
            onTouchEnd={(e) => { e.preventDefault(); onNextQuestion(); }}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm rounded-lg transition-all active:scale-[0.98]"
          >
            <ArrowRight size={14} />
            再来一题
          </button>
          <button
            data-testid="button-show-summary"
            onClick={onShowSummary}
            onTouchEnd={(e) => { e.preventDefault(); onShowSummary(); }}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-sm rounded-lg transition-all active:scale-[0.98] border border-slate-600"
          >
            <BarChart3 size={14} />
            总结成绩
          </button>
        </div>
      </div>
    </div>
  );
}

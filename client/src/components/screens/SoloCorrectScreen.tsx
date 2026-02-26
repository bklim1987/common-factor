import { Check, ArrowRight, BarChart3, Clock, TrendingUp } from 'lucide-react';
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
      <div className="pointer-events-auto w-full max-w-md bg-purple-950/95 backdrop-blur-md border-t border-purple-700/50 px-4 py-3 animate-slide-up">
        <div className="flex items-center gap-3 mb-2.5">
          <div className="w-7 h-7 rounded-full bg-purple-800/50 border border-purple-400/40 flex items-center justify-center flex-shrink-0">
            <Check size={14} className="text-purple-300" />
          </div>
          <span className="text-sm font-bold text-purple-300">回答正确！</span>
          <div className="flex items-center gap-3 ml-auto text-xs text-purple-300/70">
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
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm rounded-lg transition-all active:scale-[0.98]"
          >
            <ArrowRight size={14} />
            再来一题
          </button>
          <button
            data-testid="button-show-summary"
            onClick={onShowSummary}
            onTouchEnd={(e) => { e.preventDefault(); onShowSummary(); }}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-purple-900/80 hover:bg-purple-800/80 text-purple-200 font-bold text-sm rounded-lg transition-all active:scale-[0.98] border border-purple-700/50"
          >
            <BarChart3 size={14} />
            总结成绩
          </button>
        </div>
      </div>
    </div>
  );
}

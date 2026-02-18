import { useState, useEffect } from 'react';
import { BarChart3, Clock, RotateCcw, Save, Check, Trophy, Hash } from 'lucide-react';
import type { SoloGameState, SoloScoreRecord } from '../../types/game';

const LOCAL_STORAGE_KEY = 'triangle-duel-solo-scores';

function loadScores(): SoloScoreRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveScore(record: SoloScoreRecord) {
  const scores = loadScores();
  scores.unshift(record);
  // Keep max 50 records
  if (scores.length > 50) scores.length = 50;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(scores));
}

interface SoloSummaryScreenProps {
  state: SoloGameState;
  onPlayAgain: () => void;
}

export default function SoloSummaryScreen({
  state,
  onPlayAgain,
}: SoloSummaryScreenProps) {
  const { roundResults, playerName } = state;
  const [saved, setSaved] = useState(false);
  const [history, setHistory] = useState<SoloScoreRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setHistory(loadScores());
  }, []);

  const totalTimeMs = roundResults.reduce((acc, r) => acc + r.timeMs, 0);
  const avgTimeMs = roundResults.length > 0 ? Math.round(totalTimeMs / roundResults.length) : 0;
  const totalQuestions = roundResults.length;
  const totalAttempts = roundResults.reduce((acc, r) => acc + r.attempts, 0);

  const formatTime = (ms: number) => {
    const secs = (ms / 1000).toFixed(2);
    return `${secs}s`;
  };

  const formatTimeLong = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    const centis = Math.floor((ms % 1000) / 10);
    if (mins > 0) {
      return `${mins}分${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}秒`;
    }
    return `${secs}.${String(centis).padStart(2, '0')}秒`;
  };

  const handleSave = () => {
    const record: SoloScoreRecord = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      date: new Date().toLocaleString('zh-CN'),
      playerName,
      totalQuestions,
      roundResults: roundResults.map((r) => ({ ...r })),
      averageTimeMs: avgTimeMs,
      totalTimeMs,
    };
    saveScore(record);
    setSaved(true);
    setHistory(loadScores());
  };

  // Find best (fastest avg) and best single round
  const bestRound = roundResults.length > 0
    ? roundResults.reduce((best, r) => r.timeMs < best.timeMs ? r : best)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-purple-500/20 border-2 border-purple-400 mb-4">
            <BarChart3 size={36} className="text-purple-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-1">训练总结</h1>
          <p className="text-purple-300/70 text-sm">{playerName} 的训练成绩</p>
        </div>

        {/* Overview stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white/10 backdrop-blur rounded-xl p-3 text-center border border-white/10">
            <Hash size={16} className="text-purple-400 mx-auto mb-1" />
            <div className="text-white font-bold text-2xl">{totalQuestions}</div>
            <div className="text-slate-400 text-xs">完成题数</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-3 text-center border border-white/10">
            <Clock size={16} className="text-amber-400 mx-auto mb-1" />
            <div className="text-white font-bold text-xl">{formatTime(avgTimeMs)}</div>
            <div className="text-slate-400 text-xs">平均用时</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-3 text-center border border-white/10">
            <Trophy size={16} className="text-green-400 mx-auto mb-1" />
            <div className="text-white font-bold text-xl">
              {bestRound ? formatTime(bestRound.timeMs) : '--'}
            </div>
            <div className="text-slate-400 text-xs">最快用时</div>
          </div>
        </div>

        {/* Per-question details */}
        <div className="bg-white/5 backdrop-blur rounded-xl border border-white/10 mb-6 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10">
            <h3 className="text-white font-bold text-sm">每题详情</h3>
          </div>
          <div className="max-h-60 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 text-xs">
                  <th className="py-2 px-4 text-left">题号</th>
                  <th className="py-2 px-4 text-center">用时</th>
                  <th className="py-2 px-4 text-center">尝试次数</th>
                  <th className="py-2 px-4 text-right">状态</th>
                </tr>
              </thead>
              <tbody>
                {roundResults.map((r) => (
                  <tr key={r.roundNumber} className="border-t border-white/5">
                    <td className="py-2.5 px-4 text-slate-300 font-medium">
                      #{r.roundNumber}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <span className={`font-mono text-sm ${
                        bestRound && r.timeMs === bestRound.timeMs
                          ? 'text-green-400 font-bold'
                          : 'text-white'
                      }`}>
                        {formatTime(r.timeMs)}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        r.attempts === 1
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {r.attempts === 1 ? '一次过' : `${r.attempts}次`}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <Check size={14} className="text-green-400 inline" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 border-t border-white/10 flex justify-between text-xs">
            <span className="text-slate-400">
              总用时: {formatTimeLong(totalTimeMs)}
            </span>
            <span className="text-slate-400">
              总尝试: {totalAttempts} 次
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mb-6">
          {!saved ? (
            <button
              onClick={handleSave}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Save size={18} />
              记录成绩
            </button>
          ) : (
            <button
              disabled
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-600/80 text-white font-bold rounded-xl cursor-default"
            >
              <Check size={18} />
              已保存
            </button>
          )}
          <button
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <RotateCcw size={18} />
            再来一轮
          </button>
        </div>

        {/* History toggle */}
        {history.length > 0 && (
          <div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full text-center text-purple-400 hover:text-purple-300 text-sm font-medium py-2 transition-colors"
            >
              {showHistory ? '收起历史记录' : `查看历史记录 (${history.length})`}
            </button>

            {showHistory && (
              <div className="bg-white/5 rounded-xl border border-white/10 mt-2 overflow-hidden max-h-60 overflow-y-auto">
                {history.map((record) => (
                  <div
                    key={record.id}
                    className="px-4 py-3 border-b border-white/5 last:border-0"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-medium text-sm">
                        {record.playerName}
                      </span>
                      <span className="text-slate-500 text-xs">{record.date}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>{record.totalQuestions} 题</span>
                      <span>平均 {formatTime(record.averageTimeMs)}</span>
                      <span>总计 {formatTimeLong(record.totalTimeMs)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

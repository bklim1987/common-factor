import { useState, useEffect } from 'react';
import { BarChart3, Clock, RotateCcw, Save, Check, Trophy, Hash, Trash2, Home } from 'lucide-react';
import type { SoloGameState, SoloScoreRecord, Difficulty } from '../../types/game';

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
  if (scores.length > 100) scores.length = 100;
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
  const { roundResults, playerName, difficulty } = state;
  const [saved, setSaved] = useState(false);
  const [allHistory, setAllHistory] = useState<SoloScoreRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [historyTab, setHistoryTab] = useState<Difficulty>(difficulty);

  useEffect(() => {
    setAllHistory(loadScores());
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
      difficulty,
      totalQuestions,
      roundResults: roundResults.map((r) => ({ ...r })),
      averageTimeMs: avgTimeMs,
      totalTimeMs,
    };
    saveScore(record);
    setSaved(true);
    setAllHistory(loadScores());
  };

  const bestRound = roundResults.length > 0
    ? roundResults.reduce((best, r) => r.timeMs < best.timeMs ? r : best)
    : null;

  const basicHistory = allHistory
    .filter((r) => !r.difficulty || r.difficulty === 'basic')
    .sort((a, b) => a.averageTimeMs - b.averageTimeMs);
  const advancedHistory = allHistory
    .filter((r) => r.difficulty === 'advanced')
    .sort((a, b) => a.averageTimeMs - b.averageTimeMs);
  const filteredHistory = historyTab === 'basic' ? basicHistory : advancedHistory;
  const hasAnyHistory = basicHistory.length > 0 || advancedHistory.length > 0;

  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setAllHistory([]);
    setShowHistory(false);
    setConfirmClear(false);
  };

  return (
    <div className="min-h-screen nm-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/20 border-2 border-amber-400 mb-4">
            <BarChart3 size={36} className="text-amber-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-1">训练总结</h1>
          <p className="text-amber-300/70 text-sm">
            {playerName} 的训练成绩
            <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
              difficulty === 'advanced'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-sky-500/20 text-sky-400'
            }`}>
              {difficulty === 'advanced' ? '进阶' : '基础'}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white/10 backdrop-blur rounded-xl p-3 text-center border border-white/10">
            <Hash size={16} className="text-amber-400 mx-auto mb-1" />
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

        <div className="flex gap-3 mb-6">
          {!saved ? (
            <button
              onClick={handleSave}
              data-testid="button-save-score"
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-300 to-orange-500 hover:brightness-105 text-amber-950 shadow-lg shadow-orange-500/30 font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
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
            data-testid="button-play-again"
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Home size={18} />
            返回主页
          </button>
        </div>

        {hasAnyHistory && (
          <div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              data-testid="button-toggle-history"
              className="w-full text-center text-amber-400 hover:text-amber-300 text-sm font-medium py-2 transition-colors"
            >
              {showHistory ? '收起历史记录' : `查看历史记录 (${allHistory.length})`}
            </button>

            {showHistory && (
              <div className="mt-2">
                <div className="flex rounded-lg overflow-hidden border border-white/10 mb-3">
                  <button
                    onClick={() => setHistoryTab('basic')}
                    data-testid="tab-history-basic"
                    className={`flex-1 py-2 text-sm font-medium transition-colors ${
                      historyTab === 'basic'
                        ? 'bg-sky-600 text-white'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    基础 ({basicHistory.length})
                  </button>
                  <button
                    onClick={() => setHistoryTab('advanced')}
                    data-testid="tab-history-advanced"
                    className={`flex-1 py-2 text-sm font-medium transition-colors ${
                      historyTab === 'advanced'
                        ? 'bg-amber-600 text-white'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    进阶 ({advancedHistory.length})
                  </button>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="bg-white/5 rounded-xl border border-white/10 px-4 py-6 text-center text-slate-500 text-sm">
                    暂无{historyTab === 'basic' ? '基础' : '进阶'}模式记录
                  </div>
                ) : (
                  <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden max-h-72 overflow-y-auto">
                    {filteredHistory.map((record, idx) => (
                      <div
                        key={record.id}
                        className="px-4 py-3 border-b border-white/5 last:border-0"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                              idx === 0 ? 'bg-amber-500/30 text-amber-400' :
                              idx === 1 ? 'bg-slate-400/30 text-slate-300' :
                              idx === 2 ? 'bg-orange-600/30 text-orange-400' :
                              'bg-white/5 text-slate-500'
                            }`}>
                              {idx + 1}
                            </span>
                            <span className="text-white font-medium text-sm">
                              {record.playerName}
                            </span>
                          </div>
                          <span className="text-slate-500 text-xs">{record.date}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs ml-7">
                          <span className="text-amber-400 font-bold text-sm">
                            平均 {formatTime(record.averageTimeMs)}
                          </span>
                          <span className="text-slate-500">{record.totalQuestions} 题</span>
                          <span className="text-slate-500">总计 {formatTimeLong(record.totalTimeMs)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {hasAnyHistory && (
                  <button
                    onClick={handleClearAll}
                    data-testid="button-clear-history"
                    className={`w-full mt-3 flex items-center justify-center gap-1.5 text-xs py-2 transition-colors ${
                      confirmClear
                        ? 'text-red-400 font-medium'
                        : 'text-red-400/60 hover:text-red-400'
                    }`}
                  >
                    <Trash2 size={12} />
                    {confirmClear ? '确认清空？再点一次' : '清空全部记录'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

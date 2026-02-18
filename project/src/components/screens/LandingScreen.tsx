import { useState } from 'react';
import { Hash, Swords, Users, HelpCircle, X, User, Dumbbell } from 'lucide-react';
import type { GameMode, Difficulty } from '../../types/game';

interface LandingScreenProps {
  initialP1Name: string;
  initialP2Name: string;
  onStart: (mode: GameMode, p1Name: string, p2Name: string, difficulty: Difficulty) => void;
  onStartSolo?: (playerName: string, difficulty: Difficulty) => void;
}

export default function LandingScreen({
  initialP1Name,
  initialP2Name,
  onStart,
  onStartSolo,
}: LandingScreenProps) {
  const [p1Name, setP1Name] = useState(initialP1Name);
  const [p2Name, setP2Name] = useState(initialP2Name);
  const [showRules, setShowRules] = useState(false);
  const [tab, setTab] = useState<'versus' | 'solo'>('versus');
  const [difficulty, setDifficulty] = useState<Difficulty>('basic');
  const handleDifficultyClick = (d: Difficulty) => {
    setDifficulty(d);
  };

  const handleStart = (mode: GameMode) => {
    onStart(mode, p1Name.trim() || 'Player 1', p2Name.trim() || 'Player 2', difficulty);
  };

  const handleStartSolo = () => {
    if (onStartSolo) {
      onStartSolo(p1Name.trim() || '训练者', difficulty);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-teal-500 mb-3 shadow-lg shadow-amber-500/20">
            <Hash size={28} className="text-white" />
          </div>
          <div className="flex items-center justify-center gap-3">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">因数三角</h1>
            <button
              onClick={() => setShowRules(true)}
              className="text-slate-400 hover:text-white transition-colors"
              title="游戏规则"
            >
              <HelpCircle size={18} />
            </button>
          </div>
          <p className="text-slate-500 text-sm mt-1">用质数填满三角形，速度决定胜负</p>
        </div>

        <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-5 border border-slate-700/50 shadow-xl">
          {/* Mode tabs */}
          <div className="flex mb-5 bg-slate-700/50 rounded-lg p-1">
            <button
              onClick={() => setTab('versus')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-bold transition-all ${
                tab === 'versus'
                  ? 'bg-slate-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users size={14} />
              双人对战
            </button>
            <button
              onClick={() => setTab('solo')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-bold transition-all ${
                tab === 'solo'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Dumbbell size={14} />
              单人训练
            </button>
          </div>

          {/* Difficulty selector — shared across both tabs */}
          <div className="mb-5">
            <p className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">难度</p>
            <div className="flex gap-2">
              <button
                onClick={() => handleDifficultyClick('basic')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                  difficulty === 'basic'
                    ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/30'
                    : 'bg-slate-700/60 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                基础
              </button>
              <button
                onClick={() => handleDifficultyClick('advanced')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                  difficulty === 'advanced'
                    ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/30'
                    : 'bg-slate-700/60 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                进阶
              </button>
            </div>
          </div>

          {tab === 'versus' ? (
            <>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div>
                  <label className="block text-xs text-amber-400 font-medium mb-1">
                    Player 1
                  </label>
                  <input
                    type="text"
                    value={p1Name}
                    onChange={(e) => setP1Name(e.target.value)}
                    placeholder="Player 1"
                    maxLength={20}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs text-teal-400 font-medium mb-1">
                    Player 2
                  </label>
                  <input
                    type="text"
                    value={p2Name}
                    onChange={(e) => setP2Name(e.target.value)}
                    placeholder="Player 2"
                    maxLength={20}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <Swords size={15} className="text-slate-400" />
                <span className="text-white font-semibold text-sm">选择轮次</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleStart('bo1')}
                  className="px-4 py-4 bg-gradient-to-br from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 rounded-xl text-white font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-amber-600/20"
                >
                  <div className="text-xl mb-0.5">1 局</div>
                  <div className="text-xs font-medium opacity-75">单局决胜</div>
                </button>
                <button
                  onClick={() => handleStart('bo3')}
                  className="px-4 py-4 bg-gradient-to-br from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 rounded-xl text-white font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-teal-600/20"
                >
                  <div className="text-xl mb-0.5">3 局</div>
                  <div className="text-xs font-medium opacity-75">三局两胜</div>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mb-4">
                <label className="block text-xs text-teal-400 font-medium mb-1">
                  <User size={12} className="inline mr-1" />
                  你的名字
                </label>
                <input
                  type="text"
                  value={p1Name}
                  onChange={(e) => setP1Name(e.target.value)}
                  placeholder="训练者"
                  maxLength={20}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all"
                />
              </div>

              <p className="text-slate-500 text-xs mb-4">答错可继续修改，系统记录每题用时与尝试次数</p>

              <button
                onClick={handleStartSolo}
                className="w-full px-4 py-4 bg-gradient-to-br from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 rounded-xl text-white font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2"
              >
                <Dumbbell size={18} />
                <span>开始训练</span>
              </button>
            </>
          )}
        </div>
      </div>

      {showRules && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-lg w-full border border-slate-700 shadow-2xl relative">
            <button
              onClick={() => setShowRules(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-white mb-4">游戏规则</h3>
            <div className="space-y-3 text-slate-300 text-sm leading-relaxed">
              <p>
                <span className="text-amber-400 font-semibold">题目：</span>
                将 1、2、3、5、7、11 六个数填入三角形的六个圆圈中，每个小三角形中显示一个红色目标数——三个顶点数字的乘积必须等于该目标值。
              </p>
              <p>
                <span className="text-teal-400 font-semibold">操作：</span>
                可将数字从底部数字池拖拽到圆圈，或点击圆圈后再点击数字，也可使用上下箭头切换可用数字。
              </p>
              <p>
                <span className="text-amber-400 font-semibold">计分：</span>
                确认答案后按提交，对手将获得额外 30 秒。双方均答对时，用时更短者获胜；若只有一方答对，则该方获胜。
              </p>
              <p>
                <span className="text-teal-400 font-semibold">公平竞技：</span>
                每位玩家获得不同的题目，请勿偷看！
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

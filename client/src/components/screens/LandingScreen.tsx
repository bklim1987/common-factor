import { useState, useEffect, useCallback } from "react";
import { Swords, Users, X, User, Dumbbell, HelpCircle, Maximize2, Minimize2 } from "lucide-react";
import type { GameMode, Difficulty } from "../../types/game";
import logoImage from "../../assets/Gemini_Generated_Image_7e1eds7e1eds7e1e-removebg-preview.png";

interface LandingScreenProps {
  initialP1Name: string;
  initialP2Name: string;
  onStart: (
    mode: GameMode,
    p1Name: string,
    p2Name: string,
    difficulty: Difficulty,
  ) => void;
  onStartSolo?: (playerName: string, difficulty: Difficulty) => void;
}

function BasicRulesModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full border border-slate-700 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white z-10"
        >
          <X size={18} />
        </button>

        <div className="bg-gradient-to-br from-teal-800/60 to-slate-800 p-5 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
              基础模式
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">游戏规则</h3>
        </div>

        <div className="p-5 space-y-5 text-slate-300 text-sm leading-relaxed">
          <div>
            <p className="text-teal-400 font-semibold mb-2">数字池</p>
            <div className="flex gap-2 mb-3">
              {[1, 2, 3, 5, 7, 11].map((n) => (
                <div
                  key={n}
                  className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                  style={{ backgroundColor: "#0d9488" }}
                >
                  {n}
                </div>
              ))}
            </div>
            <p>
              将{" "}
              <span className="text-white font-semibold">
                1、2、3、5、7、11
              </span>{" "}
              六个数字填入三角形的六个圆圈中，每个数字只能使用一次。
            </p>
          </div>

          <div>
            <p className="text-teal-400 font-semibold mb-2">目标</p>
            <div className="bg-slate-700/50 rounded-xl p-3 mb-3 flex items-center gap-3">
              <div className="flex items-center gap-1 text-xs">
                <div className="w-8 h-8 rounded-full bg-teal-700 flex items-center justify-center text-white font-bold">
                  A
                </div>
                <span className="text-slate-400">×</span>
                <div className="w-8 h-8 rounded-full bg-teal-700 flex items-center justify-center text-white font-bold">
                  B
                </div>
                <span className="text-slate-400">×</span>
                <div className="w-8 h-8 rounded-full bg-teal-700 flex items-center justify-center text-white font-bold">
                  C
                </div>
                <span className="text-slate-400 ml-1">=</span>
                <div className="ml-1 px-2 py-1 rounded bg-red-900/60 text-red-300 font-bold">
                  目标值
                </div>
              </div>
            </div>
            <p>
              每个小三角形的三个顶点相乘，必须等于该三角形中央显示的
              <span className="text-red-400 font-semibold">红色目标值</span>。
            </p>
          </div>

          <div>
            <p className="text-teal-400 font-semibold mb-2">操作方式</p>
            <ul className="space-y-1.5 text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-teal-500 mt-0.5">•</span>从底部数字池
                <span className="text-white font-medium">拖拽</span>
                数字到圆圈放置
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-500 mt-0.5">•</span>
                <span className="text-white font-medium">点击</span>
                数字池中的数字，再点击目标圆圈放置
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-500 mt-0.5">•</span>圆圈间可
                <span className="text-white font-medium">互相拖拽</span>交换位置
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-500 mt-0.5">•</span>使用圆圈旁的
                <span className="text-white font-medium">上下箭头</span>
                快速切换数字
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-500 mt-0.5">•</span>
                点击已放置数字的圆圈可将数字
                <span className="text-white font-medium">退回数字池</span>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-teal-400 font-semibold mb-2">对战计分</p>
            <p>
              答对后按提交，对手将获得额外{" "}
              <span className="text-white font-medium">30 秒</span>
              缓冲。双方均答对时，
              <span className="text-white font-medium">用时更短者获胜</span>
              ；若只有一方答对，则该方获胜。
            </p>
          </div>

          <div className="bg-slate-700/40 rounded-xl p-3 text-xs text-slate-400">
            对战模式中，每位玩家获得不同的题目，请勿偷看对方屏幕！
          </div>
        </div>
      </div>
    </div>
  );
}

function AdvancedRulesModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full border border-slate-700 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white z-10"
        >
          <X size={18} />
        </button>

        <div className="bg-gradient-to-br from-amber-900/60 to-slate-800 p-5 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              进阶模式
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">游戏规则</h3>
        </div>

        <div className="p-5 space-y-5 text-slate-300 text-sm leading-relaxed">
          <div>
            <p className="text-amber-400 font-semibold mb-2">数字池</p>
            <div className="flex gap-2 mb-3">
              {[1, 1, 5, 7, 11, 13].map((n, i) => (
                <div
                  key={i}
                  className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                  style={{ backgroundColor: "#d97706" }}
                >
                  {n}
                </div>
              ))}
            </div>
            <p>
              将{" "}
              <span className="text-white font-semibold">
                1、1、5、7、11、13
              </span>{" "}
              六个数字填入三角形的六个圆圈，两个 1 可放在不同位置。
            </p>
          </div>

          <div>
            <p className="text-amber-400 font-semibold mb-2">乘数卡</p>
            <div className="flex gap-3 mb-3 items-center">
              <div
                className="w-11 h-11 flex items-center justify-center text-amber-100 font-bold text-base"
                style={{
                  backgroundColor: "#92400e",
                  clipPath:
                    "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                }}
              >
                ×2
              </div>
              <div
                className="w-11 h-11 flex items-center justify-center text-amber-100 font-bold text-base"
                style={{
                  backgroundColor: "#92400e",
                  clipPath:
                    "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                }}
              >
                ×3
              </div>
              <p className="text-slate-300 text-xs flex-1">
                六边形乘数卡可叠加到任意圆圈上，将该位置数字变成原本的 2 倍或 3
                倍。
              </p>
            </div>
          </div>

          <div>
            <p className="text-amber-400 font-semibold mb-2">目标</p>
            <div className="bg-slate-700/50 rounded-xl p-3 mb-3">
              <div className="flex items-center gap-1 text-xs flex-wrap">
                <div className="w-8 h-8 rounded-full bg-amber-700 flex items-center justify-center text-white font-bold">
                  A
                </div>
                <div
                  className="w-5 h-5 flex items-center justify-center text-amber-200 font-bold text-[10px]"
                  style={{
                    backgroundColor: "#92400e",
                    clipPath:
                      "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                  }}
                >
                  ×2
                </div>
                <span className="text-slate-400">×</span>
                <div className="w-8 h-8 rounded-full bg-amber-700 flex items-center justify-center text-white font-bold">
                  B
                </div>
                <span className="text-slate-400">×</span>
                <div className="w-8 h-8 rounded-full bg-amber-700 flex items-center justify-center text-white font-bold">
                  C
                </div>
                <span className="text-slate-400 ml-1">=</span>
                <div className="ml-1 px-2 py-1 rounded bg-red-900/60 text-red-300 font-bold">
                  目标值
                </div>
              </div>
            </div>
            <p>
              乘数卡会
              <span className="text-white font-medium">改变该位置的有效值</span>
              ，计算时使用放大后的数字。
            </p>
          </div>

          <div>
            <p className="text-amber-400 font-semibold mb-2">操作方式</p>
            <ul className="space-y-1.5 text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>
                数字操作与基础模式相同（拖拽、点击、箭头切换）
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>将
                <span className="text-white font-medium">乘数卡拖拽或点击</span>
                放置到圆圈上叠加
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>点击圆圈右上角的{" "}
                <span className="text-white font-medium">
                  × 按钮或拖曳至空白处
                </span>
                移除乘数卡
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">•</span>
                可将已放置的乘数卡
                <span className="text-white font-medium">拖拽到其他圆圈</span>
                重新定位
              </li>
            </ul>
          </div>

          <div className="bg-slate-700/40 rounded-xl p-3 text-xs text-slate-400">
            对战模式中，每位玩家获得不同的题目，请勿偷看对方屏幕！
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingScreen({
  initialP1Name,
  initialP2Name,
  onStart,
  onStartSolo,
}: LandingScreenProps) {
  const [p1Name, setP1Name] = useState(initialP1Name);
  const [p2Name, setP2Name] = useState(initialP2Name);
  const [showRules, setShowRules] = useState<"basic" | "advanced" | null>(null);
  const [tab, setTab] = useState<"versus" | "solo">("versus");
  const [difficulty, setDifficulty] = useState<Difficulty>("basic");
  const [isFullscreen, setIsFullscreen] = useState(() =>
    typeof document !== "undefined" && !!document.fullscreenElement
  );

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }, []);

  const handleDifficultyClick = (d: Difficulty) => setDifficulty(d);

  const handleStart = (mode: GameMode) => {
    onStart(
      mode,
      p1Name.trim() || "Player 1",
      p2Name.trim() || "Player 2",
      difficulty,
    );
  };

  const handleStartSolo = () => {
    if (onStartSolo) {
      onStartSolo(p1Name.trim() || "训练者", difficulty);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 relative">
      <button
        data-testid="button-fullscreen"
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-lg bg-slate-700/60 hover:bg-slate-600/80 text-slate-400 hover:text-white transition-all border border-slate-600/50"
      >
        {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
      </button>
      <div className="max-w-lg w-full">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-xl mb-3 ">
            <img
              src={logoImage}
              alt="因数三角"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            因数三角
          </h1>
          <p
            className="text-slate-500 text-sm mt-1 invisible select-none"
            aria-hidden="true"
          >
            &nbsp;
          </p>
        </div>

        <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-5 border border-slate-700/50 shadow-xl">
          <div className="flex mb-5 bg-slate-700/50 rounded-lg p-1">
            <button
              onClick={() => setTab("versus")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-bold transition-all ${
                tab === "versus"
                  ? "bg-slate-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Users size={14} />
              双人对战
            </button>
            <button
              onClick={() => setTab("solo")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-bold transition-all ${
                tab === "solo"
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Dumbbell size={14} />
              单人训练
            </button>
          </div>

          <div className="mb-5">
            <p className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">
              难度
            </p>
            <div className="flex gap-2">
              <div className="flex-1 flex flex-col gap-1">
                <button
                  onClick={() => handleDifficultyClick("basic")}
                  className={`w-full py-2 rounded-lg text-sm font-bold transition-all ${
                    difficulty === "basic"
                      ? "bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                      : "bg-slate-700/60 text-slate-400 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  基础
                </button>
                <button
                  onClick={() => setShowRules("basic")}
                  className="flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-teal-400 transition-colors py-0.5"
                >
                  <HelpCircle size={11} />
                  基础规则
                </button>
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <button
                  onClick={() => handleDifficultyClick("advanced")}
                  className={`w-full py-2 rounded-lg text-sm font-bold transition-all ${
                    difficulty === "advanced"
                      ? "bg-amber-600 text-white shadow-sm shadow-amber-600/30"
                      : "bg-slate-700/60 text-slate-400 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  进阶
                </button>
                <button
                  onClick={() => setShowRules("advanced")}
                  className="flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-amber-400 transition-colors py-0.5"
                >
                  <HelpCircle size={11} />
                  进阶规则
                </button>
              </div>
            </div>
          </div>

          {tab === "versus" ? (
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
                <span className="text-white font-semibold text-sm">
                  选择轮次
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleStart("bo1")}
                  className="px-4 py-4 bg-gradient-to-br from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 rounded-xl text-white font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-amber-600/20"
                >
                  <div className="text-xl mb-0.5">1 局</div>
                  <div className="text-xs font-medium opacity-75">单局决胜</div>
                </button>
                <button
                  onClick={() => handleStart("bo3")}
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

              <p className="text-slate-500 text-xs mb-4">
                答错可继续修改，系统记录每题用时与尝试次数
              </p>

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

      {showRules === "basic" && (
        <BasicRulesModal onClose={() => setShowRules(null)} />
      )}
      {showRules === "advanced" && (
        <AdvancedRulesModal onClose={() => setShowRules(null)} />
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from "react";
import { Users, X, Dumbbell, HelpCircle, Maximize2, Minimize2, Play } from "lucide-react";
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
      <div className="bg-[#111a2e] rounded-2xl max-w-md w-full border border-slate-400/20 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white z-10"
        >
          <X size={18} />
        </button>

        <div className="bg-gradient-to-br from-sky-800/60 to-slate-800 p-5 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
              基础模式
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">游戏规则</h3>
        </div>

        <div className="p-5 space-y-5 text-slate-300 text-sm leading-relaxed">
          <div>
            <p className="text-sky-400 font-semibold mb-2">数字池</p>
            <div className="flex gap-2 mb-3">
              {[1, 2, 3, 5, 7, 11].map((n) => (
                <div
                  key={n}
                  className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                  style={{ backgroundColor: "#0ea5e9" }}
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
            <p className="text-sky-400 font-semibold mb-2">目标</p>
            <div className="bg-slate-700/50 rounded-xl p-3 mb-3 flex items-center gap-3">
              <div className="flex items-center gap-1 text-xs">
                <div className="w-8 h-8 rounded-full bg-sky-700 flex items-center justify-center text-white font-bold">
                  A
                </div>
                <span className="text-slate-400">×</span>
                <div className="w-8 h-8 rounded-full bg-sky-700 flex items-center justify-center text-white font-bold">
                  B
                </div>
                <span className="text-slate-400">×</span>
                <div className="w-8 h-8 rounded-full bg-sky-700 flex items-center justify-center text-white font-bold">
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
            <p className="text-sky-400 font-semibold mb-2">操作方式</p>
            <ul className="space-y-1.5 text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-sky-500 mt-0.5">•</span>从底部数字池
                <span className="text-white font-medium">拖拽</span>
                数字到圆圈放置
              </li>
              <li className="flex items-start gap-2">
                <span className="text-sky-500 mt-0.5">•</span>
                <span className="text-white font-medium">点击</span>
                数字池中的数字，再点击目标圆圈放置
              </li>
              <li className="flex items-start gap-2">
                <span className="text-sky-500 mt-0.5">•</span>圆圈间可
                <span className="text-white font-medium">互相拖拽</span>交换位置
              </li>
              <li className="flex items-start gap-2">
                <span className="text-sky-500 mt-0.5">•</span>使用圆圈旁的
                <span className="text-white font-medium">上下箭头</span>
                快速切换数字
              </li>
              <li className="flex items-start gap-2">
                <span className="text-sky-500 mt-0.5">•</span>
                点击已放置数字的圆圈可将数字
                <span className="text-white font-medium">退回数字池</span>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sky-400 font-semibold mb-2">对战计分</p>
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
      <div className="bg-[#111a2e] rounded-2xl max-w-md w-full border border-slate-400/20 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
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
                  style={{ backgroundColor: "#f59e0b" }}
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
  const [rounds, setRounds] = useState<GameMode>("bo1");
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
    <div className="min-h-screen nm-bg px-4 sm:px-8 lg:px-12 pt-5 flex flex-col">
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <span className="nm-ghost cursor-default">分解质因数 · 数学对战</span>
        <nav className="flex items-center gap-2 flex-wrap">
          <button className="nm-ghost" onClick={() => setShowRules("basic")}>
            <HelpCircle size={14} />
            基础规则
          </button>
          <button className="nm-ghost" onClick={() => setShowRules("advanced")}>
            <HelpCircle size={14} />
            进阶规则
          </button>
          <button
            data-testid="button-fullscreen"
            onClick={toggleFullscreen}
            className="nm-ghost is-gold"
            aria-label={isFullscreen ? "退出全屏" : "全屏"}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            {isFullscreen ? "退出全屏" : "全屏"}
          </button>
        </nav>
      </header>

      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-center py-8">
        <section className="flex items-center gap-5 mb-7">
          <img
            src={logoImage}
            alt="因数三角"
            className="w-20 h-20 sm:w-24 sm:h-24 object-contain flex-none"
          />
          <div>
            <p className="nm-kicker">质数 × 乘法 · 三角形竞技场</p>
            <h1 className="nm-title">因数三角</h1>
            <p className="nm-lead">
              把数字填进三角形的圆圈，让每个小三角形三个顶点的乘积，等于中间的目标值。可以两人同屏对战，也可以一个人练习。
            </p>
          </div>
        </section>

        <main className="grid gap-6 lg:gap-8 md:grid-cols-2 items-start">
          <section className="nm-panel">
            <div className="nm-panel-head">
              <h2 className="nm-h2">1. 选择模式与难度</h2>
              <span className="nm-tag">大屏触控</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTab("versus")}
                className={`nm-mode ${tab === "versus" ? "is-on" : ""}`}
              >
                <span className="nm-ico"><Users size={16} /></span>
                <span>
                  <b>双人对战</b>
                  <small>左右分屏，各解各的题</small>
                </span>
              </button>
              <button
                onClick={() => setTab("solo")}
                className={`nm-mode ${tab === "solo" ? "is-on" : ""}`}
              >
                <span className="nm-ico"><Dumbbell size={16} /></span>
                <span>
                  <b>单人训练</b>
                  <small>答错可改，记录用时</small>
                </span>
              </button>
            </div>

            <p className="nm-label">难度</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleDifficultyClick("basic")}
                className={`nm-chip ${difficulty === "basic" ? "is-on" : ""}`}
              >
                基础
              </button>
              <button
                onClick={() => handleDifficultyClick("advanced")}
                className={`nm-chip ${difficulty === "advanced" ? "is-on" : ""}`}
              >
                进阶 · 乘数卡
              </button>
            </div>
            <p className="nm-caption mt-3">
              不清楚规则？点右上角的「基础规则」或「进阶规则」。
            </p>
          </section>

          <section className="nm-panel">
            <div className="nm-panel-head">
              <h2 className="nm-h2">2. {tab === "versus" ? "玩家与轮次" : "训练者"}</h2>
              <span className="nm-tag">{difficulty === "basic" ? "基础模式" : "进阶模式"}</span>
            </div>

            {/* 两个内容叠在同一格，高度取较高者，切换时版面不跳动 */}
            <div className="grid">
              <div
                className={`[grid-area:1/1] flex flex-col ${tab === "versus" ? "" : "invisible"}`}
                aria-hidden={tab !== "versus"}
              >
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="nm-label flex items-center gap-2 !mt-0">
                      <span className="nm-badge is-gold">P1</span>左边
                    </span>
                    <input
                      type="text"
                      value={p1Name}
                      onChange={(e) => setP1Name(e.target.value)}
                      placeholder="Player 1"
                      maxLength={20}
                      className="nm-input"
                    />
                  </label>
                  <label className="block">
                    <span className="nm-label flex items-center gap-2 !mt-0">
                      <span className="nm-badge is-sky">P2</span>右边
                    </span>
                    <input
                      type="text"
                      value={p2Name}
                      onChange={(e) => setP2Name(e.target.value)}
                      placeholder="Player 2"
                      maxLength={20}
                      className="nm-input"
                    />
                  </label>
                </div>

                <p className="nm-label">选择轮次</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setRounds("bo1")}
                    className={`nm-mode ${rounds === "bo1" ? "is-on" : ""}`}
                  >
                    <span>
                      <b>单局决胜</b>
                    </span>
                  </button>
                  <button
                    onClick={() => setRounds("bo3")}
                    className={`nm-mode ${rounds === "bo3" ? "is-on" : ""}`}
                  >
                    <span>
                      <b>三局两胜</b>
                    </span>
                  </button>
                </div>

                <button className="nm-btn mt-6" onClick={() => handleStart(rounds)}>
                  <Play size={18} fill="currentColor" />
                  开始对战
                </button>
              </div>
              <div
                className={`[grid-area:1/1] flex flex-col ${tab === "solo" ? "" : "invisible"}`}
                aria-hidden={tab !== "solo"}
              >
                <label className="block">
                  <span className="nm-label block !mt-0">你的名字</span>
                  <input
                    type="text"
                    value={p1Name}
                    onChange={(e) => setP1Name(e.target.value)}
                    placeholder="训练者"
                    maxLength={20}
                    className="nm-input"
                  />
                </label>
                <p className="nm-caption mt-3">
                  答错可继续修改，系统记录每题用时与尝试次数。
                </p>
                <button className="nm-btn mt-auto" onClick={handleStartSolo}>
                  <Play size={18} fill="currentColor" />
                  开始训练
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
      <div className="nm-strip -mx-4 sm:-mx-8 lg:-mx-12" />

      {showRules === "basic" && (
        <BasicRulesModal onClose={() => setShowRules(null)} />
      )}
      {showRules === "advanced" && (
        <AdvancedRulesModal onClose={() => setShowRules(null)} />
      )}
    </div>
  );
}

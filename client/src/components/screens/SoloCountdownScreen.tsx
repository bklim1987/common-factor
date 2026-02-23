import { useEffect, useState } from 'react';

interface SoloCountdownScreenProps {
  roundNumber: number;
  playerName: string;
  countdownSeconds: number | null;
  onStart: () => void;
}

export default function SoloCountdownScreen({
  roundNumber,
  playerName,
  countdownSeconds,
  onStart,
}: SoloCountdownScreenProps) {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) {
      setStarted(true);
      onStart();
    }
  }, [started, onStart]);

  const display =
    countdownSeconds === null
      ? 'GO!'
      : countdownSeconds === 0
        ? 'GO!'
        : String(countdownSeconds);
  const isGo = display === 'GO!';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex flex-col items-center justify-center px-6">
      <div className="text-slate-400 text-lg font-medium mb-4">
        第 {roundNumber} 题
      </div>

      <div className="mb-8">
        <div className="text-purple-400 text-xl font-bold">{playerName}</div>
      </div>

      <div className="text-purple-300/60 text-sm mb-12">单人训练模式</div>

      <div
        className={`transition-all duration-300 ${
          isGo
            ? 'text-8xl text-green-400 scale-125'
            : 'text-9xl text-white'
        } font-black`}
        style={{
          animation: 'pulse-scale 0.8s ease-in-out infinite',
        }}
      >
        {display}
      </div>
    </div>
  );
}

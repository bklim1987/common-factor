import { useEffect, useState } from 'react';

interface CountdownScreenProps {
  roundNumber: number;
  totalRounds: number;
  player1Name: string;
  player2Name: string;
  countdownSeconds: number | null;
  onStart: () => void;
}

export default function CountdownScreen({
  roundNumber,
  totalRounds,
  player1Name,
  player2Name,
  countdownSeconds,
  onStart,
}: CountdownScreenProps) {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center">
      <div className="text-slate-400 text-lg font-medium mb-4">
        Round {roundNumber} of {totalRounds}
      </div>

      <div className="flex items-center gap-16 mb-16">
        <div className="text-amber-400 text-xl font-bold">{player1Name}</div>
        <div className="text-slate-600 text-lg">vs</div>
        <div className="text-teal-400 text-xl font-bold">{player2Name}</div>
      </div>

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

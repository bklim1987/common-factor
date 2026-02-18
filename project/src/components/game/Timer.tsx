import { useState, useEffect, useRef } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  startTime: number | null;
  frozen: boolean;
  frozenMs: number | null;
}

export default function Timer({ startTime, frozen, frozenMs }: TimerProps) {
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (frozen && frozenMs !== null) {
      setElapsed(frozenMs);
      return;
    }

    if (!startTime) {
      setElapsed(0);
      return;
    }

    const tick = () => {
      setElapsed(Date.now() - startTime);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [startTime, frozen, frozenMs]);

  const seconds = Math.floor(elapsed / 1000);
  const ms = Math.floor((elapsed % 1000) / 10);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="flex items-center gap-1.5 text-slate-600 font-mono text-sm">
      <Clock size={14} />
      <span>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}.
        {String(ms).padStart(2, '0')}
      </span>
    </div>
  );
}

interface CountdownBarProps {
  deadline: number;
  accentColor: string;
}

export function CountdownBar({ deadline }: CountdownBarProps) {
  const totalSeconds = 30;
  const barRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, (deadline - Date.now()) / 1000);
      const pct = (left / totalSeconds) * 100;
      const color = left > 15 ? '#22c55e' : left > 7 ? '#eab308' : '#ef4444';

      if (barRef.current) {
        barRef.current.style.width = `${pct}%`;
        barRef.current.style.backgroundColor = color;
      }
      if (textRef.current) {
        textRef.current.textContent = `${Math.ceil(left)}s`;
      }
      if (labelRef.current) {
        labelRef.current.style.color = color;
      }

      if (left > 0) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [deadline]);

  return (
    <div className="w-full">
      <div ref={labelRef} className="flex items-center justify-between text-xs font-bold mb-1" style={{ color: '#22c55e' }}>
        <span>TIME LEFT</span>
        <span ref={textRef}>30s</span>
      </div>
      <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
        <div
          ref={barRef}
          className="h-full rounded-full"
          style={{ width: '100%', backgroundColor: '#22c55e' }}
        />
      </div>
    </div>
  );
}

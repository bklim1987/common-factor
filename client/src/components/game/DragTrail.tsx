import type { TrailPoint } from '../../hooks/useTouchDrag';

interface DragTrailProps {
  trail: TrailPoint[];
  accentColor: string;
}

export default function DragTrail({ trail, accentColor }: DragTrailProps) {
  if (trail.length < 2) return null;
  const now = Date.now();
  return (
    <>
      {trail.map((pt, i) => {
        const age = now - pt.t;
        const ageFactor = Math.max(0, 1 - age / 400);
        const indexFactor = trail.length > 1 ? i / (trail.length - 1) : 1;
        const size = (6 + indexFactor * 10) * ageFactor;
        const opacity = (0.15 + indexFactor * 0.5) * ageFactor;
        const scale = size / 16;
        if (scale < 0.0625 || opacity < 0.02) return null;
        return (
          <div
            key={i}
            className="fixed pointer-events-none z-40 rounded-full"
            style={{
              left: pt.x,
              top: pt.y,
              width: 16,
              height: 16,
              background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)`,
              opacity,
              transform: `translate(-50%, -50%) scale(${scale})`,
              willChange: 'transform, opacity',
            }}
          />
        );
      })}
    </>
  );
}

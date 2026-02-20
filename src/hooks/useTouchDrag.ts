import { useState, useCallback, useRef, useEffect } from 'react';
import type { Position, PuzzleNumber, MultiplierCard } from '../types/game';

const SVG_CIRCLES: { position: Position; x: number; y: number }[] = [
  { position: 'top', x: 200, y: 46 },
  { position: 'middleLeft', x: 115, y: 193 },
  { position: 'middleRight', x: 285, y: 193 },
  { position: 'bottomLeft', x: 30, y: 340 },
  { position: 'bottomCenter', x: 200, y: 340 },
  { position: 'bottomRight', x: 370, y: 340 },
];

const HIT_RADIUS = 70;
const DRAG_THRESHOLD = 8;
const DRAG_VISUAL_OFFSET_Y = 36;

export interface TouchDragState {
  number: PuzzleNumber | MultiplierCard;
  source: 'pool' | 'multiplier-pool' | 'circle-multiplier' | Position;
  x: number;
  y: number;
  overPosition: Position | null;
}

interface Tracking {
  touchId: number;
  number: PuzzleNumber | MultiplierCard;
  source: 'pool' | 'multiplier-pool' | 'circle-multiplier' | Position;
  sourcePosition?: Position;
  startX: number;
  startY: number;
  active: boolean;
}

export function useTouchDrag(
  svgContainerRef: React.RefObject<HTMLDivElement>,
  onPlace: (position: Position, num: PuzzleNumber | null) => void,
  onPlaceMultiplier?: (position: Position, card: MultiplierCard) => void,
  onPeelMultiplier?: (position: Position) => MultiplierCard | null,
) {
  const [drag, setDrag] = useState<TouchDragState | null>(null);
  const trackingRef = useRef<Tracking | null>(null);
  const placeRef = useRef(onPlace);
  const placeMultiplierRef = useRef(onPlaceMultiplier);
  const peelMultiplierRef = useRef(onPeelMultiplier);
  placeRef.current = onPlace;
  placeMultiplierRef.current = onPlaceMultiplier;
  peelMultiplierRef.current = onPeelMultiplier;

  const toSvgCoords = useCallback((clientX: number, clientY: number, offsetY = 0) => {
    const container = svgContainerRef.current;
    if (!container) return null;
    const svg = container.querySelector('svg');
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / rect.width * 420 - 10,
      y: ((clientY - offsetY) - rect.top) / rect.height * 390,
    };
  }, [svgContainerRef]);

  const getHoveredCircle = useCallback((clientX: number, clientY: number): Position | null => {
    const pt = toSvgCoords(clientX, clientY, DRAG_VISUAL_OFFSET_Y);
    if (!pt) return null;
    let best: Position | null = null;
    let bestDist = Infinity;
    for (const c of SVG_CIRCLES) {
      const d = Math.hypot(pt.x - c.x, pt.y - c.y);
      if (d <= HIT_RADIUS && d < bestDist) {
        best = c.position;
        bestDist = d;
      }
    }
    return best;
  }, [toSvgCoords]);

  const startTracking = useCallback((
    source: 'pool' | Position,
    num: PuzzleNumber,
    e: React.TouchEvent,
  ) => {
    if (trackingRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    trackingRef.current = {
      touchId: touch.identifier,
      number: num,
      source,
      startX: touch.clientX,
      startY: touch.clientY,
      active: false,
    };
  }, []);

  const startTrackingMultiplier = useCallback((
    card: MultiplierCard,
    e: React.TouchEvent,
  ) => {
    if (trackingRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    trackingRef.current = {
      touchId: touch.identifier,
      number: card,
      source: 'multiplier-pool',
      startX: touch.clientX,
      startY: touch.clientY,
      active: false,
    };
  }, []);

  const startTrackingPeelMultiplier = useCallback((
    position: Position,
    card: MultiplierCard,
    e: React.TouchEvent,
  ) => {
    if (trackingRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    trackingRef.current = {
      touchId: touch.identifier,
      number: card,
      source: 'circle-multiplier',
      sourcePosition: position,
      startX: touch.clientX,
      startY: touch.clientY,
      active: false,
    };
  }, []);

  useEffect(() => {
    const onMove = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        const t = trackingRef.current;
        if (t && touch.identifier === t.touchId) {
          if (!t.active) {
            if (Math.hypot(touch.clientX - t.startX, touch.clientY - t.startY) < DRAG_THRESHOLD) continue;
            t.active = true;
          }
          e.preventDefault();
          setDrag({
            number: t.number,
            source: t.source,
            x: touch.clientX,
            y: touch.clientY,
            overPosition: getHoveredCircle(touch.clientX, touch.clientY),
          });
        }
      }
    };

    const onEnd = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        const t = trackingRef.current;
        if (t && touch.identifier === t.touchId) {
          if (t.active) {
            e.preventDefault();
            const target = getHoveredCircle(touch.clientX, touch.clientY);
            if (t.source === 'multiplier-pool') {
              if (target && placeMultiplierRef.current) {
                placeMultiplierRef.current(target, t.number as MultiplierCard);
              }
            } else if (t.source === 'circle-multiplier') {
              if (target && target !== t.sourcePosition && placeMultiplierRef.current && peelMultiplierRef.current) {
                peelMultiplierRef.current(t.sourcePosition!);
                placeMultiplierRef.current(target, t.number as MultiplierCard);
              } else if (!target && peelMultiplierRef.current) {
                peelMultiplierRef.current(t.sourcePosition!);
              }
            } else if (target) {
              if (t.source === 'pool') {
                placeRef.current(target, t.number as PuzzleNumber);
              } else if (target !== t.source) {
                placeRef.current(target, t.number as PuzzleNumber);
                placeRef.current(t.source as Position, null);
              }
            } else if (t.source !== 'pool') {
              placeRef.current(t.source as Position, null);
            }
          }
          trackingRef.current = null;
          setDrag(null);
        }
      }
    };

    const onCancel = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (trackingRef.current?.touchId === touch.identifier) {
          trackingRef.current = null;
          setDrag(null);
        }
      }
    };

    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
    document.addEventListener('touchcancel', onCancel);
    return () => {
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onCancel);
    };
  }, [getHoveredCircle]);

  return { touchDrag: drag, startTracking, startTrackingMultiplier, startTrackingPeelMultiplier };
}

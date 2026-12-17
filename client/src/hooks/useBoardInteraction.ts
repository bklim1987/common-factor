import { useState, useCallback, useRef, useMemo } from 'react';
import type {
  Difficulty,
  MultiplierCard,
  MultiplierPlacements,
  Placements,
  Position,
  PuzzleNumber,
} from '../types/game';
import { countAvailableOnes } from '../lib/numberPool';
import { setMultiplierDragGhost, setNumberDragGhost } from '../lib/dragGhost';
import { useTouchDrag } from './useTouchDrag';

interface UseBoardInteractionOptions {
  placements: Placements;
  multiplierPlacements: MultiplierPlacements;
  locked: boolean;
  isAdvanced: boolean;
  accentColor: string;
  onPlace: (position: Position, num: PuzzleNumber | null) => void;
  onSwap: (from: Position, to: Position) => void;
  onPlaceMultiplier: (position: Position, card: MultiplierCard) => void;
  onRemoveMultiplier: (position: Position) => void;
  onPeelMultiplier: (position: Position) => MultiplierCard | null;
}

export function useBoardInteraction({
  placements,
  multiplierPlacements,
  locked,
  isAdvanced,
  accentColor,
  onPlace,
  onSwap,
  onPlaceMultiplier,
  onRemoveMultiplier,
  onPeelMultiplier,
}: UseBoardInteractionOptions) {
  const [activeNumber, setActiveNumber] = useState<PuzzleNumber | null>(null);
  const [activeMultiplier, setActiveMultiplier] = useState<MultiplierCard | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<Position | null>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const difficulty: Difficulty = isAdvanced ? 'advanced' : 'basic';

  const availableOnes = useMemo(
    () => countAvailableOnes(placements, difficulty),
    [placements, difficulty],
  );

  const canAutoFillOneAt = useCallback(
    (position: Position): boolean =>
      placements[position] == null && availableOnes > 0,
    [placements, availableOnes],
  );

  const handleCircleClick = useCallback(
    (position: Position) => {
      if (locked) return;

      const hasNumber = placements[position] != null;
      const hasMultiplier = (multiplierPlacements[position]?.length ?? 0) > 0;

      if (activeMultiplier !== null) {
        if (hasNumber || isAdvanced) {
          onPlaceMultiplier(position, activeMultiplier);
          setActiveMultiplier(null);
        } else if (canAutoFillOneAt(position)) {
          onPlace(position, 1 as PuzzleNumber);
          onPlaceMultiplier(position, activeMultiplier);
          setActiveMultiplier(null);
        }
        return;
      }

      if (activeNumber !== null) {
        onPlace(position, activeNumber);
        setActiveNumber(null);
        return;
      }

      if (hasNumber) {
        onPlace(position, null);
      } else if (hasMultiplier) {
        onRemoveMultiplier(position);
      }
    },
    [
      activeNumber,
      activeMultiplier,
      placements,
      multiplierPlacements,
      locked,
      isAdvanced,
      onPlace,
      onPlaceMultiplier,
      onRemoveMultiplier,
      canAutoFillOneAt,
    ],
  );

  const handleNumberClick = useCallback(
    (num: PuzzleNumber) => {
      if (locked) return;
      if (activeMultiplier !== null) setActiveMultiplier(null);
      setActiveNumber(activeNumber === num ? null : num);
    },
    [activeNumber, activeMultiplier, locked],
  );

  const handleMultiplierClick = useCallback(
    (card: MultiplierCard) => {
      if (locked) return;
      setActiveMultiplier(activeMultiplier === card ? null : card);
      setActiveNumber(null);
    },
    [locked, activeMultiplier],
  );

  const touch = useTouchDrag(
    svgContainerRef,
    onPlace,
    onSwap,
    onPlaceMultiplier,
    onPeelMultiplier,
    canAutoFillOneAt,
    handleCircleClick,
    handleNumberClick,
    handleMultiplierClick,
  );

  const handleDragOverCircle = useCallback(
    (position: Position, e: React.DragEvent) => {
      e.preventDefault();
      setDragOverPosition(position);
    },
    [],
  );

  const handleDropOnCircle = useCallback(
    (position: Position, e: React.DragEvent) => {
      e.preventDefault();
      setDragOverPosition(null);

      const multiplierStr = e.dataTransfer.getData('multiplier');
      const source = e.dataTransfer.getData('source');
      const sourcePos = e.dataTransfer.getData('sourcePosition');

      if (multiplierStr && source === 'multiplier-pool') {
        onPlaceMultiplier(position, Number(multiplierStr) as MultiplierCard);
        return;
      }

      if (multiplierStr && source === 'circle-multiplier-peel' && sourcePos) {
        const card = Number(multiplierStr) as MultiplierCard;
        if (sourcePos !== position) {
          onPeelMultiplier(sourcePos as Position);
          onPlaceMultiplier(position, card);
        }
        return;
      }

      const numStr = e.dataTransfer.getData('number');
      if (numStr) {
        const num = Number(numStr) as PuzzleNumber;
        if (source === 'circle' && sourcePos) {
          onSwap(sourcePos as Position, position);
        } else {
          onPlace(position, num);
        }
      }
    },
    [onPlace, onSwap, onPlaceMultiplier, onPeelMultiplier],
  );

  const handleDragStartFromCircle = useCallback(
    (position: Position, num: PuzzleNumber, e: React.DragEvent) => {
      e.dataTransfer.setData('number', String(num));
      e.dataTransfer.setData('source', 'circle');
      e.dataTransfer.setData('sourcePosition', position);
      setNumberDragGhost(e, num, accentColor);
    },
    [accentColor],
  );

  const handlePeelMultiplierDragStart = useCallback(
    (position: Position, card: MultiplierCard, e: React.DragEvent) => {
      e.dataTransfer.setData('multiplier', String(card));
      e.dataTransfer.setData('source', 'circle-multiplier-peel');
      e.dataTransfer.setData('sourcePosition', position);
      setMultiplierDragGhost(e, card, accentColor);
    },
    [accentColor],
  );

  const handleEmptySpaceDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const source = e.dataTransfer.getData('source');
      const sourcePos = e.dataTransfer.getData('sourcePosition');

      if (source === 'circle' && sourcePos) {
        onPlace(sourcePos as Position, null);
      }
      if (source === 'circle-multiplier-peel' && sourcePos) {
        onPeelMultiplier(sourcePos as Position);
      }
    },
    [onPlace, onPeelMultiplier],
  );

  const allFilled = Object.keys(placements).length === 6;
  const effectiveDragOver = touch.touchDrag?.overPosition ?? dragOverPosition;
  const activeTouchIsMultiplier = touch.touchDrag?.source === 'multiplier-pool';
  const displayActiveMultiplier = activeTouchIsMultiplier
    ? (touch.touchDrag?.number as MultiplierCard)
    : activeMultiplier;

  return {
    svgContainerRef,
    difficulty,
    activeNumber,
    activeMultiplier,
    displayActiveMultiplier,
    effectiveDragOver,
    allFilled,
    canAutoFillOneAt,
    handleCircleClick,
    handleNumberClick,
    handleMultiplierClick,
    handleDragOverCircle,
    handleDropOnCircle,
    handleDragStartFromCircle,
    handlePeelMultiplierDragStart,
    handleEmptySpaceDrop,
    clearDragOver: () => setDragOverPosition(null),
    ...touch,
  };
}

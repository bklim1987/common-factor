import type {
  Difficulty,
  MultiplierCard,
  MultiplierPlacements,
  Placements,
  Position,
  PuzzleNumber,
} from '../types/game';
import { getPoolNumbers } from './numberPool';

export interface BoardPieces {
  placements: Placements;
  multiplierPlacements: MultiplierPlacements;
}

export function countValues(placements: Placements): Map<PuzzleNumber, number> {
  const counts = new Map<PuzzleNumber, number>();
  for (const val of Object.values(placements)) {
    if (val != null) counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  return counts;
}

export function isCardUsed(
  card: MultiplierCard,
  multiplierPlacements: MultiplierPlacements,
): boolean {
  for (const cards of Object.values(multiplierPlacements)) {
    if (cards && cards.includes(card)) return true;
  }
  return false;
}

/** Place or clear a number at a circle. Pure; returns new board pieces. */
export function applyPlaceNumber(
  pieces: BoardPieces,
  position: Position,
  num: PuzzleNumber | null,
  difficulty: Difficulty,
): BoardPieces {
  const placements = { ...pieces.placements };
  const multiplierPlacements: MultiplierPlacements = { ...pieces.multiplierPlacements };

  if (num === null) {
    delete placements[position];
    delete multiplierPlacements[position];
  } else {
    const placedCounts = countValues(placements);
    const numbers = getPoolNumbers(difficulty);
    const totalAvailable = numbers.filter((n) => n === num).length;
    const currentlyPlaced = placedCounts.get(num) ?? 0;
    const alreadyAtPosition = placements[position] === num;

    if (!alreadyAtPosition && currentlyPlaced >= totalAvailable) {
      const entries = Object.entries(placements) as [Position, PuzzleNumber][];
      const matchPos = entries.find(([pos, val]) => val === num && pos !== position);
      if (matchPos) {
        delete placements[matchPos[0]];
        delete multiplierPlacements[matchPos[0]];
      }
    }

    const hasExistingMultiplier = multiplierPlacements[position] != null;
    if (placements[position] !== num && placements[position] != null && !hasExistingMultiplier) {
      delete multiplierPlacements[position];
    }
    placements[position] = num;
  }

  return { placements, multiplierPlacements };
}

/** Swap two circles (numbers + multiplier stacks). */
export function applySwap(pieces: BoardPieces, from: Position, to: Position): BoardPieces {
  const placements = { ...pieces.placements };
  const multiplierPlacements: MultiplierPlacements = { ...pieces.multiplierPlacements };

  const fromVal = placements[from];
  const toVal = placements[to];
  const fromMult = multiplierPlacements[from];
  const toMult = multiplierPlacements[to];

  if (fromVal !== undefined) placements[to] = fromVal;
  else delete placements[to];

  if (toVal !== undefined) placements[from] = toVal;
  else delete placements[from];

  if (fromMult !== undefined) multiplierPlacements[to] = fromMult;
  else delete multiplierPlacements[to];

  if (toMult !== undefined) multiplierPlacements[from] = toMult;
  else delete multiplierPlacements[from];

  return { placements, multiplierPlacements };
}

/**
 * Stack a multiplier card on a circle.
 * Returns null if the card is already used or the stack is full.
 */
export function applyPlaceMultiplier(
  pieces: BoardPieces,
  position: Position,
  card: MultiplierCard,
): BoardPieces | null {
  if (isCardUsed(card, pieces.multiplierPlacements)) return null;
  const existing = pieces.multiplierPlacements[position] ?? [];
  if (existing.length >= 2) return null;

  return {
    placements: pieces.placements,
    multiplierPlacements: {
      ...pieces.multiplierPlacements,
      [position]: [...existing, card],
    },
  };
}

export function applyRemoveMultiplier(pieces: BoardPieces, position: Position): BoardPieces {
  const multiplierPlacements = { ...pieces.multiplierPlacements };
  delete multiplierPlacements[position];
  return { placements: pieces.placements, multiplierPlacements };
}

/** Peel the top multiplier from a circle. */
export function applyPeelMultiplier(
  pieces: BoardPieces,
  position: Position,
): { pieces: BoardPieces; peeled: MultiplierCard } | null {
  const stack = pieces.multiplierPlacements[position];
  if (!stack || stack.length === 0) return null;

  const peeled = stack[stack.length - 1];
  const newStack = stack.slice(0, -1);
  const multiplierPlacements: MultiplierPlacements = { ...pieces.multiplierPlacements };
  if (newStack.length === 0) {
    delete multiplierPlacements[position];
  } else {
    multiplierPlacements[position] = newStack;
  }

  return {
    peeled,
    pieces: { placements: pieces.placements, multiplierPlacements },
  };
}

import type { Difficulty, PuzzleNumber } from '../types/game';

/** Full pool for a difficulty (duplicates matter for advanced ones). */
export const BASIC_NUMBERS: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
export const ADVANCED_NUMBERS: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];

/** Unique values used by cycle buttons. */
export const BASIC_UNIQUE: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
export const ADVANCED_UNIQUE: PuzzleNumber[] = [1, 5, 7, 11, 13];

export function getPoolNumbers(difficulty: Difficulty): PuzzleNumber[] {
  return difficulty === 'advanced' ? ADVANCED_NUMBERS : BASIC_NUMBERS;
}

export function getUniqueNumbers(difficulty: Difficulty): PuzzleNumber[] {
  return difficulty === 'advanced' ? ADVANCED_UNIQUE : BASIC_UNIQUE;
}

export function countAvailableOnes(
  placements: Partial<Record<string, PuzzleNumber | null | undefined>>,
  difficulty: Difficulty,
): number {
  const pool = getPoolNumbers(difficulty);
  const onesInPool = pool.filter((n) => n === 1).length;
  const placedOnes = Object.values(placements).filter((v) => v === 1).length;
  return onesInPool - placedOnes;
}

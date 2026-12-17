import { useState, useCallback, useRef } from 'react';
import type {
  SoloGameState,
  SoloPhase,
  SoloRoundResult,
  PuzzleNumber,
  Position,
  Difficulty,
  MultiplierCard,
} from '../types/game';
import { getAllBasicPuzzles, validateAnswer, generateAdvancedPuzzle } from '../lib/puzzleEngine';
import { playPlace, playSuccess } from '../lib/sounds';
import {
  applyPeelMultiplier,
  applyPlaceMultiplier,
  applyPlaceNumber,
  applyRemoveMultiplier,
  applySwap,
  isCardUsed,
} from '../lib/placements';

function selectOnePuzzle() {
  const puzzles = getAllBasicPuzzles();
  return puzzles[Math.floor(Math.random() * puzzles.length)];
}

const initialState: SoloGameState = {
  phase: 'landing',
  currentRound: 0,
  playerName: '',
  difficulty: 'basic',
  puzzle: null,
  placements: {},
  multiplierPlacements: {},
  roundStartTime: null,
  currentAttempts: 0,
  roundResults: [],
  countdownSeconds: null,
};

export function useSoloGameState() {
  const [state, setState] = useState<SoloGameState>(initialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const startSoloGame = useCallback((playerName: string, difficulty: Difficulty = 'basic') => {
    setState({
      ...initialState,
      phase: 'countdown',
      currentRound: 1,
      playerName,
      difficulty,
      roundResults: [],
    });
  }, []);

  const startCountdown = useCallback((difficulty?: Difficulty) => {
    setState((prev) => ({ ...prev, countdownSeconds: 3 }));

    countdownTimerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.countdownSeconds === null) return prev;
        const next = prev.countdownSeconds - 1;
        if (next < 0) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          const effectiveDifficulty = difficulty ?? prev.difficulty;
          const puzzle = effectiveDifficulty === 'advanced'
            ? generateAdvancedPuzzle()
            : selectOnePuzzle();
          return {
            ...prev,
            phase: 'playing' as SoloPhase,
            countdownSeconds: null,
            puzzle,
            placements: {},
            multiplierPlacements: {},
            roundStartTime: Date.now(),
            currentAttempts: 0,
          };
        }
        return { ...prev, countdownSeconds: next };
      });
    }, 1000);
  }, []);

  const placeNumber = useCallback(
    (position: Position, num: PuzzleNumber | null) => {
      const prev = stateRef.current;
      if (prev.phase !== 'playing' && prev.phase !== 'wrong') return;
      if (num !== null) playPlace();

      setState((current) => {
        if (current.phase !== 'playing' && current.phase !== 'wrong') return current;
        const next = applyPlaceNumber(
          {
            placements: current.placements,
            multiplierPlacements: current.multiplierPlacements,
          },
          position,
          num,
          current.difficulty,
        );
        return { ...current, ...next };
      });
    },
    []
  );

  const swapPositions = useCallback(
    (from: Position, to: Position) => {
      const prev = stateRef.current;
      if (prev.phase !== 'playing' && prev.phase !== 'wrong') return;
      if (from !== to) playPlace();

      setState((current) => {
        if (current.phase !== 'playing' && current.phase !== 'wrong') return current;
        const next = applySwap(
          {
            placements: current.placements,
            multiplierPlacements: current.multiplierPlacements,
          },
          from,
          to,
        );
        return { ...current, ...next };
      });
    },
    []
  );

  const placeMultiplier = useCallback(
    (position: Position, card: MultiplierCard) => {
      const prev = stateRef.current;
      if (prev.phase !== 'playing' && prev.phase !== 'wrong') return;
      if (isCardUsed(card, prev.multiplierPlacements)) return;
      const existing = prev.multiplierPlacements[position] ?? [];
      if (existing.length >= 2) return;
      playPlace();

      setState((current) => {
        if (current.phase !== 'playing' && current.phase !== 'wrong') return current;
        const next = applyPlaceMultiplier(
          {
            placements: current.placements,
            multiplierPlacements: current.multiplierPlacements,
          },
          position,
          card,
        );
        if (!next) return current;
        return { ...current, ...next };
      });
    },
    []
  );

  const removeMultiplier = useCallback(
    (position: Position) => {
      setState((prev) => {
        if (prev.phase !== 'playing' && prev.phase !== 'wrong') return prev;
        const next = applyRemoveMultiplier(
          {
            placements: prev.placements,
            multiplierPlacements: prev.multiplierPlacements,
          },
          position,
        );
        return { ...prev, ...next };
      });
    },
    []
  );

  const peelMultiplier = useCallback(
    (position: Position): MultiplierCard | null => {
      let peeled: MultiplierCard | null = null;
      setState((prev) => {
        if (prev.phase !== 'playing' && prev.phase !== 'wrong') return prev;
        const result = applyPeelMultiplier(
          {
            placements: prev.placements,
            multiplierPlacements: prev.multiplierPlacements,
          },
          position,
        );
        if (!result) return prev;
        peeled = result.peeled;
        return { ...prev, ...result.pieces };
      });
      return peeled;
    },
    []
  );

  const submitAnswer = useCallback(() => {
    const prev = stateRef.current;
    if (!prev.puzzle) return;
    if (prev.phase !== 'playing' && prev.phase !== 'wrong') return;

    const isCorrect = validateAnswer(
      prev.placements,
      prev.puzzle.products,
      prev.multiplierPlacements,
      prev.difficulty,
    );
    if (isCorrect) playSuccess();

    setState((current) => {
      if (!current.puzzle) return current;

      const correct = validateAnswer(
        current.placements,
        current.puzzle.products,
        current.multiplierPlacements,
        current.difficulty,
      );
      const attempts = current.currentAttempts + 1;
      const now = Date.now();
      const timeMs = current.roundStartTime ? now - current.roundStartTime : 0;

      if (correct) {
        const roundResult: SoloRoundResult = {
          roundNumber: current.roundResults.length + 1,
          timeMs,
          attempts,
        };
        return {
          ...current,
          phase: 'correct' as SoloPhase,
          currentAttempts: attempts,
          roundResults: [...current.roundResults, roundResult],
        };
      } else {
        return {
          ...current,
          phase: 'wrong' as SoloPhase,
          currentAttempts: attempts,
        };
      }
    });
  }, []);

  const continueAfterWrong = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'playing' as SoloPhase,
    }));
  }, []);

  const nextQuestion = useCallback(() => {
    clearTimers();
    setState((prev) => ({
      ...prev,
      phase: 'nextCountdown' as SoloPhase,
      countdownSeconds: 3,
    }));

    countdownTimerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.countdownSeconds === null) return prev;
        const next = prev.countdownSeconds - 1;
        if (next < 0) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          const puzzle = prev.difficulty === 'advanced'
            ? generateAdvancedPuzzle()
            : selectOnePuzzle();
          return {
            ...prev,
            phase: 'playing' as SoloPhase,
            countdownSeconds: null,
            puzzle,
            placements: {},
            multiplierPlacements: {},
            roundStartTime: Date.now(),
            currentAttempts: 0,
            currentRound: prev.currentRound + 1,
          };
        }
        return { ...prev, countdownSeconds: next };
      });
    }, 1000);
  }, [clearTimers]);

  const showSummary = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'summary' as SoloPhase,
    }));
  }, []);

  const resetGame = useCallback(() => {
    clearTimers();
    setState({
      ...initialState,
    });
  }, [clearTimers]);

  return {
    state,
    startSoloGame,
    startCountdown,
    placeNumber,
    swapPositions,
    placeMultiplier,
    removeMultiplier,
    peelMultiplier,
    submitAnswer,
    continueAfterWrong,
    nextQuestion,
    showSummary,
    resetGame,
  };
}

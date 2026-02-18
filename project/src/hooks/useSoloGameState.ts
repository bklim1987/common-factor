import { useState, useCallback, useRef } from 'react';
import type {
  SoloGameState,
  SoloPhase,
  SoloRoundResult,
  PuzzleNumber,
  Position,
  Placements,
  Difficulty,
  MultiplierCard,
  MultiplierPlacements,
} from '../types/game';
import { getAllPuzzles, validateAnswer, generateAdvancedPuzzle } from '../lib/puzzleEngine';

function selectOnePuzzle() {
  const puzzles = getAllPuzzles();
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
      setState((prev) => {
        if (prev.phase !== 'playing' && prev.phase !== 'wrong') return prev;

        const currentPlacements: Placements = { ...prev.placements };
        const currentMultiplierPlacements: MultiplierPlacements = { ...prev.multiplierPlacements };

        if (num === null) {
          delete currentPlacements[position];
          delete currentMultiplierPlacements[position];
        } else {
          for (const [pos, val] of Object.entries(currentPlacements)) {
            if (val === num && pos !== position) {
              delete currentPlacements[pos as Position];
              delete currentMultiplierPlacements[pos as Position];
            }
          }
          if (currentPlacements[position] !== num) {
            delete currentMultiplierPlacements[position];
          }
          currentPlacements[position] = num;
        }

        return {
          ...prev,
          placements: currentPlacements,
          multiplierPlacements: currentMultiplierPlacements,
        };
      });
    },
    []
  );

  const swapPositions = useCallback(
    (from: Position, to: Position) => {
      setState((prev) => {
        if (prev.phase !== 'playing' && prev.phase !== 'wrong') return prev;
        const currentPlacements = { ...prev.placements };
        const currentMultiplierPlacements = { ...prev.multiplierPlacements };

        const fromVal = currentPlacements[from];
        const toVal = currentPlacements[to];
        const fromMult = currentMultiplierPlacements[from];
        const toMult = currentMultiplierPlacements[to];

        if (fromVal !== undefined) currentPlacements[to] = fromVal;
        else delete currentPlacements[to];

        if (toVal !== undefined) currentPlacements[from] = toVal;
        else delete currentPlacements[from];

        if (fromMult !== undefined) currentMultiplierPlacements[to] = fromMult;
        else delete currentMultiplierPlacements[to];

        if (toMult !== undefined) currentMultiplierPlacements[from] = toMult;
        else delete currentMultiplierPlacements[from];

        return {
          ...prev,
          placements: currentPlacements,
          multiplierPlacements: currentMultiplierPlacements,
        };
      });
    },
    []
  );

  const placeMultiplier = useCallback(
    (position: Position, card: MultiplierCard) => {
      setState((prev) => {
        if (prev.phase !== 'playing' && prev.phase !== 'wrong') return prev;
        if (prev.placements[position] == null) return prev;

        const currentMultiplierPlacements: MultiplierPlacements = { ...prev.multiplierPlacements };

        for (const [pos, val] of Object.entries(currentMultiplierPlacements)) {
          if (val === card) {
            delete currentMultiplierPlacements[pos as Position];
          }
        }

        currentMultiplierPlacements[position] = card;

        return {
          ...prev,
          multiplierPlacements: currentMultiplierPlacements,
        };
      });
    },
    []
  );

  const removeMultiplier = useCallback(
    (position: Position) => {
      setState((prev) => {
        if (prev.phase !== 'playing' && prev.phase !== 'wrong') return prev;
        const currentMultiplierPlacements = { ...prev.multiplierPlacements };
        delete currentMultiplierPlacements[position];
        return {
          ...prev,
          multiplierPlacements: currentMultiplierPlacements,
        };
      });
    },
    []
  );

  const submitAnswer = useCallback(() => {
    setState((prev) => {
      if (!prev.puzzle) return prev;

      const isCorrect = validateAnswer(prev.placements, prev.puzzle.products, prev.multiplierPlacements);
      const attempts = prev.currentAttempts + 1;
      const now = Date.now();
      const timeMs = prev.roundStartTime ? now - prev.roundStartTime : 0;

      if (isCorrect) {
        const roundResult: SoloRoundResult = {
          roundNumber: prev.currentRound,
          timeMs,
          attempts,
        };
        return {
          ...prev,
          phase: 'correct' as SoloPhase,
          currentAttempts: attempts,
          roundResults: [...prev.roundResults, roundResult],
        };
      } else {
        return {
          ...prev,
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
    submitAnswer,
    continueAfterWrong,
    nextQuestion,
    showSummary,
    resetGame,
  };
}

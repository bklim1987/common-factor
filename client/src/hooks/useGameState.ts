import { useState, useCallback, useRef, useEffect } from 'react';
import type {
  GameState,
  GameMode,
  GamePhase,
  PuzzleNumber,
  Position,
  RoundResult,
  PlayerState,
  Difficulty,
  MultiplierCard,
  MultiplierPlacements,
  Placements,
} from '../types/game';
import { selectTwoPuzzles, validateAnswer, generateAdvancedPuzzles } from '../lib/puzzleEngine';
import { createSession, saveRound, saveResult } from '../lib/gameDb';

const BASIC_NUMBERS: PuzzleNumber[] = [1, 2, 3, 5, 7, 11];
const ADVANCED_NUMBERS: PuzzleNumber[] = [1, 1, 5, 7, 11, 13];

function countValues(placements: Placements): Map<PuzzleNumber, number> {
  const counts = new Map<PuzzleNumber, number>();
  for (const val of Object.values(placements)) {
    if (val != null) counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  return counts;
}

function isCardUsed(card: MultiplierCard, multiplierPlacements: MultiplierPlacements): boolean {
  for (const cards of Object.values(multiplierPlacements)) {
    if (cards && cards.includes(card)) return true;
  }
  return false;
}

const OPPONENT_DEADLINE_MS = 30_000;

function initialPlayerState(name: string): PlayerState {
  return {
    name,
    placements: {},
    multiplierPlacements: {},
    submitted: false,
    submittedAt: null,
    timeMs: null,
    correct: null,
  };
}

const initialState: GameState = {
  phase: 'landing',
  mode: 'bo1',
  difficulty: 'basic',
  currentRound: 0,
  totalRounds: 1,
  player1: initialPlayerState('Player 1'),
  player2: initialPlayerState('Player 2'),
  player1Puzzle: null,
  player2Puzzle: null,
  roundResults: [],
  roundStartTime: null,
  countdownSeconds: null,
  opponentDeadline: null,
  sessionId: null,
};

export function useGameState() {
  const [state, setState] = useState<GameState>(initialState);
  const deadlineTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (deadlineTimerRef.current) {
      clearTimeout(deadlineTimerRef.current);
      deadlineTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const startGame = useCallback(
    async (mode: GameMode, p1Name: string, p2Name: string, difficulty: Difficulty = 'basic') => {
      const sessionId = await createSession(p1Name, p2Name, mode);
      setState((prev) => ({
        ...prev,
        phase: 'countdown',
        mode,
        difficulty,
        totalRounds: mode === 'bo3' ? 3 : 1,
        currentRound: 1,
        player1: initialPlayerState(p1Name),
        player2: initialPlayerState(p2Name),
        roundResults: [],
        sessionId,
      }));
    },
    []
  );

  const startCountdown = useCallback(() => {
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
          const [p1Puzzle, p2Puzzle] = prev.difficulty === 'advanced'
            ? generateAdvancedPuzzles()
            : selectTwoPuzzles();
          return {
            ...prev,
            phase: 'playing',
            countdownSeconds: null,
            player1Puzzle: p1Puzzle,
            player2Puzzle: p2Puzzle,
            player1: {
              ...prev.player1,
              placements: {},
              multiplierPlacements: {},
              submitted: false,
              submittedAt: null,
              timeMs: null,
              correct: null,
            },
            player2: {
              ...prev.player2,
              placements: {},
              multiplierPlacements: {},
              submitted: false,
              submittedAt: null,
              timeMs: null,
              correct: null,
            },
            roundStartTime: Date.now(),
            opponentDeadline: null,
          };
        }
        return { ...prev, countdownSeconds: next };
      });
    }, 1000);
  }, []);

  const evaluateRound = useCallback(
    (currentState: GameState): GameState => {
      const p1 = currentState.player1;
      const p2 = currentState.player2;

      const p1Correct = p1.submitted
        ? validateAnswer(
            p1.placements,
            currentState.player1Puzzle!.products,
            p1.multiplierPlacements,
            currentState.difficulty
          )
        : false;
      const p2Correct = p2.submitted
        ? validateAnswer(
            p2.placements,
            currentState.player2Puzzle!.products,
            p2.multiplierPlacements,
            currentState.difficulty
          )
        : false;

      let winner: 'player1' | 'player2' | 'draw' = 'draw';
      if (p1Correct && p2Correct) {
        if (p1.timeMs! < p2.timeMs!) winner = 'player1';
        else if (p2.timeMs! < p1.timeMs!) winner = 'player2';
      } else if (p1Correct) {
        winner = 'player1';
      } else if (p2Correct) {
        winner = 'player2';
      }

      const roundResult: RoundResult = {
        roundNumber: currentState.currentRound,
        player1Correct: p1Correct,
        player2Correct: p2Correct,
        player1TimeMs: p1.timeMs,
        player2TimeMs: p2.timeMs,
        winner,
      };

      if (currentState.sessionId) {
        saveRound(
          currentState.sessionId,
          currentState.currentRound,
          currentState.player1Puzzle!.products,
          currentState.player2Puzzle!.products,
          p1.submitted ? p1.placements : null,
          p2.submitted ? p2.placements : null,
          p1.timeMs,
          p2.timeMs,
          p1Correct,
          p2Correct,
          winner
        );
      }

      return {
        ...currentState,
        phase: 'roundResult',
        player1: { ...p1, correct: p1Correct },
        player2: { ...p2, correct: p2Correct },
        roundResults: [...currentState.roundResults, roundResult],
        opponentDeadline: null,
      };
    },
    []
  );

  const submitAnswer = useCallback(
    (player: 'player1' | 'player2') => {
      clearTimers();

      setState((prev) => {
        if (prev.phase !== 'playing' && prev.phase !== 'oneSubmitted') return prev;

        const playerState = prev[player];
        const otherPlayer = player === 'player1' ? 'player2' : 'player1';
        const otherState = prev[otherPlayer];

        if (playerState.submitted) return prev;

        const now = Date.now();

        if (prev.opponentDeadline !== null && now > prev.opponentDeadline) return prev;

        const timeMs = prev.roundStartTime ? now - prev.roundStartTime : 0;

        const updatedPlayer: PlayerState = {
          ...playerState,
          submitted: true,
          submittedAt: now,
          timeMs,
        };

        const newState = {
          ...prev,
          [player]: updatedPlayer,
        };

        if (otherState.submitted) {
          return evaluateRound(newState);
        }

        return {
          ...newState,
          phase: 'oneSubmitted' as GamePhase,
          opponentDeadline: now + OPPONENT_DEADLINE_MS,
        };
      });
    },
    [clearTimers, evaluateRound]
  );

  useEffect(() => {
    if (state.phase === 'oneSubmitted' && state.opponentDeadline) {
      const remaining = state.opponentDeadline - Date.now();
      if (remaining <= 0) {
        clearTimers();
        setState((prev) => evaluateRound(prev));
        return;
      }

      deadlineTimerRef.current = setTimeout(() => {
        setState((prev) => evaluateRound(prev));
      }, remaining);

      return () => {
        if (deadlineTimerRef.current) {
          clearTimeout(deadlineTimerRef.current);
        }
      };
    }
  }, [state.phase, state.opponentDeadline, clearTimers, evaluateRound]);

  const placeNumber = useCallback(
    (player: 'player1' | 'player2', position: Position, num: PuzzleNumber | null) => {
      setState((prev) => {
        if (prev[player].submitted) return prev;
        if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return prev;

        const currentPlacements = { ...prev[player].placements };
        const currentMultiplierPlacements: MultiplierPlacements = { ...prev[player].multiplierPlacements };

        if (num === null) {
          delete currentPlacements[position];
          delete currentMultiplierPlacements[position];
        } else {
          const placedCounts = countValues(currentPlacements);
          const numbers = prev.difficulty === 'advanced' ? ADVANCED_NUMBERS : BASIC_NUMBERS;
          const totalAvailable = numbers.filter((n) => n === num).length;
          const currentlyPlaced = placedCounts.get(num) ?? 0;
          const alreadyAtPosition = currentPlacements[position] === num;

          if (!alreadyAtPosition && currentlyPlaced >= totalAvailable) {
            const positions = Object.entries(currentPlacements) as [Position, PuzzleNumber][];
            const matchPos = positions.find(([pos, val]) => val === num && pos !== position);
            if (matchPos) {
              delete currentPlacements[matchPos[0]];
              delete currentMultiplierPlacements[matchPos[0]];
            }
          }

          const hasExistingMultiplier = currentMultiplierPlacements[position] != null;
          if (currentPlacements[position] !== num && currentPlacements[position] != null && !hasExistingMultiplier) {
            delete currentMultiplierPlacements[position];
          }
          currentPlacements[position] = num;
        }

        return {
          ...prev,
          [player]: {
            ...prev[player],
            placements: currentPlacements,
            multiplierPlacements: currentMultiplierPlacements,
          },
        };
      });
    },
    []
  );

  const swapPositions = useCallback(
    (player: 'player1' | 'player2', from: Position, to: Position) => {
      setState((prev) => {
        if (prev[player].submitted) return prev;
        if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return prev;
        const currentPlacements = { ...prev[player].placements };
        const currentMultiplierPlacements: MultiplierPlacements = { ...prev[player].multiplierPlacements };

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
          [player]: {
            ...prev[player],
            placements: currentPlacements,
            multiplierPlacements: currentMultiplierPlacements,
          },
        };
      });
    },
    []
  );

  const placeMultiplier = useCallback(
    (player: 'player1' | 'player2', position: Position, card: MultiplierCard) => {
      setState((prev) => {
        if (prev[player].submitted) return prev;
        if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return prev;
        if (isCardUsed(card, prev[player].multiplierPlacements)) return prev;

        const currentMultiplierPlacements: MultiplierPlacements = { ...prev[player].multiplierPlacements };
        const existing = currentMultiplierPlacements[position] ?? [];
        if (existing.length >= 2) return prev;

        currentMultiplierPlacements[position] = [...existing, card];

        return {
          ...prev,
          [player]: {
            ...prev[player],
            multiplierPlacements: currentMultiplierPlacements,
          },
        };
      });
    },
    []
  );

  const removeMultiplier = useCallback(
    (player: 'player1' | 'player2', position: Position) => {
      setState((prev) => {
        if (prev[player].submitted) return prev;
        if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return prev;
        const currentMultiplierPlacements = { ...prev[player].multiplierPlacements };
        delete currentMultiplierPlacements[position];
        return {
          ...prev,
          [player]: {
            ...prev[player],
            multiplierPlacements: currentMultiplierPlacements,
          },
        };
      });
    },
    []
  );

  const peelMultiplier = useCallback(
    (player: 'player1' | 'player2', position: Position): MultiplierCard | null => {
      let peeled: MultiplierCard | null = null;
      setState((prev) => {
        if (prev[player].submitted) return prev;
        if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return prev;
        const stack = prev[player].multiplierPlacements[position];
        if (!stack || stack.length === 0) return prev;
        peeled = stack[stack.length - 1];
        const newStack = stack.slice(0, -1);
        const currentMultiplierPlacements: MultiplierPlacements = { ...prev[player].multiplierPlacements };
        if (newStack.length === 0) {
          delete currentMultiplierPlacements[position];
        } else {
          currentMultiplierPlacements[position] = newStack;
        }
        return {
          ...prev,
          [player]: {
            ...prev[player],
            multiplierPlacements: currentMultiplierPlacements,
          },
        };
      });
      return peeled;
    },
    []
  );

  const nextRound = useCallback(() => {
    clearTimers();
    setState((prev) => ({
      ...prev,
      phase: 'countdown',
      currentRound: prev.currentRound + 1,
    }));
  }, [clearTimers]);

  const showMatchResult = useCallback(() => {
    setState((prev) => {
      const p1Wins = prev.roundResults.filter(
        (r) => r.winner === 'player1'
      ).length;
      const p2Wins = prev.roundResults.filter(
        (r) => r.winner === 'player2'
      ).length;
      const draws = prev.roundResults.filter(
        (r) => r.winner === 'draw'
      ).length;

      let overallWinner: string | null = null;
      if (p1Wins > p2Wins) overallWinner = 'player1';
      else if (p2Wins > p1Wins) overallWinner = 'player2';
      else overallWinner = 'draw';

      if (prev.sessionId) {
        saveResult(prev.sessionId, p1Wins, p2Wins, draws, overallWinner);
      }

      return { ...prev, phase: 'matchResult' };
    });
  }, []);

  const resetGame = useCallback(() => {
    clearTimers();
    setState((prev) => ({
      ...initialState,
      player1: initialPlayerState(prev.player1.name),
      player2: initialPlayerState(prev.player2.name),
    }));
  }, [clearTimers]);

  return {
    state,
    startGame,
    startCountdown,
    placeNumber,
    swapPositions,
    placeMultiplier,
    removeMultiplier,
    peelMultiplier,
    submitAnswer,
    nextRound,
    showMatchResult,
    resetGame,
  };
}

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
} from '../types/game';
import { selectTwoPuzzles, validateAnswer, generateAdvancedPuzzles } from '../lib/puzzleEngine';
import { createSession, saveRound, saveResult } from '../lib/gameDb';
import { playPlace, playSubmit, playerSide } from '../lib/sounds';
import {
  applyPeelMultiplier,
  applyPlaceMultiplier,
  applyPlaceNumber,
  applyRemoveMultiplier,
  applySwap,
  isCardUsed,
} from '../lib/placements';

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
  const stateRef = useRef(state);
  stateRef.current = state;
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

      const prev = stateRef.current;
      if (prev.phase !== 'playing' && prev.phase !== 'oneSubmitted') return;
      if (prev[player].submitted) return;
      if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return;

      // Cue when the first side locks in (deadline phase starts)
      if (!prev.player1.submitted && !prev.player2.submitted) {
        playSubmit(playerSide(player));
      }

      setState((current) => {
        if (current.phase !== 'playing' && current.phase !== 'oneSubmitted') return current;

        const playerState = current[player];
        const otherPlayer = player === 'player1' ? 'player2' : 'player1';
        const otherState = current[otherPlayer];

        if (playerState.submitted) return current;

        const now = Date.now();

        if (current.opponentDeadline !== null && now > current.opponentDeadline) return current;

        const timeMs = current.roundStartTime ? now - current.roundStartTime : 0;

        const updatedPlayer: PlayerState = {
          ...playerState,
          submitted: true,
          submittedAt: now,
          timeMs,
        };

        const newState = {
          ...current,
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
      const prev = stateRef.current;
      if (prev[player].submitted) return;
      if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return;
      if (num !== null) playPlace(playerSide(player));

      setState((current) => {
        if (current[player].submitted) return current;
        if (current.opponentDeadline !== null && Date.now() > current.opponentDeadline) return current;

        const next = applyPlaceNumber(
          {
            placements: current[player].placements,
            multiplierPlacements: current[player].multiplierPlacements,
          },
          position,
          num,
          current.difficulty,
        );

        return {
          ...current,
          [player]: {
            ...current[player],
            ...next,
          },
        };
      });
    },
    []
  );

  const swapPositions = useCallback(
    (player: 'player1' | 'player2', from: Position, to: Position) => {
      const prev = stateRef.current;
      if (prev[player].submitted) return;
      if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return;
      if (from !== to) playPlace(playerSide(player));

      setState((current) => {
        if (current[player].submitted) return current;
        if (current.opponentDeadline !== null && Date.now() > current.opponentDeadline) return current;

        const next = applySwap(
          {
            placements: current[player].placements,
            multiplierPlacements: current[player].multiplierPlacements,
          },
          from,
          to,
        );

        return {
          ...current,
          [player]: {
            ...current[player],
            ...next,
          },
        };
      });
    },
    []
  );

  const placeMultiplier = useCallback(
    (player: 'player1' | 'player2', position: Position, card: MultiplierCard) => {
      const prev = stateRef.current;
      if (prev[player].submitted) return;
      if (prev.opponentDeadline !== null && Date.now() > prev.opponentDeadline) return;
      if (isCardUsed(card, prev[player].multiplierPlacements)) return;
      const existing = prev[player].multiplierPlacements[position] ?? [];
      if (existing.length >= 2) return;
      playPlace(playerSide(player));

      setState((current) => {
        if (current[player].submitted) return current;
        if (current.opponentDeadline !== null && Date.now() > current.opponentDeadline) return current;

        const next = applyPlaceMultiplier(
          {
            placements: current[player].placements,
            multiplierPlacements: current[player].multiplierPlacements,
          },
          position,
          card,
        );
        if (!next) return current;

        return {
          ...current,
          [player]: {
            ...current[player],
            ...next,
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

        const next = applyRemoveMultiplier(
          {
            placements: prev[player].placements,
            multiplierPlacements: prev[player].multiplierPlacements,
          },
          position,
        );

        return {
          ...prev,
          [player]: {
            ...prev[player],
            ...next,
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

        const result = applyPeelMultiplier(
          {
            placements: prev[player].placements,
            multiplierPlacements: prev[player].multiplierPlacements,
          },
          position,
        );
        if (!result) return prev;
        peeled = result.peeled;

        return {
          ...prev,
          [player]: {
            ...prev[player],
            ...result.pieces,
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

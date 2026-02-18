import { supabase } from './supabase';
import type {
  GameMode,
  TriangleProducts,
  Placements,
} from '../types/game';

export async function createSession(
  player1Name: string,
  player2Name: string,
  mode: GameMode
): Promise<string | null> {
  if (!supabase) {
    console.warn('Database not configured. Session will not be saved.');
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('game_sessions')
      .insert({
        player1_name: player1Name,
        player2_name: player2Name,
        game_mode: mode,
        status: 'in_progress',
      })
      .select('id')
      .maybeSingle();

    if (error || !data) {
      console.error('Failed to create session:', error);
      return null;
    }
    return data.id;
  } catch (error) {
    console.error('Error creating session:', error);
    return null;
  }
}

export async function saveRound(
  sessionId: string,
  roundNumber: number,
  player1Puzzle: TriangleProducts,
  player2Puzzle: TriangleProducts,
  player1Answer: Placements | null,
  player2Answer: Placements | null,
  player1TimeMs: number | null,
  player2TimeMs: number | null,
  player1Correct: boolean,
  player2Correct: boolean,
  roundWinner: string
): Promise<void> {
  if (!supabase) {
    console.warn('Database not configured. Round will not be saved.');
    return;
  }

  try {
    const { error } = await supabase.from('game_rounds').insert({
      session_id: sessionId,
      round_number: roundNumber,
      player1_puzzle: player1Puzzle,
      player2_puzzle: player2Puzzle,
      player1_answer: player1Answer,
      player2_answer: player2Answer,
      player1_time_ms: player1TimeMs,
      player2_time_ms: player2TimeMs,
      player1_correct: player1Correct,
      player2_correct: player2Correct,
      round_winner: roundWinner,
    });

    if (error) {
      console.error('Failed to save round:', error);
    }
  } catch (error) {
    console.error('Error saving round:', error);
  }
}

export async function saveResult(
  sessionId: string,
  player1Score: number,
  player2Score: number,
  draws: number,
  overallWinner: string | null
): Promise<void> {
  if (!supabase) {
    console.warn('Database not configured. Result will not be saved.');
    return;
  }

  try {
    const { error: insertError } = await supabase.from('game_results').insert({
      session_id: sessionId,
      player1_score: player1Score,
      player2_score: player2Score,
      draws,
      overall_winner: overallWinner,
    });

    if (insertError) {
      console.error('Failed to save result:', insertError);
    }

    const { error: updateError } = await supabase
      .from('game_sessions')
      .update({ status: 'completed', winner: overallWinner })
      .eq('id', sessionId);

    if (updateError) {
      console.error('Failed to update session:', updateError);
    }
  } catch (error) {
    console.error('Error saving result:', error);
  }
}

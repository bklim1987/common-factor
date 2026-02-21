import type {
  GameMode,
  TriangleProducts,
  Placements,
} from '../types/game';

async function apiRequest(method: string, url: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export async function createSession(
  player1Name: string,
  player2Name: string,
  mode: GameMode
): Promise<string | null> {
  try {
    const data = await apiRequest('POST', '/api/sessions', {
      player1Name: player1Name,
      player2Name: player2Name,
      gameMode: mode,
      status: 'in_progress',
    });
    return data.id;
  } catch (error) {
    console.error('Failed to create session:', error);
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
  try {
    await apiRequest('POST', '/api/rounds', {
      sessionId,
      roundNumber,
      player1Puzzle,
      player2Puzzle,
      player1Answer,
      player2Answer,
      player1TimeMs,
      player2TimeMs,
      player1Correct,
      player2Correct,
      roundWinner,
    });
  } catch (error) {
    console.error('Failed to save round:', error);
  }
}

export async function saveResult(
  sessionId: string,
  player1Score: number,
  player2Score: number,
  draws: number,
  overallWinner: string | null
): Promise<void> {
  try {
    await apiRequest('POST', '/api/results', {
      sessionId,
      player1Score,
      player2Score,
      draws,
      overallWinner,
    });

    await apiRequest('PATCH', `/api/sessions/${sessionId}`, {
      status: 'completed',
      winner: overallWinner,
    });
  } catch (error) {
    console.error('Failed to save result:', error);
  }
}

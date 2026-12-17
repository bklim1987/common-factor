import { z } from "zod";

export const insertGameSessionSchema = z.object({
  player1Name: z.string().default("Player 1"),
  player2Name: z.string().default("Player 2"),
  gameMode: z.string().default("bo1"),
  status: z.string().default("in_progress"),
  winner: z.string().nullable().optional(),
});

export const insertGameRoundSchema = z.object({
  sessionId: z.string(),
  roundNumber: z.number().int().default(1),
  player1Puzzle: z.unknown().default({}),
  player2Puzzle: z.unknown().default({}),
  player1Answer: z.unknown().nullable().optional(),
  player2Answer: z.unknown().nullable().optional(),
  player1TimeMs: z.number().int().nullable().optional(),
  player2TimeMs: z.number().int().nullable().optional(),
  player1Correct: z.boolean().default(false),
  player2Correct: z.boolean().default(false),
  roundWinner: z.string().nullable().optional(),
});

export const insertGameResultSchema = z.object({
  sessionId: z.string(),
  player1Score: z.number().int().default(0),
  player2Score: z.number().int().default(0),
  draws: z.number().int().default(0),
  overallWinner: z.string().nullable().optional(),
});

export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type InsertGameRound = z.infer<typeof insertGameRoundSchema>;
export type InsertGameResult = z.infer<typeof insertGameResultSchema>;

export interface GameSession extends InsertGameSession {
  id: string;
  createdAt: Date;
}

export interface GameRound extends InsertGameRound {
  id: string;
  createdAt: Date;
}

export interface GameResult extends InsertGameResult {
  id: string;
  completedAt: Date;
}

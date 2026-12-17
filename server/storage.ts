import { randomUUID } from "crypto";
import type {
  GameSession,
  GameRound,
  GameResult,
  InsertGameSession,
  InsertGameRound,
  InsertGameResult,
} from "@shared/schema";

export interface IStorage {
  createSession(session: InsertGameSession): Promise<GameSession>;
  getSession(id: string): Promise<GameSession | undefined>;
  updateSession(id: string, updates: Partial<InsertGameSession>): Promise<GameSession | undefined>;
  createRound(round: InsertGameRound): Promise<GameRound>;
  getRoundsBySession(sessionId: string): Promise<GameRound[]>;
  createResult(result: InsertGameResult): Promise<GameResult>;
  getResultBySession(sessionId: string): Promise<GameResult | undefined>;
}

/** Session records live only for the current process. */
export class MemoryStorage implements IStorage {
  private sessions = new Map<string, GameSession>();
  private rounds = new Map<string, GameRound[]>();
  private results = new Map<string, GameResult>();

  async createSession(session: InsertGameSession): Promise<GameSession> {
    const created: GameSession = {
      id: randomUUID(),
      player1Name: session.player1Name,
      player2Name: session.player2Name,
      gameMode: session.gameMode,
      status: session.status ?? "in_progress",
      winner: session.winner ?? null,
      createdAt: new Date(),
    };
    this.sessions.set(created.id, created);
    this.rounds.set(created.id, []);
    return created;
  }

  async getSession(id: string): Promise<GameSession | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<InsertGameSession>): Promise<GameSession | undefined> {
    const existing = this.sessions.get(id);
    if (!existing) return undefined;
    const updated: GameSession = { ...existing, ...updates };
    this.sessions.set(id, updated);
    return updated;
  }

  async createRound(round: InsertGameRound): Promise<GameRound> {
    const created: GameRound = {
      id: randomUUID(),
      sessionId: round.sessionId,
      roundNumber: round.roundNumber,
      player1Puzzle: round.player1Puzzle,
      player2Puzzle: round.player2Puzzle,
      player1Answer: round.player1Answer ?? null,
      player2Answer: round.player2Answer ?? null,
      player1TimeMs: round.player1TimeMs ?? null,
      player2TimeMs: round.player2TimeMs ?? null,
      player1Correct: round.player1Correct ?? false,
      player2Correct: round.player2Correct ?? false,
      roundWinner: round.roundWinner ?? null,
      createdAt: new Date(),
    };
    const list = this.rounds.get(round.sessionId) ?? [];
    list.push(created);
    this.rounds.set(round.sessionId, list);
    return created;
  }

  async getRoundsBySession(sessionId: string): Promise<GameRound[]> {
    return this.rounds.get(sessionId) ?? [];
  }

  async createResult(result: InsertGameResult): Promise<GameResult> {
    const created: GameResult = {
      id: randomUUID(),
      sessionId: result.sessionId,
      player1Score: result.player1Score ?? 0,
      player2Score: result.player2Score ?? 0,
      draws: result.draws ?? 0,
      overallWinner: result.overallWinner ?? null,
      completedAt: new Date(),
    };
    this.results.set(result.sessionId, created);
    return created;
  }

  async getResultBySession(sessionId: string): Promise<GameResult | undefined> {
    return this.results.get(sessionId);
  }
}

export const storage = new MemoryStorage();

import {
  gameSessions,
  gameRounds,
  gameResults,
  type GameSession,
  type GameRound,
  type GameResult,
  type InsertGameSession,
  type InsertGameRound,
  type InsertGameResult,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  createSession(session: InsertGameSession): Promise<GameSession>;
  getSession(id: string): Promise<GameSession | undefined>;
  updateSession(id: string, updates: Partial<InsertGameSession>): Promise<GameSession | undefined>;
  createRound(round: InsertGameRound): Promise<GameRound>;
  getRoundsBySession(sessionId: string): Promise<GameRound[]>;
  createResult(result: InsertGameResult): Promise<GameResult>;
  getResultBySession(sessionId: string): Promise<GameResult | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createSession(session: InsertGameSession): Promise<GameSession> {
    const [created] = await db.insert(gameSessions).values(session).returning();
    return created;
  }

  async getSession(id: string): Promise<GameSession | undefined> {
    const [session] = await db.select().from(gameSessions).where(eq(gameSessions.id, id));
    return session || undefined;
  }

  async updateSession(id: string, updates: Partial<InsertGameSession>): Promise<GameSession | undefined> {
    const [updated] = await db.update(gameSessions).set(updates).where(eq(gameSessions.id, id)).returning();
    return updated || undefined;
  }

  async createRound(round: InsertGameRound): Promise<GameRound> {
    const [created] = await db.insert(gameRounds).values(round).returning();
    return created;
  }

  async getRoundsBySession(sessionId: string): Promise<GameRound[]> {
    return db.select().from(gameRounds).where(eq(gameRounds.sessionId, sessionId));
  }

  async createResult(result: InsertGameResult): Promise<GameResult> {
    const [created] = await db.insert(gameResults).values(result).returning();
    return created;
  }

  async getResultBySession(sessionId: string): Promise<GameResult | undefined> {
    const [result] = await db.select().from(gameResults).where(eq(gameResults.sessionId, sessionId));
    return result || undefined;
  }
}

export const storage = new DatabaseStorage();

import { pgTable, uuid, text, integer, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const gameSessions = pgTable("game_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  player1Name: text("player1_name").notNull().default("Player 1"),
  player2Name: text("player2_name").notNull().default("Player 2"),
  gameMode: text("game_mode").notNull().default("bo1"),
  status: text("status").notNull().default("in_progress"),
  winner: text("winner"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const gameSessionsRelations = relations(gameSessions, ({ many }) => ({
  rounds: many(gameRounds),
  results: many(gameResults),
}));

export const gameRounds = pgTable("game_rounds", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().references(() => gameSessions.id, { onDelete: "cascade" }),
  roundNumber: integer("round_number").notNull().default(1),
  player1Puzzle: jsonb("player1_puzzle").notNull().default({}),
  player2Puzzle: jsonb("player2_puzzle").notNull().default({}),
  player1Answer: jsonb("player1_answer"),
  player2Answer: jsonb("player2_answer"),
  player1TimeMs: integer("player1_time_ms"),
  player2TimeMs: integer("player2_time_ms"),
  player1Correct: boolean("player1_correct").notNull().default(false),
  player2Correct: boolean("player2_correct").notNull().default(false),
  roundWinner: text("round_winner"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("idx_game_rounds_session_id").on(table.sessionId),
]);

export const gameRoundsRelations = relations(gameRounds, ({ one }) => ({
  session: one(gameSessions, {
    fields: [gameRounds.sessionId],
    references: [gameSessions.id],
  }),
}));

export const gameResults = pgTable("game_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().references(() => gameSessions.id, { onDelete: "cascade" }),
  player1Score: integer("player1_score").notNull().default(0),
  player2Score: integer("player2_score").notNull().default(0),
  draws: integer("draws").notNull().default(0),
  overallWinner: text("overall_winner"),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("idx_game_results_session_id").on(table.sessionId),
]);

export const gameResultsRelations = relations(gameResults, ({ one }) => ({
  session: one(gameSessions, {
    fields: [gameResults.sessionId],
    references: [gameSessions.id],
  }),
}));

export const insertGameSessionSchema = createInsertSchema(gameSessions).omit({
  id: true,
  createdAt: true,
});

export const insertGameRoundSchema = createInsertSchema(gameRounds).omit({
  id: true,
  createdAt: true,
});

export const insertGameResultSchema = createInsertSchema(gameResults).omit({
  id: true,
  completedAt: true,
});

export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type InsertGameRound = z.infer<typeof insertGameRoundSchema>;
export type InsertGameResult = z.infer<typeof insertGameResultSchema>;
export type GameSession = typeof gameSessions.$inferSelect;
export type GameRound = typeof gameRounds.$inferSelect;
export type GameResult = typeof gameResults.$inferSelect;

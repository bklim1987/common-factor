import type { Express } from "express";
import { storage } from "./storage";
import { insertGameSessionSchema, insertGameRoundSchema, insertGameResultSchema } from "@shared/schema";

const updateGameSessionSchema = insertGameSessionSchema.partial();

export function registerRoutes(app: Express): void {
  app.post("/api/sessions", async (req, res) => {
    const parsed = insertGameSessionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }
    try {
      const session = await storage.createSession(parsed.data);
      res.json(session);
    } catch (error) {
      console.error("Failed to create session:", error);
      res.status(500).json({ error: "Failed to create session" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Failed to get session:", error);
      res.status(500).json({ error: "Failed to get session" });
    }
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    const parsed = updateGameSessionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }
    try {
      const session = await storage.updateSession(req.params.id, parsed.data);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Failed to update session:", error);
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  app.post("/api/rounds", async (req, res) => {
    const parsed = insertGameRoundSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }
    try {
      const round = await storage.createRound(parsed.data);
      res.json(round);
    } catch (error) {
      console.error("Failed to create round:", error);
      res.status(500).json({ error: "Failed to create round" });
    }
  });

  app.get("/api/rounds/:sessionId", async (req, res) => {
    try {
      const rounds = await storage.getRoundsBySession(req.params.sessionId);
      res.json(rounds);
    } catch (error) {
      console.error("Failed to get rounds:", error);
      res.status(500).json({ error: "Failed to get rounds" });
    }
  });

  app.post("/api/results", async (req, res) => {
    const parsed = insertGameResultSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.message });
    }
    try {
      const result = await storage.createResult(parsed.data);
      res.json(result);
    } catch (error) {
      console.error("Failed to create result:", error);
      res.status(500).json({ error: "Failed to create result" });
    }
  });

  app.get("/api/results/:sessionId", async (req, res) => {
    try {
      const result = await storage.getResultBySession(req.params.sessionId);
      if (!result) {
        return res.status(404).json({ error: "Result not found" });
      }
      res.json(result);
    } catch (error) {
      console.error("Failed to get result:", error);
      res.status(500).json({ error: "Failed to get result" });
    }
  });
}

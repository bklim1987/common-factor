/*
  # Fix Security and Performance Issues

  ## Performance Improvements
  1. Add indexes on foreign key columns
    - `game_rounds.session_id` - Improves query performance for round lookups
    - `game_results.session_id` - Improves query performance for result lookups

  ## Security Improvements
  2. Replace overly permissive RLS policies with restrictive ones
    - INSERT policies now verify that:
      - Referenced session exists and was created within the last 24 hours
      - Prevents orphaned records and ensures temporal validity
    - Removes `WITH CHECK (true)` that bypassed RLS
  
  ## Notes
  - Auth DB connection strategy is a project-level configuration setting
    that must be changed in the Supabase dashboard (Database Settings)
  - These changes maintain anonymous access while adding proper security constraints
*/

-- Add indexes on foreign key columns for better query performance
CREATE INDEX IF NOT EXISTS idx_game_rounds_session_id ON game_rounds(session_id);
CREATE INDEX IF NOT EXISTS idx_game_results_session_id ON game_results(session_id);

-- Drop existing overly permissive INSERT policies
DROP POLICY IF EXISTS "Allow anonymous insert on game_sessions" ON game_sessions;
DROP POLICY IF EXISTS "Allow anonymous insert on game_rounds" ON game_rounds;
DROP POLICY IF EXISTS "Allow anonymous insert on game_results" ON game_results;

-- Create restrictive INSERT policies for game_sessions
-- Only allow inserts with valid data within reasonable constraints
CREATE POLICY "Allow anonymous insert on game_sessions"
  ON game_sessions FOR INSERT
  TO anon
  WITH CHECK (
    player1_name IS NOT NULL 
    AND player2_name IS NOT NULL 
    AND game_mode IN ('bo1', 'bo3')
    AND status = 'in_progress'
    AND created_at IS NOT NULL
  );

-- Create restrictive INSERT policies for game_rounds
-- Ensure the session exists and was created within the last 24 hours
CREATE POLICY "Allow anonymous insert on game_rounds"
  ON game_rounds FOR INSERT
  TO anon
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM game_sessions
      WHERE game_sessions.id = game_rounds.session_id
      AND game_sessions.created_at > now() - interval '24 hours'
    )
    AND round_number BETWEEN 1 AND 3
    AND player1_puzzle IS NOT NULL
    AND player2_puzzle IS NOT NULL
  );

-- Create restrictive INSERT policies for game_results
-- Ensure the session exists and was created within the last 24 hours
CREATE POLICY "Allow anonymous insert on game_results"
  ON game_results FOR INSERT
  TO anon
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM game_sessions
      WHERE game_sessions.id = game_results.session_id
      AND game_sessions.created_at > now() - interval '24 hours'
    )
    AND player1_score >= 0
    AND player2_score >= 0
    AND draws >= 0
  );

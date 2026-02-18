/*
  # Create Game Tables for Triangle Puzzle Duel

  1. New Tables
    - `game_sessions`
      - `id` (uuid, primary key)
      - `player1_name` (text) - Name of player 1
      - `player2_name` (text) - Name of player 2
      - `game_mode` (text) - 'bo1' or 'bo3'
      - `status` (text) - 'in_progress', 'completed'
      - `winner` (text, nullable) - 'player1', 'player2', 'draw', or null
      - `created_at` (timestamptz)

    - `game_rounds`
      - `id` (uuid, primary key)
      - `session_id` (uuid, FK to game_sessions)
      - `round_number` (integer) - 1, 2, or 3
      - `player1_puzzle` (jsonb) - Target products for player 1
      - `player2_puzzle` (jsonb) - Target products for player 2
      - `player1_answer` (jsonb, nullable) - Player 1's number placements
      - `player2_answer` (jsonb, nullable) - Player 2's number placements
      - `player1_time_ms` (integer, nullable) - Time taken by player 1
      - `player2_time_ms` (integer, nullable) - Time taken by player 2
      - `player1_correct` (boolean, default false)
      - `player2_correct` (boolean, default false)
      - `round_winner` (text, nullable) - 'player1', 'player2', 'draw'
      - `created_at` (timestamptz)

    - `game_results`
      - `id` (uuid, primary key)
      - `session_id` (uuid, FK to game_sessions)
      - `player1_score` (integer, default 0)
      - `player2_score` (integer, default 0)
      - `draws` (integer, default 0)
      - `overall_winner` (text, nullable)
      - `completed_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for anonymous access (game is played locally, no auth required)
*/

CREATE TABLE IF NOT EXISTS game_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player1_name text NOT NULL DEFAULT 'Player 1',
  player2_name text NOT NULL DEFAULT 'Player 2',
  game_mode text NOT NULL DEFAULT 'bo1',
  status text NOT NULL DEFAULT 'in_progress',
  winner text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous insert on game_sessions"
  ON game_sessions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on game_sessions"
  ON game_sessions FOR SELECT
  TO anon
  USING (created_at > now() - interval '24 hours');

CREATE POLICY "Allow anonymous update on game_sessions"
  ON game_sessions FOR UPDATE
  TO anon
  USING (created_at > now() - interval '24 hours')
  WITH CHECK (created_at > now() - interval '24 hours');


CREATE TABLE IF NOT EXISTS game_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  round_number integer NOT NULL DEFAULT 1,
  player1_puzzle jsonb NOT NULL DEFAULT '{}',
  player2_puzzle jsonb NOT NULL DEFAULT '{}',
  player1_answer jsonb,
  player2_answer jsonb,
  player1_time_ms integer,
  player2_time_ms integer,
  player1_correct boolean NOT NULL DEFAULT false,
  player2_correct boolean NOT NULL DEFAULT false,
  round_winner text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_rounds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous insert on game_rounds"
  ON game_rounds FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on game_rounds"
  ON game_rounds FOR SELECT
  TO anon
  USING (created_at > now() - interval '24 hours');

CREATE POLICY "Allow anonymous update on game_rounds"
  ON game_rounds FOR UPDATE
  TO anon
  USING (created_at > now() - interval '24 hours')
  WITH CHECK (created_at > now() - interval '24 hours');


CREATE TABLE IF NOT EXISTS game_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  player1_score integer NOT NULL DEFAULT 0,
  player2_score integer NOT NULL DEFAULT 0,
  draws integer NOT NULL DEFAULT 0,
  overall_winner text,
  completed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE game_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous insert on game_results"
  ON game_results FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on game_results"
  ON game_results FOR SELECT
  TO anon
  USING (completed_at > now() - interval '24 hours');

export type PuzzleNumber = 1 | 2 | 3 | 5 | 7 | 11 | 13;

export type MultiplierCard = 2 | 3;
export const MULTIPLIER_CARDS: MultiplierCard[] = [2, 3];
export type MultiplierPlacements = Partial<Record<Position, MultiplierCard[]>>;

export interface FloatingMarker {
  id: string;
  card: MultiplierCard;
  x: number;
  y: number;
}

export type Position =
  | 'top'
  | 'middleLeft'
  | 'middleRight'
  | 'bottomLeft'
  | 'bottomCenter'
  | 'bottomRight';

export const ALL_POSITIONS: Position[] = [
  'top',
  'middleLeft',
  'middleRight',
  'bottomLeft',
  'bottomCenter',
  'bottomRight',
];

export interface TriangleProducts {
  top: number;
  bottomLeft: number;
  bottomRight: number;
}

export interface AdvancedConfig {
  multiplierPlacements: MultiplierPlacements;
  basePlacements: Record<Position, PuzzleNumber>;
}

export interface Puzzle {
  products: TriangleProducts;
  solutions: Record<Position, PuzzleNumber>[];
  advancedConfig?: AdvancedConfig;
}

export type Placements = Partial<Record<Position, PuzzleNumber>>;

export type GameMode = 'bo1' | 'bo3' | 'solo';

export type Difficulty = 'basic' | 'advanced';

export type RoundWinner = 'player1' | 'player2' | 'draw';

export type SoloPhase =
  | 'landing'
  | 'countdown'
  | 'playing'
  | 'wrong'
  | 'correct'
  | 'nextCountdown'
  | 'summary';

export interface SoloRoundResult {
  roundNumber: number;
  timeMs: number;
  attempts: number;
}

export interface SoloGameState {
  phase: SoloPhase;
  currentRound: number;
  playerName: string;
  difficulty: Difficulty;
  puzzle: Puzzle | null;
  placements: Placements;
  multiplierPlacements: MultiplierPlacements;
  roundStartTime: number | null;
  currentAttempts: number;
  roundResults: SoloRoundResult[];
  countdownSeconds: number | null;
}

export interface SoloScoreRecord {
  id: string;
  date: string;
  playerName: string;
  totalQuestions: number;
  roundResults: SoloRoundResult[];
  averageTimeMs: number;
  totalTimeMs: number;
}

export interface PlayerState {
  name: string;
  placements: Placements;
  multiplierPlacements: MultiplierPlacements;
  submitted: boolean;
  submittedAt: number | null;
  timeMs: number | null;
  correct: boolean | null;
}

export interface RoundResult {
  roundNumber: number;
  player1Correct: boolean;
  player2Correct: boolean;
  player1TimeMs: number | null;
  player2TimeMs: number | null;
  winner: RoundWinner;
}

export type GamePhase =
  | 'landing'
  | 'countdown'
  | 'playing'
  | 'oneSubmitted'
  | 'roundResult'
  | 'matchResult';

export interface GameState {
  phase: GamePhase;
  mode: GameMode;
  difficulty: Difficulty;
  currentRound: number;
  totalRounds: number;
  player1: PlayerState;
  player2: PlayerState;
  player1Puzzle: Puzzle | null;
  player2Puzzle: Puzzle | null;
  roundResults: RoundResult[];
  roundStartTime: number | null;
  countdownSeconds: number | null;
  opponentDeadline: number | null;
  sessionId: string | null;
}

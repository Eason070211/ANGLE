export type Direction = 'higher' | 'lower' | 'correct';

export type TemperatureKey =
  | 'perfect'
  | 'boiling'
  | 'hot'
  | 'getting-hot'
  | 'warm'
  | 'cold'
  | 'freezing';

export type GameStatus = 'playing' | 'won' | 'lost';

export type GameMode = 'daily' | 'practice';

export type Theme = 'light' | 'dark';

export interface GuessRecord {
  value: number;
  direction: Direction;
  difference: number;
  temperature: TemperatureKey;
}

export interface GameState {
  target: number;
  guesses: GuessRecord[];
  status: GameStatus;
}

export interface DailyGameState extends GameState {
  dateKey: string;
}

export type PracticeGameState = GameState;

export interface DailyResult {
  dateKey: string;
  won: boolean;
  attempts: number;
  target: number;
}

export type DailyResults = Record<string, DailyResult>;

export interface Statistics {
  played: number;
  wins: number;
  winPercentage: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: Record<1 | 2 | 3 | 4, number>;
}

export interface SubmitOutcome {
  ok: boolean;
  error?: string;
  status: GameStatus;
}

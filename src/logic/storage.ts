import { isDateKey } from './dailyPuzzle';
import { applyGuess, createDailyGame, createPracticeGame } from './gameState';
import { isTemperatureKey } from './temperatureFeedback';
import { MAX_ANGLE, MIN_ANGLE, MAX_ATTEMPTS } from './guessEvaluator';
import type {
  DailyGameState,
  DailyResult,
  DailyResults,
  Direction,
  GameStatus,
  GuessRecord,
  PracticeGameState,
  Theme,
} from '../types';

export const STORAGE_KEYS = {
  daily: 'the-angle:daily:v1',
  practice: 'the-angle:practice:v1',
  results: 'the-angle:results:v1',
  theme: 'the-angle:theme:v1',
} as const;

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, quota). The game still works
    // for the current session; persistence simply degrades gracefully.
  }
}

function isIntegerInRange(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_ANGLE &&
    value <= MAX_ANGLE
  );
}

const DIRECTIONS: Direction[] = ['higher', 'lower', 'correct'];

function sanitizeGuessRecord(record: unknown, target: number): GuessRecord | null {
  if (!record || typeof record !== 'object') return null;
  const candidate = record as Partial<GuessRecord>;
  if (!isIntegerInRange(candidate.value)) return null;
  if (!candidate.direction || !DIRECTIONS.includes(candidate.direction)) return null;
  if (
    typeof candidate.difference !== 'number' ||
    !Number.isInteger(candidate.difference) ||
    candidate.difference < 0
  ) {
    return null;
  }
  if (!isTemperatureKey(candidate.temperature)) return null;

  const expected = applyGuess(
    { target, guesses: [], status: 'playing' },
    candidate.value,
  ).state.guesses[0];

  return expected ?? null;
}

function sanitizeGuesses(raw: unknown, target: number): GuessRecord[] {
  if (!Array.isArray(raw)) return [];
  const records: GuessRecord[] = [];
  const seen = new Set<number>();

  for (const value of raw) {
    const record = sanitizeGuessRecord(value, target);
    if (!record || seen.has(record.value)) continue;
    seen.add(record.value);
    records.push(record);
    if (records.length >= MAX_ATTEMPTS) break;
  }

  return records;
}

function deriveStatus(guesses: GuessRecord[]): GameStatus {
  if (guesses.some((guess) => guess.direction === 'correct')) return 'won';
  if (guesses.length >= MAX_ATTEMPTS) return 'lost';
  return 'playing';
}

function sanitizeGame(
  raw: unknown,
  dateKey?: string,
): { target: number; guesses: GuessRecord[]; status: GameStatus; dateKey?: string } | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;

  if (dateKey !== undefined) {
    if (!isDateKey(candidate.dateKey) || candidate.dateKey !== dateKey) return null;
  }

  if (!isIntegerInRange(candidate.target)) return null;

  const guesses = sanitizeGuesses(candidate.guesses, candidate.target);
  const status = deriveStatus(guesses);

  return {
    ...(dateKey !== undefined ? { dateKey } : {}),
    target: candidate.target,
    guesses,
    status,
  };
}

export function loadOrCreateDailyGame(dateKey: string): DailyGameState {
  const loaded = sanitizeGame(readJson<unknown>(STORAGE_KEYS.daily), dateKey);
  if (loaded) {
    return {
      dateKey,
      target: loaded.target,
      guesses: loaded.guesses,
      status: loaded.status,
    };
  }
  return createDailyGame(dateKey);
}

export function saveDailyGame(game: DailyGameState): void {
  writeJson(STORAGE_KEYS.daily, game);
}

export function loadOrCreatePracticeGame(): PracticeGameState {
  const loaded = sanitizeGame(readJson<unknown>(STORAGE_KEYS.practice));
  if (loaded) {
    return {
      target: loaded.target,
      guesses: loaded.guesses,
      status: loaded.status,
    };
  }
  return createPracticeGame();
}

export function savePracticeGame(game: PracticeGameState): void {
  writeJson(STORAGE_KEYS.practice, game);
}

function sanitizeResult(raw: unknown, key: string): DailyResult | null {
  if (!raw || typeof raw !== 'object' || !isDateKey(key)) return null;
  const candidate = raw as Partial<DailyResult>;
  if (candidate.dateKey !== key) return null;
  if (typeof candidate.won !== 'boolean') return null;
  if (!isIntegerInRange(candidate.target)) return null;
  if (
    typeof candidate.attempts !== 'number' ||
    !Number.isInteger(candidate.attempts) ||
    candidate.attempts < 1 ||
    candidate.attempts > MAX_ATTEMPTS
  ) {
    return null;
  }
  if (!candidate.won && candidate.attempts !== MAX_ATTEMPTS) return null;
  return {
    dateKey: key,
    won: candidate.won,
    attempts: candidate.attempts,
    target: candidate.target,
  };
}

export function loadDailyResults(): DailyResults {
  const raw = readJson<unknown>(STORAGE_KEYS.results);
  if (!raw || typeof raw !== 'object') return {};

  const results: DailyResults = {};
  for (const [key, value] of Object.entries(raw)) {
    const result = sanitizeResult(value, key);
    if (result) results[key] = result;
  }
  return results;
}

export function saveDailyResults(results: DailyResults): void {
  writeJson(STORAGE_KEYS.results, results);
}

export function loadTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEYS.theme);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Ignore unavailable storage.
  }
}

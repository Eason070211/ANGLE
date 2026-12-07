import { MAX_ANGLE, MIN_ANGLE } from './guessEvaluator';

const MS_PER_DAY = 86_400_000;

/** The daily puzzle uses UTC so every player gets the same angle on the same date. */
export const DAILY_RESET_LABEL = '00:00 UTC';

/** First puzzle in this recreation (used only for the puzzle number). */
const PUZZLE_EPOCH = Date.UTC(2022, 5, 27);

const DAY_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Returns the YYYY-MM-DD key for an instant, using UTC. */
export function getUtcDateKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function dateKeyToUtcDate(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const date = dateKeyToUtcDate(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return getUtcDateKey(date);
}

export function daysBetweenDateKeys(a: string, b: string): number {
  return Math.round((dateKeyToUtcDate(b).getTime() - dateKeyToUtcDate(a).getTime()) / MS_PER_DAY);
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  // Avalanche the mixed bits so adjacent dates do not produce adjacent angles.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/**
 * Deterministically derive an integer angle for a date key.
 * Same date key + same version = same puzzle for every player, in every timezone.
 */
export function getDailyTarget(dateKey: string): number {
  return (hashString(`the-angle:v1:${dateKey}`) % (MAX_ANGLE - MIN_ANGLE + 1)) + MIN_ANGLE;
}

export function getPuzzleNumber(dateKey: string): number {
  const days = Math.floor((dateKeyToUtcDate(dateKey).getTime() - PUZZLE_EPOCH) / MS_PER_DAY);
  return Math.max(1, days + 1);
}

export function formatDateKey(dateKey: string): string {
  return DAY_FORMATTER.format(dateKeyToUtcDate(dateKey));
}

export function formatLongDateKey(dateKey: string): string {
  return LONG_DATE_FORMATTER.format(dateKeyToUtcDate(dateKey));
}

/** Milliseconds until 00:00 UTC after the supplied instant. */
export function msUntilNextUtcMidnight(now: Date = new Date()): number {
  const next = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0,
  );
  return Math.max(0, next - now.getTime());
}

export function formatTimeUntilReset(now: Date = new Date()): string {
  const totalMinutes = Math.max(0, Math.floor(msUntilNextUtcMidnight(now) / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

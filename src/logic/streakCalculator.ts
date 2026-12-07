import { addDaysToDateKey } from './dailyPuzzle';
import type { DailyResults } from '../types';

export interface StreakResult {
  currentStreak: number;
  maxStreak: number;
}

/**
 * A streak is a run of consecutive, calendar-adjacent daily wins. A loss or a
 * skipped day breaks it. Until today's puzzle has been played, yesterday's
 * streak is still considered alive; once today is lost it resets to zero.
 */
export function calculateStreaks(results: DailyResults, todayKey: string): StreakResult {
  const wins = Object.values(results)
    .filter((result) => result.won)
    .map((result) => result.dateKey)
    .sort();

  let maxStreak = 0;
  let running = 0;
  let previous: string | null = null;

  for (const dateKey of wins) {
    if (previous && addDaysToDateKey(previous, 1) === dateKey) {
      running += 1;
    } else {
      running = 1;
    }
    maxStreak = Math.max(maxStreak, running);
    previous = dateKey;
  }

  let cursor = todayKey;
  if (!results[todayKey]) {
    cursor = addDaysToDateKey(todayKey, -1);
  }

  let currentStreak = 0;
  while (results[cursor]?.won) {
    currentStreak += 1;
    cursor = addDaysToDateKey(cursor, -1);
  }

  return { currentStreak, maxStreak };
}

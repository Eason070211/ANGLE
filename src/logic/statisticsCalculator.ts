import { calculateStreaks } from './streakCalculator';
import type { DailyResults, Statistics } from '../types';

const EMPTY_DISTRIBUTION: Record<1 | 2 | 3 | 4, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
};

export function calculateStatistics(results: DailyResults, todayKey: string): Statistics {
  const entries = Object.values(results);
  const guessDistribution = { ...EMPTY_DISTRIBUTION };
  let wins = 0;

  for (const result of entries) {
    if (!result.won) continue;
    wins += 1;
    const bucket = Math.min(4, Math.max(1, result.attempts)) as 1 | 2 | 3 | 4;
    guessDistribution[bucket] += 1;
  }

  const { currentStreak, maxStreak } = calculateStreaks(results, todayKey);
  const played = entries.length;

  return {
    played,
    wins,
    winPercentage: played > 0 ? Math.round((wins / played) * 100) : 0,
    currentStreak,
    maxStreak,
    guessDistribution,
  };
}

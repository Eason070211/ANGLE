import { describe, expect, it } from 'vitest';
import { calculateStatistics } from '../statisticsCalculator';
import { calculateStreaks } from '../streakCalculator';
import type { DailyResults } from '../../types';

function results(entries: [string, boolean, number][]): DailyResults {
  return Object.fromEntries(
    entries.map(([dateKey, won, attempts]) => [
      dateKey,
      { dateKey, won, attempts, target: 90 },
    ]),
  );
}

const TODAY = '2026-12-04';

describe('statistics', () => {
  it('starts at zero', () => {
    expect(calculateStatistics({}, TODAY)).toEqual({
      played: 0,
      wins: 0,
      winPercentage: 0,
      currentStreak: 0,
      maxStreak: 0,
      guessDistribution: { 1: 0, 2: 0, 3: 0, 4: 0 },
    });
  });

  it('counts played games, wins and percentages', () => {
    const stats = calculateStatistics(
      results([
        ['2026-12-01', true, 1],
        ['2026-12-02', true, 2],
        ['2026-12-03', true, 4],
        [TODAY, false, 4],
      ]),
      TODAY,
    );

    expect(stats.played).toBe(4);
    expect(stats.wins).toBe(3);
    expect(stats.winPercentage).toBe(75);
    expect(stats.currentStreak).toBe(0);
    expect(stats.maxStreak).toBe(3);
    expect(stats.guessDistribution).toEqual({ 1: 1, 2: 1, 3: 0, 4: 1 });
  });

  it('rounds the win percentage', () => {
    const stats = calculateStatistics(
      results([
        ['2026-12-01', true, 1],
        ['2026-12-02', true, 2],
        [TODAY, false, 4],
      ]),
      TODAY,
    );
    expect(stats.winPercentage).toBe(67);
  });

  it('ignores practice-style games by construction (results hold daily games only)', () => {
    const stats = calculateStatistics(results([[TODAY, true, 2]]), TODAY);
    expect(stats.played).toBe(1);
    expect(stats.currentStreak).toBe(1);
  });
});

describe('streaks', () => {
  it('counts consecutive wins ending today', () => {
    const streaks = calculateStreaks(
      results([
        ['2026-12-01', true, 1],
        ['2026-12-02', true, 2],
        ['2026-12-03', true, 3],
        [TODAY, true, 4],
      ]),
      TODAY,
    );
    expect(streaks).toEqual({ currentStreak: 4, maxStreak: 4 });
  });

  it('keeps yesterday’s streak alive until today is played', () => {
    const streaks = calculateStreaks(
      results([
        ['2026-12-02', true, 1],
        ['2026-12-03', true, 2],
      ]),
      TODAY,
    );
    expect(streaks.currentStreak).toBe(2);
  });

  it('breaks a streak on a loss', () => {
    const streaks = calculateStreaks(
      results([
        ['2026-12-02', true, 1],
        ['2026-12-03', true, 2],
        [TODAY, false, 4],
      ]),
      TODAY,
    );
    expect(streaks.currentStreak).toBe(0);
    expect(streaks.maxStreak).toBe(2);
  });

  it('breaks a streak on a missed day', () => {
    const streaks = calculateStreaks(
      results([
        ['2026-11-28', true, 1],
        ['2026-11-29', true, 1],
        ['2026-12-01', true, 1],
        ['2026-12-02', true, 1],
        ['2026-12-03', true, 1],
      ]),
      TODAY,
    );
    expect(streaks.currentStreak).toBe(3);
    expect(streaks.maxStreak).toBe(3);
  });

  it('tracks the best run across the whole history', () => {
    const streaks = calculateStreaks(
      results([
        ['2026-11-20', true, 1],
        ['2026-11-21', true, 2],
        ['2026-11-22', true, 3],
        ['2026-11-23', false, 4],
        ['2026-11-24', true, 1],
        ['2026-11-25', true, 1],
        ['2026-11-26', true, 1],
        ['2026-11-27', true, 1],
        ['2026-11-28', true, 1],
      ]),
      TODAY,
    );
    expect(streaks.currentStreak).toBe(0);
    expect(streaks.maxStreak).toBe(5);
  });

  it('is zero when yesterday is missing and today is unplayed', () => {
    const streaks = calculateStreaks(
      results([['2026-12-01', true, 1]]),
      TODAY,
    );
    expect(streaks.currentStreak).toBe(0);
    expect(streaks.maxStreak).toBe(1);
  });
});

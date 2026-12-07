import { describe, expect, it } from 'vitest';
import {
  addDaysToDateKey,
  dateKeyToUtcDate,
  daysBetweenDateKeys,
  formatDateKey,
  formatTimeUntilReset,
  getDailyTarget,
  getPuzzleNumber,
  getUtcDateKey,
  isDateKey,
  msUntilNextUtcMidnight,
} from '../dailyPuzzle';
import { MAX_ANGLE, MIN_ANGLE } from '../guessEvaluator';

describe('UTC daily key', () => {
  it('uses UTC rather than local time', () => {
    expect(getUtcDateKey(new Date('2026-12-04T23:59:59Z'))).toBe('2026-12-04');
    expect(getUtcDateKey(new Date('2026-12-05T00:00:00Z'))).toBe('2026-12-05');
    expect(getUtcDateKey(new Date('2026-12-04T00:30:00+05:00'))).toBe('2026-12-03');
    expect(getUtcDateKey(new Date('2026-12-04T23:30:00-05:00'))).toBe('2026-12-05');
  });

  it('validates date keys strictly', () => {
    expect(isDateKey('2026-12-04')).toBe(true);
    expect(isDateKey('2026-13-04')).toBe(false);
    expect(isDateKey('04/12/2026')).toBe(false);
  });

  it('adds days and measures spans in UTC', () => {
    expect(addDaysToDateKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToDateKey('2026-03-01', -1)).toBe('2026-02-28');
    expect(daysBetweenDateKeys('2026-12-01', '2026-12-05')).toBe(4);
    expect(dateKeyToUtcDate('2026-12-04').toISOString()).toBe('2026-12-04T00:00:00.000Z');
  });

  it('computes the time until the next UTC midnight', () => {
    const now = new Date('2026-12-04T22:00:00Z');
    expect(msUntilNextUtcMidnight(now)).toBe(2 * 60 * 60 * 1000);
    expect(formatTimeUntilReset(now)).toBe('2h 00m');
    expect(formatTimeUntilReset(new Date('2026-12-04T23:59:30Z'))).toBe('0m');
  });
});

describe('deterministic daily puzzle', () => {
  it('returns the same angle for the same date key', () => {
    const a = getDailyTarget('2026-12-04');
    const b = getDailyTarget('2026-12-04');
    expect(a).toBe(b);
    expect(Number.isInteger(a)).toBe(true);
  });

  it('stays in the valid range for every day of several years', () => {
    let key = '2024-01-01';
    const targets = new Set<number>();
    for (let i = 0; i < 1200; i += 1) {
      const target = getDailyTarget(key);
      expect(target).toBeGreaterThanOrEqual(MIN_ANGLE);
      expect(target).toBeLessThanOrEqual(MAX_ANGLE);
      targets.add(target);
      key = addDaysToDateKey(key, 1);
    }
    // A useful daily generator should cover plenty of the range.
    expect(targets.size).toBeGreaterThan(250);
  });

  it('changes the puzzle from one day to the next', () => {
    const today = getDailyTarget('2026-12-04');
    const tomorrow = getDailyTarget('2026-12-05');
    expect(today).not.toBe(tomorrow);
  });

  it('numbers puzzles consecutively', () => {
    const a = getPuzzleNumber('2026-12-04');
    expect(getPuzzleNumber('2026-12-05')).toBe(a + 1);
    expect(a).toBeGreaterThan(0);
  });

  it('formats dates in UTC', () => {
    expect(formatDateKey('2026-12-04')).toContain('2026');
    expect(formatDateKey('2026-12-04')).toContain('Dec');
  });
});

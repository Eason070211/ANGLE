import { MAX_ANGLE, MIN_ANGLE } from './guessEvaluator';

export const PRACTICE_ANGLE_COUNT = MAX_ANGLE - MIN_ANGLE + 1;

/**
 * Generate an integer angle in the inclusive 5°–354° range.
 * `random` is injectable so the generator is deterministic in tests.
 */
export function generateRandomAngle(random: () => number = Math.random): number {
  const value = Math.floor(random() * PRACTICE_ANGLE_COUNT) + MIN_ANGLE;
  return Math.min(MAX_ANGLE, Math.max(MIN_ANGLE, value));
}

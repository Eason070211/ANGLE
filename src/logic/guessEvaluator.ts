import { getTemperature } from './temperatureFeedback';
import type { Direction, GuessRecord } from '../types';

export const MIN_ANGLE = 5;
export const MAX_ANGLE = 354;
export const MAX_ATTEMPTS = 4;

export interface ParsedGuess {
  ok: boolean;
  value?: number;
  error?: string;
}

/**
 * Accept whole numbers only. No decimals, signs or exponent notation.
 */
export function parseGuess(raw: string): ParsedGuess {
  const trimmed = raw.trim();

  if (!trimmed) {
    return { ok: false, error: `Enter a whole number from ${MIN_ANGLE} to ${MAX_ANGLE}.` };
  }

  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, error: 'Use whole numbers only.' };
  }

  const value = Number(trimmed);

  if (!Number.isSafeInteger(value) || value < MIN_ANGLE || value > MAX_ANGLE) {
    return {
      ok: false,
      error: `Choose an angle between ${MIN_ANGLE}° and ${MAX_ANGLE}°.`,
    };
  }

  return { ok: true, value };
}

export function getDirection(guess: number, target: number): Direction {
  if (guess === target) return 'correct';
  return guess < target ? 'higher' : 'lower';
}

export function evaluateGuess(guess: number, target: number): GuessRecord {
  const difference = Math.abs(guess - target);
  return {
    value: guess,
    direction: getDirection(guess, target),
    difference,
    temperature: getTemperature(difference).key,
  };
}

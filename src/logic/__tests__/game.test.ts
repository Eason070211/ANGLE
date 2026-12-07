import { describe, expect, it } from 'vitest';
import { getTemperature } from '../temperatureFeedback';
import {
  evaluateGuess,
  getDirection,
  MAX_ANGLE,
  MAX_ATTEMPTS,
  MIN_ANGLE,
  parseGuess,
} from '../guessEvaluator';
import { applyGuess, createDailyGame, createPracticeGame } from '../gameState';
import type { GameState } from '../../types';

describe('temperature feedback thresholds', () => {
  const cases: [number, string][] = [
    [0, 'perfect'],
    [1, 'boiling'],
    [3, 'boiling'],
    [4, 'hot'],
    [10, 'hot'],
    [11, 'getting-hot'],
    [25, 'getting-hot'],
    [26, 'warm'],
    [50, 'warm'],
    [51, 'cold'],
    [90, 'cold'],
    [91, 'freezing'],
    [180, 'freezing'],
    [354, 'freezing'],
  ];

  it.each(cases)('difference %i is %s', (difference, key) => {
    expect(getTemperature(difference).key).toBe(key);
  });

  it('uses exact labels', () => {
    expect(getTemperature(0).label).toBe('Perfect!');
    expect(getTemperature(1).label).toBe('Boiling! 🔥');
    expect(getTemperature(5).label).toBe('Hot!');
    expect(getTemperature(20).label).toBe('Getting Hot');
    expect(getTemperature(30).label).toBe('Warm');
    expect(getTemperature(60).label).toBe('Cold! ❄️');
    expect(getTemperature(200).label).toBe('Freezing! 🧟');
  });

  it('is independent of the direction of the difference', () => {
    expect(getTemperature(12).key).toBe(getTemperature(-12).key);
  });
});

describe('guess parsing', () => {
  it('accepts whole numbers in range', () => {
    expect(parseGuess('5')).toEqual({ ok: true, value: MIN_ANGLE });
    expect(parseGuess('354')).toEqual({ ok: true, value: MAX_ANGLE });
    expect(parseGuess(' 90 ')).toEqual({ ok: true, value: 90 });
  });

  it('rejects empty, decimal, signed and out-of-range values', () => {
    for (const raw of ['', '  ', '4', '355', '12.5', '-10', '+20', '1e2', 'abc', '0']) {
      expect(parseGuess(raw).ok, raw).toBe(false);
    }
  });
});

describe('direction feedback', () => {
  it('asks for a higher guess when the guess is below the target', () => {
    expect(getDirection(50, 90)).toBe('higher');
    expect(evaluateGuess(50, 90).direction).toBe('higher');
  });

  it('asks for a lower guess when the guess is above the target', () => {
    expect(getDirection(120, 90)).toBe('lower');
  });

  it('recognises an exact guess', () => {
    expect(getDirection(90, 90)).toBe('correct');
    expect(evaluateGuess(90, 90).difference).toBe(0);
  });
});

function wrongGuesses(target: number, count = 4): number[] {
  const values: number[] = [];
  for (let value = MIN_ANGLE; values.length < count && value <= MAX_ANGLE; value += 1) {
    if (value !== target) values.push(value);
  }
  return values;
}

describe('game rules', () => {
  it('creates a practice angle in range', () => {
    for (const random of [0, 0.01, 0.5, 0.999]) {
      const game = createPracticeGame(() => random);
      expect(game.target).toBeGreaterThanOrEqual(MIN_ANGLE);
      expect(game.target).toBeLessThanOrEqual(MAX_ANGLE);
      expect(Number.isInteger(game.target)).toBe(true);
    }
  });

  it('wins immediately with the correct first guess', () => {
    const game = createDailyGame('2026-12-04');
    const result = applyGuess(game, game.target);
    expect(result.state.status).toBe('won');
    expect(result.state.guesses).toHaveLength(1);
    expect(result.state.guesses[0].temperature).toBe('perfect');
  });

  it('wins on the fourth attempt', () => {
    let game: GameState = createDailyGame('2026-12-04');
    const wrong = wrongGuesses(game.target);
    for (const guess of wrong.slice(0, 3)) {
      game = applyGuess(game, guess).state;
    }
    expect(game.status).toBe('playing');
    const result = applyGuess(game, game.target);
    expect(result.state.status).toBe('won');
    expect(result.state.guesses).toHaveLength(4);
  });

  it('loses after four incorrect attempts', () => {
    let game: GameState = createDailyGame('2026-12-04');
    for (const guess of wrongGuesses(game.target)) {
      game = applyGuess(game, guess).state;
    }
    expect(game.status).toBe('lost');
    expect(game.guesses).toHaveLength(MAX_ATTEMPTS);
  });

  it('rejects duplicate guesses and guesses after the round ends', () => {
    const game = createDailyGame('2026-12-04');
    const wrong = game.target === 5 ? 6 : 5;
    const first = applyGuess(game, wrong);
    const duplicate = applyGuess(first.state, wrong);
    expect(duplicate.error).toContain('already guessed');

    const won = applyGuess(first.state, game.target);
    const after = applyGuess(won.state, 10);
    expect(after.error).toContain('round is over');
    expect(after.state).toBe(won.state);
  });
});

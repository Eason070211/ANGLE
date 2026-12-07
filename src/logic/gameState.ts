import { evaluateGuess, MAX_ATTEMPTS } from './guessEvaluator';
import { getDailyTarget } from './dailyPuzzle';
import { generateRandomAngle } from './angleGenerator';
import type { DailyGameState, GameState, PracticeGameState } from '../types';

export function createDailyGame(dateKey: string): DailyGameState {
  return {
    dateKey,
    target: getDailyTarget(dateKey),
    guesses: [],
    status: 'playing',
  };
}

export function createPracticeGame(random?: () => number): PracticeGameState {
  return {
    target: generateRandomAngle(random),
    guesses: [],
    status: 'playing',
  };
}

export interface ApplyGuessResult {
  state: GameState;
  error?: string;
}

/**
 * The complete guessing rule set, independent of React. A valid guess is
 * appended, the round is won immediately on an exact match, and it is lost
 * once the fourth valid guess has been used.
 */
export function applyGuess(state: GameState, guess: number): ApplyGuessResult {
  if (state.status !== 'playing') {
    return { state, error: 'This round is over.' };
  }

  if (state.guesses.some((entry) => entry.value === guess)) {
    return { state, error: `You already guessed ${guess}°.` };
  }

  const record = evaluateGuess(guess, state.target);
  const guesses = [...state.guesses, record];

  let status: GameState['status'] = 'playing';
  if (record.direction === 'correct') {
    status = 'won';
  } else if (guesses.length >= MAX_ATTEMPTS) {
    status = 'lost';
  }

  return {
    state: {
      ...state,
      guesses,
      status,
    },
  };
}

export function isTerminal(state: GameState): boolean {
  return state.status !== 'playing';
}

export { MAX_ATTEMPTS };

import { describe, expect, it } from 'vitest';
import { buildShareText } from '../share';
import { applyGuess } from '../gameState';
import type { GameState } from '../../types';

function played(target: number, guesses: number[]): GameState {
  let state: GameState = { target, guesses: [], status: 'playing' };
  for (const guess of guesses) {
    state = applyGuess(state, guess).state;
  }
  return state;
}

describe('share text', () => {
  it('includes the puzzle number, score and every guess', () => {
    const game = played(120, [80, 100, 120]);
    const text = buildShareText({
      dateKey: '2026-12-04',
      puzzleNumber: 1622,
      guesses: game.guesses,
      status: game.status,
      url: 'https://example.test/',
    });

    expect(text).toContain('THE ANGLE #1622');
    expect(text).toContain('Dec 2026');
    expect(text).toContain('3/4');
    expect(text).toContain('⬆️ 80°');
    expect(text).toContain('⬆️ 100°');
    expect(text).toContain('🎯 120°');
    expect(text).toContain('https://example.test/');
  });

  it('marks a loss with X/4 and does not claim a correct row', () => {
    const game = played(120, [5, 6, 7, 8]);
    const text = buildShareText({
      dateKey: '2026-12-04',
      puzzleNumber: 1622,
      guesses: game.guesses,
      status: game.status,
    });

    expect(text).toContain('X/4');
    expect(text).not.toContain('🎯');
  });
});

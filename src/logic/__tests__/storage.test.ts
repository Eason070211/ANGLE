import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadDailyResults,
  loadOrCreateDailyGame,
  loadOrCreatePracticeGame,
  saveDailyGame,
  saveDailyResults,
  savePracticeGame,
  saveTheme,
  loadTheme,
  STORAGE_KEYS,
} from '../storage';
import { applyGuess } from '../gameState';
import { getDailyTarget } from '../dailyPuzzle';
import type { DailyGameState, PracticeGameState } from '../../types';

const DATE = '2026-12-04';

function buildDaily(target = 120): DailyGameState {
  let game: DailyGameState = {
    dateKey: DATE,
    target,
    guesses: [],
    status: 'playing',
  };
  game = applyGuess(game, 80).state as DailyGameState;
  game = applyGuess(game, target).state as DailyGameState;
  return game;
}

beforeEach(() => {
  localStorage.clear();
});

describe('daily persistence', () => {
  it('restores the exact unfinished game after refresh', () => {
    let game: DailyGameState = {
      dateKey: DATE,
      target: 200,
      guesses: [],
      status: 'playing',
    };
    game = applyGuess(game, 50).state as DailyGameState;
    saveDailyGame(game);

    const restored = loadOrCreateDailyGame(DATE);
    expect(restored.dateKey).toBe(DATE);
    expect(restored.target).toBe(200);
    expect(restored.status).toBe('playing');
    expect(restored.guesses).toHaveLength(1);
    expect(restored.guesses[0].value).toBe(50);
    expect(restored.guesses[0].direction).toBe('higher');
  });

  it('restores a completed game and its result state', () => {
    const game = buildDaily(120);
    saveDailyGame(game);
    const restored = loadOrCreateDailyGame(DATE);
    expect(restored.status).toBe('won');
    expect(restored.guesses.map((g) => g.value)).toEqual([80, 120]);
  });

  it('starts a fresh puzzle when the stored day is not today', () => {
    saveDailyGame({ ...buildDaily(120), dateKey: '2026-12-03' });
    const restored = loadOrCreateDailyGame(DATE);
    expect(restored.dateKey).toBe(DATE);
    expect(restored.guesses).toEqual([]);
    expect(restored.status).toBe('playing');
    expect(restored.target).toBe(getDailyTarget(DATE));
  });

  it('falls back to the deterministic puzzle when storage is corrupt', () => {
    localStorage.setItem(STORAGE_KEYS.daily, '{not json');
    const restored = loadOrCreateDailyGame(DATE);
    expect(restored.target).toBe(getDailyTarget(DATE));
    expect(restored.guesses).toEqual([]);
  });

  it('drops duplicate and malformed guess records', () => {
    const target = 120;
    const validGuess = applyGuess(
      { target, guesses: [], status: 'playing' },
      80,
    ).state.guesses[0];

    localStorage.setItem(
      STORAGE_KEYS.daily,
      JSON.stringify({
        dateKey: DATE,
        target,
        status: 'playing',
        guesses: [validGuess, validGuess, { value: 999 }, { nonsense: true }],
      }),
    );

    const restored = loadOrCreateDailyGame(DATE);
    expect(restored.guesses).toHaveLength(1);
    expect(restored.guesses[0].value).toBe(80);
  });
});

describe('practice persistence', () => {
  it('restores a practice round without touching daily results', () => {
    const practice: PracticeGameState = {
      target: 77,
      guesses: [
        {
          value: 50,
          direction: 'higher',
          difference: 27,
          temperature: 'warm',
        },
      ],
      status: 'playing',
    };
    savePracticeGame(practice);
    saveDailyResults({});

    const restored = loadOrCreatePracticeGame();
    expect(restored.target).toBe(77);
    expect(restored.guesses).toHaveLength(1);
    expect(loadDailyResults()).toEqual({});
  });

  it('creates a new practice round when the stored one is invalid', () => {
    localStorage.setItem(STORAGE_KEYS.practice, JSON.stringify({ target: 999 }));
    const restored = loadOrCreatePracticeGame();
    expect(restored.target).toBeGreaterThanOrEqual(5);
    expect(restored.target).toBeLessThanOrEqual(354);
    expect(restored.guesses).toEqual([]);
    expect(restored.status).toBe('playing');
  });
});

describe('results persistence', () => {
  it('stores results and ignores malformed records', () => {
    saveDailyResults({
      '2026-12-01': {
        dateKey: '2026-12-01',
        won: true,
        attempts: 2,
        target: 100,
      },
    });

    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.results) ?? '{}');
    raw['2026-12-02'] = { dateKey: '2026-12-02', won: false, attempts: 4, target: 200 };
    raw['2026-12-03'] = { dateKey: '2026-12-03', won: false, attempts: 1, target: 200 };
    raw['bad-key'] = { dateKey: 'bad-key', won: true, attempts: 1, target: 100 };
    localStorage.setItem(STORAGE_KEYS.results, JSON.stringify(raw));

    const loaded = loadDailyResults();
    expect(Object.keys(loaded).sort()).toEqual(['2026-12-01', '2026-12-02']);
  });
});

describe('theme persistence', () => {
  it('stores and reads the theme', () => {
    expect(loadTheme()).toBeNull();
    saveTheme('dark');
    expect(loadTheme()).toBe('dark');
    saveTheme('light');
    expect(loadTheme()).toBe('light');
  });
});

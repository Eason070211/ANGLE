import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getPuzzleNumber,
  getUtcDateKey,
  msUntilNextUtcMidnight,
} from '../logic/dailyPuzzle';
import { applyGuess, createPracticeGame, MAX_ATTEMPTS } from '../logic/gameState';
import { parseGuess } from '../logic/guessEvaluator';
import { calculateStatistics } from '../logic/statisticsCalculator';
import {
  loadDailyResults,
  loadOrCreateDailyGame,
  loadOrCreatePracticeGame,
  saveDailyGame,
  saveDailyResults,
  savePracticeGame,
} from '../logic/storage';
import type {
  DailyGameState,
  DailyResults,
  GameMode,
  PracticeGameState,
} from '../types';

function makeResult(game: DailyGameState) {
  return {
    dateKey: game.dateKey,
    won: game.status === 'won',
    attempts: game.guesses.length,
    target: game.target,
  };
}

export function useGame() {
  const [dateKey, setDateKey] = useState(getUtcDateKey);
  const [mode, setMode] = useState<GameMode>('daily');
  const [daily, setDaily] = useState<DailyGameState>(() => loadOrCreateDailyGame(dateKey));
  const [practice, setPractice] = useState<PracticeGameState>(() => loadOrCreatePracticeGame());
  const [results, setResults] = useState<DailyResults>(() => loadDailyResults());
  const [error, setError] = useState('');
  const submittingRef = useRef(false);

  // Wake exactly at the next UTC midnight instead of polling. A visibility
  // check catches tabs that were asleep or open across a clock change.
  useEffect(() => {
    let timer: number | undefined;

    const scheduleMidnight = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setDateKey(getUtcDateKey());
        scheduleMidnight();
      }, msUntilNextUtcMidnight() + 250);
    };

    const checkDate = () => {
      const nextKey = getUtcDateKey();
      setDateKey((current) => (current === nextKey ? current : nextKey));
      scheduleMidnight();
    };

    scheduleMidnight();
    const onVisibility = () => {
      if (!document.hidden) checkDate();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    setDaily((current) => {
      if (current.dateKey === dateKey) return current;
      return loadOrCreateDailyGame(dateKey);
    });
    setError('');
  }, [dateKey]);

  useEffect(() => {
    saveDailyGame(daily);
  }, [daily]);

  useEffect(() => {
    savePracticeGame(practice);
  }, [practice]);

  useEffect(() => {
    saveDailyResults(results);
  }, [results]);

  // React state settles after the event returns. Unlock only after a render so
  // a rapid double click or double Enter cannot submit the same guess twice.
  useEffect(() => {
    submittingRef.current = false;
  }, [daily, practice]);

  // A completed round is written to history exactly once. This also repairs
  // the edge case where the page closed between saving the board and stats.
  useEffect(() => {
    if (daily.status === 'playing') return;
    setResults((current) => {
      if (current[daily.dateKey]) return current;
      return {
        ...current,
        [daily.dateKey]: makeResult(daily),
      };
    });
  }, [daily]);

  const statistics = useMemo(
    () => calculateStatistics(results, dateKey),
    [results, dateKey],
  );

  const current = mode === 'daily' ? daily : practice;
  const attemptsUsed = current.guesses.length;

  const changeMode = useCallback((nextMode: GameMode) => {
    submittingRef.current = false;
    setMode(nextMode);
    setError('');
  }, []);

  const submitGuess = useCallback(
    (rawValue: string): boolean => {
      // A single synchronous guard protects against double-click / double-Enter
      // submissions that land before React has committed the first guess.
      if (submittingRef.current) return false;

      const parsed = parseGuess(rawValue);
      if (!parsed.ok || parsed.value === undefined) {
        setError(parsed.error ?? 'Enter a valid angle.');
        return false;
      }

      const activeGame = mode === 'daily' ? daily : practice;
      const { state: nextState, error: guessError } = applyGuess(activeGame, parsed.value);

      if (guessError) {
        setError(guessError);
        return false;
      }

      setError('');
      submittingRef.current = true;

      if (mode === 'daily') {
        const nextDaily = nextState as DailyGameState;
        setDaily(nextDaily);

        if (nextDaily.status !== 'playing') {
          setResults((existing) => {
            if (existing[nextDaily.dateKey]) return existing;
            return {
              ...existing,
              [nextDaily.dateKey]: makeResult(nextDaily),
            };
          });
        }
      } else {
        setPractice(nextState as PracticeGameState);
      }

      return true;
    },
    [daily, mode, practice],
  );

  const newPracticeGame = useCallback(() => {
    submittingRef.current = false;
    let next = createPracticeGame();
    if (next.target === practice.target) {
      next = createPracticeGame();
    }
    setPractice(next);
    setError('');
  }, [practice.target]);

  const clearError = useCallback(() => setError(''), []);

  return {
    dateKey,
    puzzleNumber: getPuzzleNumber(dateKey),
    mode,
    changeMode,
    daily,
    practice,
    current,
    attemptsUsed,
    maxAttempts: MAX_ATTEMPTS,
    error,
    clearError,
    submitGuess,
    newPracticeGame,
    statistics,
    todayResult: results[dateKey],
  };
}

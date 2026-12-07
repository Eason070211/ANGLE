import { Modal } from './Modal';
import styles from './StatisticsModal.module.css';
import type { DailyGameState, DailyResult, Statistics } from '../types';

interface StatisticsModalProps {
  open: boolean;
  onClose: () => void;
  statistics: Statistics;
  todayResult?: DailyResult;
  daily: DailyGameState;
  puzzleNumber: number;
}

const DISTRIBUTION_ROWS: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];

export function StatisticsModal({
  open,
  onClose,
  statistics,
  todayResult,
  daily,
  puzzleNumber,
}: StatisticsModalProps) {
  const maxCount = Math.max(1, ...Object.values(statistics.guessDistribution));

  const todayStatus = (() => {
    if (todayResult) {
      return todayResult.won
        ? `Solved in ${todayResult.attempts} ${todayResult.attempts === 1 ? 'attempt' : 'attempts'}`
        : `Not solved · the angle was ${todayResult.target}°`;
    }
    if (daily.status === 'playing') {
      return daily.guesses.length === 0
        ? 'Not played yet'
        : `In progress · ${daily.guesses.length}/4 attempts used`;
    }
    return daily.status === 'won'
      ? `Solved in ${daily.guesses.length} ${daily.guesses.length === 1 ? 'attempt' : 'attempts'}`
      : `Not solved · the angle was ${daily.target}°`;
  })();

  return (
    <Modal open={open} onClose={onClose} title="Statistics">
      <p className={styles.sectionLabel}>Today</p>
      <div className={styles.today}>
        <div>
          <p className={styles.todayTitle}>Daily #{puzzleNumber}</p>
          <p className={styles.todayStatus}>{todayStatus}</p>
        </div>
        <span
          className={`${styles.todayDot} ${daily.status === 'won' || todayResult?.won ? styles.todayDotWon : ''}`}
          aria-hidden="true"
        />
      </div>

      <p className={styles.sectionLabel}>All time</p>
      <div className={styles.grid}>
        <div className={styles.stat}>
          <span className={styles.statValue} data-testid="stat-played">
            {statistics.played}
          </span>
          <span className={styles.statLabel}>Played</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue} data-testid="stat-win-percent">
            {statistics.winPercentage}
          </span>
          <span className={styles.statLabel}>Win %</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue} data-testid="stat-current-streak">
            {statistics.currentStreak}
          </span>
          <span className={styles.statLabel}>Current streak</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue} data-testid="stat-max-streak">
            {statistics.maxStreak}
          </span>
          <span className={styles.statLabel}>Max streak</span>
        </div>
      </div>

      <p className={styles.sectionLabel}>Guess distribution</p>
      <div className={styles.distribution} role="list" aria-label="Guess distribution">
        {DISTRIBUTION_ROWS.map((guessCount) => {
          const count = statistics.guessDistribution[guessCount];
          const width = count === 0 ? 0 : Math.max(18, (count / maxCount) * 100);
          return (
            <div className={styles.distRow} role="listitem" key={guessCount}>
              <span className={styles.distNumber}>{guessCount}</span>
              <div className={styles.track}>
                {count > 0 && (
                  <div className={styles.bar} style={{ width: `${width}%` }} />
                )}
              </div>
              <span className={styles.distCount} data-testid={`dist-count-${guessCount}`}>
                {count}
              </span>
            </div>
          );
        })}
      </div>

      <p className={styles.note}>
        Stats include completed daily puzzles only. Practice rounds never affect
        your streak or distribution.
      </p>
    </Modal>
  );
}

import { FeedbackDisplay } from './FeedbackDisplay';
import { getTemperature } from '../logic/temperatureFeedback';
import styles from './GuessHistory.module.css';
import type { GuessRecord } from '../types';

interface GuessHistoryProps {
  guesses: GuessRecord[];
  compact?: boolean;
}

const DIRECTION_ANNOUNCEMENT = {
  higher: 'guess higher',
  lower: 'guess lower',
  correct: 'correct',
} as const;

export function GuessHistory({ guesses, compact = false }: GuessHistoryProps) {
  if (guesses.length === 0) return null;

  const latest = guesses[guesses.length - 1];
  const latestFeedback = getTemperature(latest.difference).label;

  return (
    <div className={styles.wrap}>
      <div className="sr-only" role="status" aria-live="polite">
        {`Guess ${latest.value} degrees. ${DIRECTION_ANNOUNCEMENT[latest.direction]}. ${latestFeedback}`}
      </div>

      <div
        className={`${styles.list} ${compact ? styles.compact : ''}`}
        role="list"
        aria-label="Your guesses"
      >
        {guesses.map((guess, index) => (
          <FeedbackDisplay key={`${guess.value}-${index}`} guess={guess} />
        ))}
      </div>
    </div>
  );
}

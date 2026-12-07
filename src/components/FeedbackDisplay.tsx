import { getTemperature } from '../logic/temperatureFeedback';
import { ArrowDownIcon, ArrowUpIcon, CheckIcon } from './Icon';
import styles from './FeedbackDisplay.module.css';
import type { GuessRecord, TemperatureKey } from '../types';

interface FeedbackDisplayProps {
  guess: GuessRecord;
}

const TEMPERATURE_CLASS: Record<TemperatureKey, string> = {
  perfect: styles.perfect,
  boiling: styles.boiling,
  hot: styles.hot,
  'getting-hot': styles.gettingHot,
  warm: styles.warm,
  cold: styles.cold,
  freezing: styles.freezing,
};

const DIRECTION_LABEL = {
  higher: 'go higher',
  lower: 'go lower',
  correct: 'correct',
} as const;

export function FeedbackDisplay({ guess }: FeedbackDisplayProps) {
  const feedback = getTemperature(guess.difference);

  return (
    <div
      className={styles.row}
      role="listitem"
      data-testid="guess-row"
      aria-label={`${guess.value} degrees. ${DIRECTION_LABEL[guess.direction]}. ${feedback.label}`}
    >
      <span className={styles.value}>{guess.value}°</span>

      <span
        className={`${styles.direction} ${guess.direction === 'correct' ? styles.directionCorrect : ''}`}
        aria-hidden="true"
      >
        {guess.direction === 'higher' && <ArrowUpIcon size={16} />}
        {guess.direction === 'lower' && <ArrowDownIcon size={16} />}
        {guess.direction === 'correct' && <CheckIcon size={17} />}
      </span>

      <span className={`${styles.temperature} ${TEMPERATURE_CLASS[guess.temperature]}`}>
        {feedback.label}
      </span>
    </div>
  );
}

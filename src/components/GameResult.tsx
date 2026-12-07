import { ShareIcon } from './Icon';
import styles from './GameResult.module.css';
import type { GameMode, GameStatus } from '../types';

interface GameResultProps {
  status: GameStatus;
  target: number;
  attempts: number;
  mode: GameMode;
  onShare: () => void;
  onNewPractice: () => void;
}

export function GameResult({
  status,
  target,
  attempts,
  mode,
  onShare,
  onNewPractice,
}: GameResultProps) {
  const won = status === 'won';
  const attemptLabel = attempts === 1 ? '1 attempt' : `${attempts} attempts`;

  return (
    <section className={styles.panel} aria-label="Round result">
      <p className={`${styles.eyebrow} ${won ? styles.eyebrowWon : ''}`}>
        <span className={styles.dot} aria-hidden="true" />
        {won ? 'Solved' : 'Round over'}
      </p>

      <p className={styles.answer} data-testid="inline-answer">
        {target}°
      </p>
      <p className={styles.message}>
        {won
          ? `You found it in ${attemptLabel}.`
          : `You used all four attempts. The angle was ${target}°.`}
      </p>

      <div className={styles.actions}>
        {mode === 'daily' ? (
          <button type="button" className={styles.action} onClick={onShare}>
            <ShareIcon size={17} />
            Share result
          </button>
        ) : (
          <button type="button" className={styles.action} onClick={onNewPractice}>
            New angle
          </button>
        )}
      </div>
    </section>
  );
}

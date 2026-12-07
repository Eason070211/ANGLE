import { Modal } from './Modal';
import { GuessHistory } from './GuessHistory';
import { ShareControls } from './ShareControls';
import { formatDateKey } from '../logic/dailyPuzzle';
import styles from './ResultModal.module.css';
import type { DailyGameState } from '../types';

interface ResultModalProps {
  open: boolean;
  onClose: () => void;
  game: DailyGameState;
  puzzleNumber: number;
  onOpenStatistics: () => void;
}

export function ResultModal({
  open,
  onClose,
  game,
  puzzleNumber,
  onOpenStatistics,
}: ResultModalProps) {
  if (game.status === 'playing') return null;

  const won = game.status === 'won';
  const attempts = game.guesses.length;
  const attemptLabel = attempts === 1 ? '1 attempt' : `${attempts} attempts`;

  return (
    <Modal open={open} onClose={onClose} title="Results" bodyClassName={styles.body}>
      <div className={styles.hero}>
        <p className={`${styles.kicker} ${won ? styles.kickerWon : ''}`}>
          {won ? 'Daily solved' : 'Better luck tomorrow'}
        </p>
        <p className={styles.answer} data-testid="result-answer">
          {game.target}°
        </p>
        <p className={styles.message}>
          {won
            ? `You found the angle in ${attemptLabel}.`
            : 'You used all four attempts. Here is the angle you were looking for.'}
        </p>
        <p className={styles.meta}>
          Daily #{puzzleNumber}
          <span aria-hidden="true"> · </span>
          {formatDateKey(game.dateKey)}
        </p>
      </div>

      <GuessHistory guesses={game.guesses} compact />

      <div className={styles.divider} role="presentation" />

      <ShareControls
        dateKey={game.dateKey}
        puzzleNumber={puzzleNumber}
        guesses={game.guesses}
        status={game.status}
      />

      <div className={styles.footerRow}>
        <button type="button" className={styles.textButton} onClick={onOpenStatistics}>
          View statistics
        </button>
      </div>
    </Modal>
  );
}

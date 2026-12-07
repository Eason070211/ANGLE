import { useEffect, useState } from 'react';
import { formatDateKey, formatTimeUntilReset } from '../logic/dailyPuzzle';
import styles from './DailyMeta.module.css';
import type { GameMode } from '../types';

function useResetCountdown(dateKey: string): string {
  const [label, setLabel] = useState(() => formatTimeUntilReset());

  useEffect(() => {
    const update = () => setLabel(formatTimeUntilReset());
    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, [dateKey]);

  return label;
}

interface DailyMetaProps {
  mode: GameMode;
  dateKey: string;
  puzzleNumber: number;
}

export function DailyMeta({ mode, dateKey, puzzleNumber }: DailyMetaProps) {
  const timeLeft = useResetCountdown(dateKey);

  if (mode === 'practice') {
    return (
      <p className={styles.meta}>
        Unlimited angles
        <span className={styles.separator} aria-hidden="true">
          ·
        </span>
        Practice rounds never affect your daily stats
      </p>
    );
  }

  return (
    <p className={styles.meta}>
      <span>Daily #{puzzleNumber}</span>
      <span className={styles.separator} aria-hidden="true">
        ·
      </span>
      <span>{formatDateKey(dateKey)}</span>
      <span className={styles.separator} aria-hidden="true">
        ·
      </span>
      <span title="The daily angle resets at 00:00 UTC">{timeLeft} left</span>
    </p>
  );
}

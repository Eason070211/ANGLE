import styles from './AttemptsCounter.module.css';

interface AttemptsCounterProps {
  used: number;
  max: number;
}

export function AttemptsCounter({ used, max }: AttemptsCounterProps) {
  return (
    <p className={styles.attempts} aria-live="polite" data-testid="attempts">
      Attempts: <strong>{used}/{max}</strong>
    </p>
  );
}

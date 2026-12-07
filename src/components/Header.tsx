import styles from './Header.module.css';
import { AccountIcon, HelpIcon, StatisticsIcon } from './Icon';
import { ThemeToggle } from './ThemeToggle';
import type { Theme } from '../types';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onOpenStatistics: () => void;
  onOpenAccount: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  onOpenHelp,
  onOpenStatistics,
  onOpenAccount,
}: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.side}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={onOpenAccount}
            aria-label="Account"
            title="Account"
          >
            <AccountIcon size={23} />
          </button>
        </div>

        <h1 className={styles.brand} aria-label="The Angle">
          <img className={styles.mark} src="/angle-mark.svg" alt="" aria-hidden="true" />
          <span className={styles.wordmark}>THE ANGLE</span>
        </h1>

        <div className={`${styles.side} ${styles.sideRight}`}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={onOpenHelp}
            aria-label="How to play"
            title="How to play"
          >
            <HelpIcon size={22} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={onOpenStatistics}
            aria-label="Statistics"
            title="Statistics"
          >
            <StatisticsIcon size={22} />
          </button>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
}

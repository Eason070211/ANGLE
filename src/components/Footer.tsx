import styles from './Footer.module.css';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenSupport: () => void;
  onOpenHelp: () => void;
}

export function Footer({ onOpenPrivacy, onOpenSupport, onOpenHelp }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <nav className={styles.nav} aria-label="Footer">
        <button type="button" onClick={onOpenHelp}>
          How to play
        </button>
        <span className={styles.dot} aria-hidden="true">
          ·
        </span>
        <button type="button" onClick={onOpenPrivacy}>
          Privacy Policy
        </button>
        <span className={styles.dot} aria-hidden="true">
          ·
        </span>
        <button type="button" onClick={onOpenSupport}>
          Support
        </button>
      </nav>
      <p className={styles.note}>A new angle every day at 00:00 UTC.</p>
    </footer>
  );
}

import { Modal } from './Modal';
import { ExternalLinkIcon } from './Icon';
import styles from './Prose.module.css';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
}

export function SupportModal({ open, onClose }: SupportModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Support">
      <div className={styles.prose}>
        <p>
          Answers to the questions this little geometry game gets most often.
        </p>

        <div className={styles.faq}>
          <details>
            <summary>How is the daily angle chosen?</summary>
            <p className={styles.answer}>
              The daily angle is derived deterministically from the UTC date. The
              same date key always produces the same angle for every player, with
              no server involved.
            </p>
          </details>
          <details>
            <summary>When does the daily puzzle change?</summary>
            <p className={styles.answer}>
              Every day at 00:00 UTC. If you keep the page open, the new puzzle is
              picked up automatically.
            </p>
          </details>
          <details>
            <summary>Why did my streak reset?</summary>
            <p className={styles.answer}>
              A streak counts consecutive daily wins. Missing a day or using all
              four attempts without solving the angle breaks it.
            </p>
          </details>
          <details>
            <summary>Does practice affect my statistics?</summary>
            <p className={styles.answer}>
              No. Practice rounds have their own four attempts and are never added
              to played games, streaks or the guess distribution.
            </p>
          </details>
          <details>
            <summary>Where is my progress saved?</summary>
            <p className={styles.answer}>
              In this browser’s local storage. Refreshing the page keeps an
              unfinished daily round. Clearing site data removes it.
            </p>
          </details>
          <details>
            <summary>Why can’t I sign in?</summary>
            <p className={styles.answer}>
              This build has no authentication backend. The account panel is
              clearly marked as a local-only profile so it never pretends to sync.
            </p>
          </details>
        </div>

        <p style={{ marginTop: 18 }}>
          This is an independent, offline recreation. For the original game, visit{' '}
          <a
            className={styles.link}
            href="https://angle.wtf/"
            target="_blank"
            rel="noreferrer"
          >
            angle.wtf
          </a>
          .
        </p>

        <a
          className={styles.externalAction}
          href="https://angle.wtf/"
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLinkIcon size={16} />
          Open angle.wtf
        </a>
      </div>
    </Modal>
  );
}

import { Modal } from './Modal';
import styles from './Prose.module.css';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
  onOpenSupport: () => void;
}

export function PrivacyModal({ open, onClose, onOpenSupport }: PrivacyModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Privacy Policy">
      <div className={styles.prose}>
        <p>
          This is a local recreation of The Angle. It does not collect, transmit
          or sell personal information. Everything needed to play stays in your
          browser.
        </p>

        <h3 className={styles.heading}>What is stored</h3>
        <ul className={styles.list}>
          <li>The current daily puzzle, your guesses and its completion state.</li>
          <li>Your daily results, streaks and guess distribution.</li>
          <li>Your current practice round and your theme preference.</li>
        </ul>
        <p className={styles.small}>
          These values are saved in <code>localStorage</code> under keys beginning
          with <code>the-angle:</code>. They never leave your device.
        </p>

        <h3 className={styles.heading}>What is not collected</h3>
        <ul className={styles.list}>
          <li>No account or email address.</li>
          <li>No analytics, advertising identifiers or tracking cookies.</li>
          <li>No server-side profile and no third-party requests for game data.</li>
        </ul>

        <h3 className={styles.heading}>Sharing</h3>
        <p>
          When you choose “Share result”, the result text is created locally. Your
          device’s share sheet or clipboard is used only after you press the
          button. Nothing is shared automatically.
        </p>

        <h3 className={styles.heading}>Clearing your data</h3>
        <p>
          You can remove all saved progress by clearing site data for this page in
          your browser settings. This is permanent and cannot be undone.
        </p>

        <div className={styles.noteBox}>
          This page describes the data practices of this build only; it is not a
          legal document. For questions, open Support.
          <div className={styles.inlineActions}>
            <button type="button" className={styles.textAction} onClick={onOpenSupport}>
              Open Support
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

import { Modal } from './Modal';
import { AccountIcon } from './Icon';
import styles from './Prose.module.css';
import { InfoIcon } from './Icon';

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  onOpenPrivacy: () => void;
}

export function AccountModal({ open, onClose, onOpenPrivacy }: AccountModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Your account">
      <div className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          <AccountIcon size={28} />
        </span>
        <div className={styles.profileText}>
          <p className={styles.profileName}>Local player</p>
          <p className={styles.profileMeta}>Progress saved on this device</p>
        </div>
        <span className={styles.badge}>Local only</span>
      </div>

      <div className={styles.prose} style={{ marginTop: 14 }}>
        <p>
          Accounts, sign-in and cross-device sync are not enabled in this
          recreation. There is no fake login — your game lives entirely in this
          browser.
        </p>
      </div>

      <div className={styles.featureList}>
        <div className={styles.feature}>
          <span className={styles.featureLabel}>Daily puzzle &amp; history</span>
          <span className={styles.featureStatus}>Saved in this browser</span>
        </div>
        <div className={styles.feature}>
          <span className={styles.featureLabel}>Streaks &amp; statistics</span>
          <span className={styles.featureStatus}>Saved in this browser</span>
        </div>
        <div className={styles.feature}>
          <span className={styles.featureLabel}>Cloud sync</span>
          <span className={styles.featureStatus}>Not available yet</span>
        </div>
        <div className={styles.feature}>
          <span className={styles.featureLabel}>Personal data collected</span>
          <span className={styles.featureStatus}>None</span>
        </div>
      </div>

      <div className={styles.noteBox}>
        <InfoIcon size={16} style={{ display: 'inline-block', verticalAlign: '-3px', marginRight: 6 }} />
        A future version could connect this profile to a real account service.
        Until then, clearing your browser data will clear your progress.
      </div>

      <div className={styles.inlineActions}>
        <button type="button" className={styles.textAction} onClick={onOpenPrivacy}>
          Privacy Policy
        </button>
        <button type="button" className={styles.textAction} onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}

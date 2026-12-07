import { useEffect, useRef, useState } from 'react';
import { CopyIcon, ShareIcon } from './Icon';
import { buildShareText, copyText, shareResult } from '../logic/share';
import styles from './ShareControls.module.css';
import type { GuessRecord, GameStatus } from '../types';

interface ShareControlsProps {
  dateKey: string;
  puzzleNumber: number;
  guesses: GuessRecord[];
  status: GameStatus;
}

type ShareStatus = 'idle' | 'shared' | 'copied' | 'failed';

export function ShareControls({
  dateKey,
  puzzleNumber,
  guesses,
  status,
}: ShareControlsProps) {
  const [message, setMessage] = useState('');
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const announce = (next: ShareStatus) => {
    const copy: Record<ShareStatus, string> = {
      idle: '',
      shared: 'Shared',
      copied: 'Copied to clipboard',
      failed: "Couldn't share. Try copy instead.",
    };
    setMessage(copy[next]);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), 3000);
  };

  const text = () =>
    buildShareText({
      dateKey,
      puzzleNumber,
      guesses,
      status,
    });

  const handleShare = async () => {
    const outcome = await shareResult(text());
    if (outcome === 'cancelled') return;
    announce(outcome === 'failed' ? 'failed' : outcome === 'shared' ? 'shared' : 'copied');
  };

  const handleCopy = async () => {
    const copied = await copyText(text());
    announce(copied ? 'copied' : 'failed');
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.buttons}>
        <button type="button" className={styles.primary} onClick={handleShare}>
          <ShareIcon size={17} />
          Share result
        </button>
        <button type="button" className={styles.secondary} onClick={handleCopy}>
          <CopyIcon size={16} />
          Copy
        </button>
      </div>
      <p
        className={styles.status}
        role="status"
        aria-live="polite"
        data-testid="share-status"
      >
        {message}
      </p>
    </div>
  );
}

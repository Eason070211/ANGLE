import styles from './ModeSwitch.module.css';
import type { GameMode } from '../types';

interface ModeSwitchProps {
  mode: GameMode;
  onChange: (mode: GameMode) => void;
}

const MODES: { value: GameMode; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'practice', label: 'Practice' },
];

export function ModeSwitch({ mode, onChange }: ModeSwitchProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const nextMode: GameMode = mode === 'daily' ? 'practice' : 'daily';
    onChange(nextMode);
    document.getElementById(`mode-tab-${nextMode}`)?.focus();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs} role="tablist" aria-label="Game mode">
        {MODES.map((item) => (
          <button
            key={item.value}
            id={`mode-tab-${item.value}`}
            type="button"
            role="tab"
            aria-selected={mode === item.value}
            aria-controls="game-panel"
            tabIndex={mode === item.value ? 0 : -1}
            className={`${styles.tab} ${mode === item.value ? styles.active : ''}`}
            onClick={() => onChange(item.value)}
            onKeyDown={handleKeyDown}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

import { useId, useRef, useState } from 'react';
import { MAX_ANGLE, MIN_ANGLE } from '../logic/guessEvaluator';
import styles from './GuessInput.module.css';

interface GuessInputProps {
  onGuess: (value: string) => boolean;
  onClearError: () => void;
  error: string;
  disabled: boolean;
}

export function GuessInput({ onGuess, onClearError, error, disabled }: GuessInputProps) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  const commit = (raw: string) => {
    if (disabled) return false;
    const accepted = onGuess(raw);
    if (accepted) {
      setValue('');
    } else {
      inputRef.current?.focus();
    }
    return accepted;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    commit(value);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.replace(/\D/g, '').slice(0, 3);
    setValue(next);
    if (error) onClearError();
  };

  const step = (delta: number) => {
    if (disabled) return;
    const current = value === '' ? MIN_ANGLE - 1 : Number(value);
    const next = Math.min(MAX_ANGLE, Math.max(MIN_ANGLE, current + delta));
    setValue(String(next));
    if (error) onClearError();
    inputRef.current?.focus();
  };

  const numericValue = value === '' ? null : Number(value);
  const atMin = numericValue !== null && numericValue <= MIN_ANGLE;
  const atMax = numericValue !== null && numericValue >= MAX_ANGLE;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.controls}>
        <div
          className={[
            styles.field,
            focused ? styles.fieldFocused : '',
            error ? styles.fieldInvalid : '',
            disabled ? styles.fieldDisabled : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <button
            type="button"
            className={styles.step}
            onClick={() => step(-1)}
            disabled={disabled || atMin}
            aria-label="Decrease by one degree"
          >
            −
          </button>

          <label className="sr-only" htmlFor="angle-guess">
            Your angle in degrees
          </label>
          <input
            ref={inputRef}
            id="angle-guess"
            className={styles.input}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            enterKeyHint="go"
            maxLength={3}
            value={value}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            disabled={disabled}
            aria-label="Your angle in degrees"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            placeholder="0"
          />

          <button
            type="button"
            className={styles.step}
            onClick={() => step(1)}
            disabled={disabled || atMax}
            aria-label="Increase by one degree"
          >
            +
          </button>
        </div>

        <button type="submit" className={styles.submit} disabled={disabled}>
          Guess!
        </button>
      </div>

      <p
        id={errorId}
        className={`${styles.error} ${error ? styles.errorVisible : ''}`}
        role={error ? 'alert' : undefined}
        aria-live="polite"
        data-testid="guess-error"
      >
        {error}
      </p>
    </form>
  );
}

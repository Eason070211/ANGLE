import { Modal } from './Modal';
import { AngleDisplay } from './AngleDisplay';
import { FeedbackDisplay } from './FeedbackDisplay';
import { evaluateGuess } from '../logic/guessEvaluator';
import styles from './HelpModal.module.css';
import prose from './Prose.module.css';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

const EXAMPLE_TARGET = 65;
const EXAMPLE_GUESSES = [50, 73, 62].map((guess) =>
  evaluateGuess(guess, EXAMPLE_TARGET),
);

export function HelpModal({ open, onClose }: HelpModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="How to play">
      <div className={prose.prose}>
        <p className={styles.lead}>Guess the angle in four tries or less.</p>
        <p>
          The angle is formed by two rays. The fixed ray points right, and the blue
          arc shows the angle you are estimating — even when it is a reflex angle
          larger than 180°.
        </p>

        <div className={styles.exampleAngle}>
          <AngleDisplay
            target={EXAMPLE_TARGET}
            compact
            label="Example angle of 65 degrees"
          />
        </div>

        <h3 className={prose.heading}>Reading the feedback</h3>
        <p>
          After each guess, the arrow tells you whether to go higher or lower. The
          temperature tells you how close you are. The hotter it is, the closer
          you got.
        </p>

        <div className={styles.exampleFeedback} role="list" aria-label="Example feedback">
          {EXAMPLE_GUESSES.map((guess) => (
            <FeedbackDisplay key={guess.value} guess={guess} />
          ))}
        </div>

        <p className={styles.answerLine}>
          These example guesses lead to an angle of <strong>65°</strong>.
        </p>

        <h3 className={prose.heading}>The rules</h3>
        <ul className={prose.list}>
          <li>Enter a whole number from 5° to 354°.</li>
          <li>You have four attempts in the daily puzzle and in every practice round.</li>
          <li>The answer stays hidden until you solve it or run out of attempts.</li>
          <li>Practice rounds are unlimited and never affect your daily statistics.</li>
        </ul>

        <p className={styles.footnote}>
          The daily puzzle resets at 00:00 UTC. The same date always produces the
          same angle for every player.
        </p>
      </div>
    </Modal>
  );
}

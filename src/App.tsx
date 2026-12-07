import { useEffect, useRef, useState } from 'react';
import styles from './App.module.css';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ModeSwitch } from './components/ModeSwitch';
import { DailyMeta } from './components/DailyMeta';
import { AngleDisplay } from './components/AngleDisplay';
import { GuessInput } from './components/GuessInput';
import { AttemptsCounter } from './components/AttemptsCounter';
import { GuessHistory } from './components/GuessHistory';
import { GameResult } from './components/GameResult';
import { ResultModal } from './components/ResultModal';
import { HelpModal } from './components/HelpModal';
import { StatisticsModal } from './components/StatisticsModal';
import { AccountModal } from './components/AccountModal';
import { PrivacyModal } from './components/PrivacyModal';
import { SupportModal } from './components/SupportModal';
import { useGame } from './hooks/useGame';
import { useTheme } from './hooks/useTheme';

type ModalName = 'help' | 'statistics' | 'account' | 'privacy' | 'support' | 'result';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const game = useGame();
  const [modal, setModal] = useState<ModalName | null>(null);

  const previousDailyStatus = useRef(game.daily.status);
  const previousDateKey = useRef(game.dateKey);

  useEffect(() => {
    const wasPlaying = previousDailyStatus.current === 'playing';
    const isNowComplete = game.daily.status !== 'playing';
    if (wasPlaying && isNowComplete) {
      setModal('result');
    }
    previousDailyStatus.current = game.daily.status;
  }, [game.daily.status]);

  useEffect(() => {
    if (previousDateKey.current !== game.dateKey) {
      setModal(null);
      previousDateKey.current = game.dateKey;
    }
  }, [game.dateKey]);

  const closeModal = () => setModal(null);

  const currentGame = game.current;
  const isPlaying = currentGame.status === 'playing';
  const inputKey =
    game.mode === 'daily'
      ? `daily-${game.dateKey}`
      : `practice-${currentGame.target}`;

  return (
    <div className={styles.app}>
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenHelp={() => setModal('help')}
        onOpenStatistics={() => setModal('statistics')}
        onOpenAccount={() => setModal('account')}
      />

      <main
        id="game-panel"
        className={styles.main}
        role="tabpanel"
        aria-labelledby={`mode-tab-${game.mode}`}
        data-testid={`${game.mode}-game`}
      >
        <div className={styles.modeRow}>
          <ModeSwitch mode={game.mode} onChange={game.changeMode} />
        </div>

        <div className={styles.metaRow}>
          <DailyMeta
            mode={game.mode}
            dateKey={game.dateKey}
            puzzleNumber={game.puzzleNumber}
          />
        </div>

        <div className={styles.angleArea}>
          <AngleDisplay
            key={`${game.mode}-${currentGame.target}`}
            target={currentGame.target}
          />
        </div>

        <div className={styles.board}>
          {isPlaying ? (
            <GuessInput
              key={inputKey}
              onGuess={game.submitGuess}
              onClearError={game.clearError}
              error={game.error}
              disabled={!isPlaying}
            />
          ) : (
            <GameResult
              status={currentGame.status}
              target={currentGame.target}
              attempts={currentGame.guesses.length}
              mode={game.mode}
              onShare={() => setModal('result')}
              onNewPractice={game.newPracticeGame}
            />
          )}

          <AttemptsCounter used={game.attemptsUsed} max={game.maxAttempts} />
          <GuessHistory guesses={currentGame.guesses} />

          {game.mode === 'practice' && isPlaying && (
            <div className={styles.practiceReset}>
              <button
                type="button"
                className={styles.resetButton}
                onClick={game.newPracticeGame}
                data-testid="new-angle"
              >
                New angle
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer
        onOpenHelp={() => setModal('help')}
        onOpenPrivacy={() => setModal('privacy')}
        onOpenSupport={() => setModal('support')}
      />

      <ResultModal
        open={modal === 'result'}
        onClose={closeModal}
        game={game.daily}
        puzzleNumber={game.puzzleNumber}
        onOpenStatistics={() => setModal('statistics')}
      />

      <HelpModal open={modal === 'help'} onClose={closeModal} />

      <StatisticsModal
        open={modal === 'statistics'}
        onClose={closeModal}
        statistics={game.statistics}
        todayResult={game.todayResult}
        daily={game.daily}
        puzzleNumber={game.puzzleNumber}
      />

      <AccountModal
        open={modal === 'account'}
        onClose={closeModal}
        onOpenPrivacy={() => setModal('privacy')}
      />

      <PrivacyModal
        open={modal === 'privacy'}
        onClose={closeModal}
        onOpenSupport={() => setModal('support')}
      />

      <SupportModal open={modal === 'support'} onClose={closeModal} />
    </div>
  );
}

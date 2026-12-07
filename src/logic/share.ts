import { formatDateKey } from './dailyPuzzle';
import type { Direction, GuessRecord, GameStatus } from '../types';

const DIRECTIONS: Record<Direction, string> = {
  higher: '⬆️',
  lower: '⬇️',
  correct: '🎯',
};

export interface ShareTextInput {
  dateKey: string;
  puzzleNumber: number;
  guesses: GuessRecord[];
  status: GameStatus;
  url?: string;
}

export function getGameUrl(): string {
  if (typeof window === 'undefined') return 'https://angle.wtf/';
  return `${window.location.origin}${window.location.pathname}`;
}

export function buildShareText({
  dateKey,
  puzzleNumber,
  guesses,
  status,
  url = getGameUrl(),
}: ShareTextInput): string {
  const score = status === 'won' ? `${guesses.length}/4` : 'X/4';
  const rows = guesses.map(
    (guess) => `${DIRECTIONS[guess.direction]} ${guess.value}°`,
  );

  return [
    `THE ANGLE #${puzzleNumber} · ${formatDateKey(dateKey)}`,
    score,
    ...rows,
    '',
    url,
  ].join('\n');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy clipboard path.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareResult(text: string): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'The Angle',
        text,
      });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  const copied = await copyText(text);
  return copied ? 'copied' : 'failed';
}

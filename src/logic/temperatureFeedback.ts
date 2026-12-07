import type { TemperatureKey } from '../types';

export interface TemperatureFeedback {
  key: TemperatureKey;
  label: string;
}

const TEMPERATURE_KEYS: TemperatureKey[] = [
  'perfect',
  'boiling',
  'hot',
  'getting-hot',
  'warm',
  'cold',
  'freezing',
];

export function isTemperatureKey(value: unknown): value is TemperatureKey {
  return typeof value === 'string' && TEMPERATURE_KEYS.includes(value as TemperatureKey);
}

/**
 * Temperature is a pure function of the absolute difference between a guess
 * and the target. Thresholds are intentionally fixed and mutually exclusive.
 */
export function getTemperature(difference: number): TemperatureFeedback {
  const distance = Math.abs(difference);

  if (distance === 0) return { key: 'perfect', label: 'Perfect!' };
  if (distance <= 3) return { key: 'boiling', label: 'Boiling! 🔥' };
  if (distance <= 10) return { key: 'hot', label: 'Hot!' };
  if (distance <= 25) return { key: 'getting-hot', label: 'Getting Hot' };
  if (distance <= 50) return { key: 'warm', label: 'Warm' };
  if (distance <= 90) return { key: 'cold', label: 'Cold! ❄️' };
  return { key: 'freezing', label: 'Freezing! 🧟' };
}

import { defaultInputs, type CalcInputs } from './types';

/**
 * ペース計算の入力を localStorage に保存する（spec.md「保存仕様」参照）。
 * 計算結果は保存しない。
 */
export const INPUTS_KEY = 'pace-calculator-inputs';
export const SCHEMA_VERSION = 1;

const DISTANCE_PATTERN = /^\d+(\.\d+)?$/;
const DIGITS_PATTERN = /^\d+$/;

function normalizeInputs(value: unknown): CalcInputs {
  const fallback = defaultInputs();
  if (typeof value !== 'object' || value === null) return fallback;
  const record = value as Record<string, unknown>;
  return {
    distance:
      typeof record.distance === 'string' && DISTANCE_PATTERN.test(record.distance)
        ? record.distance
        : fallback.distance,
    hours:
      typeof record.hours === 'string' && DIGITS_PATTERN.test(record.hours)
        ? record.hours
        : fallback.hours,
    minutes:
      typeof record.minutes === 'string' &&
      DIGITS_PATTERN.test(record.minutes) &&
      Number(record.minutes) < 60
        ? record.minutes
        : fallback.minutes,
    seconds:
      typeof record.seconds === 'string' &&
      DIGITS_PATTERN.test(record.seconds) &&
      Number(record.seconds) < 60
        ? record.seconds
        : fallback.seconds,
  };
}

export function loadInputs(): CalcInputs {
  try {
    const raw = localStorage.getItem(INPUTS_KEY);
    if (!raw) return defaultInputs();
    const parsed = JSON.parse(raw) as { version?: unknown; inputs?: unknown };
    if (parsed.version !== SCHEMA_VERSION) return defaultInputs();
    return normalizeInputs(parsed.inputs);
  } catch {
    return defaultInputs();
  }
}

export function saveInputs(inputs: CalcInputs): void {
  try {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, inputs: normalizeInputs(inputs) }),
    );
  } catch {
    // 保存できなくても計算自体は続けられるよう、例外は握りつぶす
  }
}

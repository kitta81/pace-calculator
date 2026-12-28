/** ペース計算の入力。距離はkm（小数可）、時間は時・分・秒。 */
export interface CalcInputs {
  distance: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export const DEFAULT_INPUTS: CalcInputs = {
  distance: '10',
  hours: '0',
  minutes: '50',
  seconds: '0',
};

/** 初期入力。 */
export function defaultInputs(): CalcInputs {
  return { ...DEFAULT_INPUTS };
}

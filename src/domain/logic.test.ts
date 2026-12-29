import { describe, expect, it } from 'vitest';
import {
  calcPace,
  formatDistance,
  formatDuration,
  formatFiveKmTime,
  formatPace,
  formatResultText,
  formatSpeed,
  parseDistance,
  parseTimePart,
} from './logic';

describe('parseDistance', () => {
  it('整数・小数の距離を解析する', () => {
    expect(parseDistance('10')).toBe(10);
    expect(parseDistance(' 42.195 ')).toBe(42.195);
    expect(parseDistance('0')).toBe(0);
  });
  it('負数・空・文字・末尾ドットは null', () => {
    expect(parseDistance('-1')).toBeNull();
    expect(parseDistance('')).toBeNull();
    expect(parseDistance('abc')).toBeNull();
    expect(parseDistance('1.')).toBeNull();
    expect(parseDistance('.5')).toBeNull();
  });
});

describe('parseTimePart', () => {
  it('非負の整数を解析する', () => {
    expect(parseTimePart('0')).toBe(0);
    expect(parseTimePart(' 59 ')).toBe(59);
  });
  it('小数・負数・空は null', () => {
    expect(parseTimePart('1.5')).toBeNull();
    expect(parseTimePart('-1')).toBeNull();
    expect(parseTimePart('')).toBeNull();
  });
});

describe('calcPace', () => {
  it('10kmを50分なら5分/km・12km/h', () => {
    expect(calcPace('10', '0', '50', '0')).toEqual({
      distanceKm: 10,
      totalSeconds: 3000,
      paceSecondsPerKm: 300,
      speedKmh: 12,
    });
  });
  it('時間（時）を含む計算', () => {
    const result = calcPace('42.195', '3', '30', '0');
    expect(result?.totalSeconds).toBe(12600);
    expect(result?.paceSecondsPerKm).toBeCloseTo(298.6, 1);
  });
  it('距離0・合計時間0は null', () => {
    expect(calcPace('0', '0', '50', '0')).toBeNull();
    expect(calcPace('10', '0', '0', '0')).toBeNull();
  });
  it('分・秒が60以上は null', () => {
    expect(calcPace('10', '0', '60', '0')).toBeNull();
    expect(calcPace('10', '0', '50', '60')).toBeNull();
  });
  it('不正な入力は null', () => {
    expect(calcPace('', '0', '50', '0')).toBeNull();
    expect(calcPace('10', '', '50', '0')).toBeNull();
    expect(calcPace('10', '0', '-1', '0')).toBeNull();
  });
});

describe('format', () => {
  it('ペース表示（四捨五入・繰り上がり）', () => {
    expect(formatPace(300)).toBe(`5'00"/km`);
    expect(formatPace(305.4)).toBe(`5'05"/km`);
    expect(formatPace(359.6)).toBe(`6'00"/km`);
  });
  it('速度・距離表示', () => {
    expect(formatSpeed(12)).toBe('12.00 km/h');
    expect(formatDistance(10)).toBe('10 km');
    expect(formatDistance(42.195)).toBe('42.195 km');
  });
  it('合計時間表示', () => {
    expect(formatDuration(3000)).toBe('50分');
    expect(formatDuration(3661)).toBe('1時間1分1秒');
    expect(formatDuration(3600)).toBe('1時間');
    expect(formatDuration(45)).toBe('45秒');
    expect(formatDuration(0)).toBe('0秒');
  });
  it('5km換算タイム表示（ペース×5、秒は四捨五入）', () => {
    expect(formatFiveKmTime(300)).toBe('25分');
    expect(formatFiveKmTime(305.4)).toBe('25分27秒');
    expect(formatFiveKmTime(720)).toBe('1時間');
    expect(formatFiveKmTime(359.9)).toBe('30分');
    expect(formatFiveKmTime(Number.NaN)).toBe('—');
    expect(formatFiveKmTime(Number.POSITIVE_INFINITY)).toBe('—');
    expect(formatFiveKmTime(-1)).toBe('—');
  });
  it('結果行をコピー用テキストにする', () => {
    expect(
      formatResultText([
        { label: '1kmあたりのペース', value: `5'00"/km` },
        { label: '速度', value: '12.00 km/h' },
      ]),
    ).toBe(`1kmあたりのペース: 5'00"/km\n速度: 12.00 km/h`);
    expect(formatResultText([])).toBe('');
  });
});

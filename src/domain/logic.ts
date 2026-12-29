/**
 * ペースの純粋な計算（spec.md「計算の仕様」参照）。
 * 距離と時間から1kmあたりのペースと速度を出す。
 */

export interface PaceResult {
  distanceKm: number;
  totalSeconds: number;
  paceSecondsPerKm: number;
  speedKmh: number;
}

/** 距離文字列を正の数として解析する。小数可。不正なら null。 */
export function parseDistance(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/** 時間の各要素を非負の整数として解析する。不正なら null。 */
export function parseTimePart(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isSafeInteger(n) ? n : null;
}

/**
 * 距離（km）と時間（時・分・秒）からペースを計算する。
 * 距離が0以下、合計時間が0以下、分・秒が60以上、不正な入力は null。
 */
export function calcPace(
  distance: string,
  hours: string,
  minutes: string,
  seconds: string,
): PaceResult | null {
  const distanceKm = parseDistance(distance);
  const h = parseTimePart(hours);
  const m = parseTimePart(minutes);
  const s = parseTimePart(seconds);
  if (distanceKm === null || h === null || m === null || s === null) return null;
  if (distanceKm <= 0 || m >= 60 || s >= 60) return null;
  const totalSeconds = h * 3600 + m * 60 + s;
  if (totalSeconds <= 0) return null;
  return {
    distanceKm,
    totalSeconds,
    paceSecondsPerKm: totalSeconds / distanceKm,
    speedKmh: distanceKm / (totalSeconds / 3600),
  };
}

/** 秒/km を「5'00"/km」形式に整形する（秒は四捨五入）。 */
export function formatPace(paceSecondsPerKm: number): string {
  const rounded = Math.round(paceSecondsPerKm);
  const minutes = Math.floor(rounded / 60);
  const seconds = rounded % 60;
  return `${minutes}'${String(seconds).padStart(2, '0')}"/km`;
}

/** 速度を「12.00 km/h」形式に整形する。 */
export function formatSpeed(speedKmh: number): string {
  return `${speedKmh.toFixed(2)} km/h`;
}

/** 合計秒を「1時間23分45秒」形式に整形する。0の要素は省く。 */
export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}時間`);
  if (m > 0) parts.push(`${m}分`);
  if (s > 0 || parts.length === 0) parts.push(`${s}秒`);
  return parts.join('');
}

/** 現在のペースで5km走った場合の換算タイムを整形する（秒は四捨五入）。 */
export function formatFiveKmTime(paceSecondsPerKm: number): string {
  if (!Number.isFinite(paceSecondsPerKm) || paceSecondsPerKm < 0) return '—';
  return formatDuration(Math.round(paceSecondsPerKm * 5));
}

/** 距離を「10 km」形式に整形する（末尾の不要な0は落とす）。 */
export function formatDistance(distanceKm: number): string {
  return `${Number(distanceKm.toFixed(3))} km`;
}

/** 結果行をコピー用のテキスト（1行に「ラベル: 値」）に整形する。 */
export function formatResultText(rows: { label: string; value: string }[]): string {
  return rows.map((row) => `${row.label}: ${row.value}`).join('\n');
}

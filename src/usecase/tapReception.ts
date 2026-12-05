/**
 * 演奏やタイミング補正の最後のクリックのあと、タップの受け付けを続ける時間 (ms)。
 * 補正値のぶん遅れたタップと、入力イベントの到着の遅れを取りこぼさないため
 */
export const TAP_RECEPTION_MARGIN_MS = 200;

/** 到着したタップ */
export type ArrivedTap = {
  /** 入力イベントが持つ、タップした時刻 (ms)。`Clock` の時刻とは基準が違う値 */
  readonly timestampMs: number;
  /** 到着した時刻。`Clock` の時刻 (ms) */
  readonly arrivedAtMs: number;
};

/**
 * 入力イベントのタイムスタンプを、`Clock` の時刻にするための差を見積もる
 * @returns 到着の遅れが最も小さいタップの (到着時刻 − タップの時刻)
 * @throws タップが無いとき
 */
export function estimateInputClockOffsetMs(
  taps: readonly ArrivedTap[],
): number {
  if (taps.length === 0) {
    throw new RangeError(
      'タイムスタンプと到着時刻の差を見積もるタップがありません',
    );
  }
  return Math.min(...taps.map(tap => tap.arrivedAtMs - tap.timestampMs));
}

/**
 * タップの時刻を、`Clock` の時刻にする
 * @returns `taps` と同じ並びの、`Clock` の時刻 (ms)
 */
export function convertTapsToClockTimesMs(
  taps: readonly ArrivedTap[],
): readonly number[] {
  if (taps.length === 0) {
    return [];
  }
  const inputClockOffsetMs = estimateInputClockOffsetMs(taps);
  return taps.map(tap => tap.timestampMs + inputClockOffsetMs);
}

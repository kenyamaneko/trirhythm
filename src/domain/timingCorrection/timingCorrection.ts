/** タイミング補正のクリックの BPM */
export const CALIBRATION_BPM = 100;

/** 補正値の計算に使わない、慣らしの拍の数 */
export const WARM_UP_BEAT_COUNT = 4;

/** 慣らしのあとに測る拍の数 */
export const MEASUREMENT_BEAT_COUNT = 16;

/** 各クリックの前後でタップを有効とする範囲 (ms)。ちょうどこの値のズレも有効 */
export const VALID_TAP_RANGE_MS = 100;

/** 補正値を求めるのに必要な有効なタップの数 */
export const MIN_VALID_TAP_COUNT = 8;

const MILLISECONDS_PER_MINUTE = 60000;
const MEDIAN_DIVISOR = 2;

/** タイミング補正の結果 */
export type CorrectionResult =
  | {
      readonly kind: 'measured';
      /** 補正値 (ms)。タップが遅れる傾向は正 */
      readonly correctionOffsetMs: number;
    }
  | {
      /** 有効なタップが `MIN_VALID_TAP_COUNT` 未満で、補正値が求まらない */
      readonly kind: 'insufficientTaps';
    };

/**
 * タイミング補正のクリックの時刻を求める
 * @returns 最初のクリックからの時刻 (ms) の昇順。最初の `WARM_UP_BEAT_COUNT` 個が慣らしのクリック、残りの `MEASUREMENT_BEAT_COUNT` 個が測定のクリック
 */
export function createCalibrationClickTimes(): readonly number[] {
  const beatMs = MILLISECONDS_PER_MINUTE / CALIBRATION_BPM;
  return Array.from(
    { length: WARM_UP_BEAT_COUNT + MEASUREMENT_BEAT_COUNT },
    (_, index) => index * beatMs,
  );
}

function calculateMedian(values: readonly number[]): number {
  const sorted = [...values].sort((left, right) => left - right);
  const upperMiddle = Math.floor(sorted.length / MEDIAN_DIVISOR);
  if (sorted.length % MEDIAN_DIVISOR === 1) {
    return sorted[upperMiddle];
  }
  return (sorted[upperMiddle - 1] + sorted[upperMiddle]) / MEDIAN_DIVISOR;
}

/**
 * タップから補正値を求める
 *
 * 測定のクリックの前後 `VALID_TAP_RANGE_MS` 以内のタップだけを有効とし、そのズレの中央値を補正値とする。慣らしのクリックの近くのタップは使わない
 * @param tapTimesMs 最初のクリックからのタップの時刻 (ms)
 */
export function calculateCorrection(
  tapTimesMs: readonly number[],
): CorrectionResult {
  const measurementClickTimes =
    createCalibrationClickTimes().slice(WARM_UP_BEAT_COUNT);
  const deviations = tapTimesMs.flatMap(tapTimeMs =>
    measurementClickTimes
      .map(clickTimeMs => tapTimeMs - clickTimeMs)
      .filter(deviationMs => Math.abs(deviationMs) <= VALID_TAP_RANGE_MS),
  );
  if (deviations.length < MIN_VALID_TAP_COUNT) {
    return { kind: 'insufficientTaps' };
  }
  return { kind: 'measured', correctionOffsetMs: calculateMedian(deviations) };
}

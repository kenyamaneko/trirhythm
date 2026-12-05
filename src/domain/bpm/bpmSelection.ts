import { PracticePattern } from '../practicePattern/practicePattern';
import {
  BPM_BAND_RANGES,
  BpmBand,
  MIN_BPM,
  assertValidBpm,
  getBpmBandMinBpm,
} from './bpm';

/**
 * 練習パターンで選べる BPM 帯の一覧
 * @returns BPM の小さい順。下限の BPM が練習パターンの BPM の上限を超える帯は含まない
 */
export function listSelectableBpmBands(pattern: PracticePattern): BpmBand[] {
  return BPM_BAND_RANGES.filter(range => range.minBpm <= pattern.maxBpm).map(
    range => range.bpmBand,
  );
}

/**
 * BPM 帯を選んだときの BPM を求める
 * @returns BPM 帯の下限の BPM
 * @throws 練習パターンで選べない BPM 帯のとき
 */
export function selectBpmBand(
  pattern: PracticePattern,
  bpmBand: BpmBand,
): number {
  if (!listSelectableBpmBands(pattern).includes(bpmBand)) {
    throw new RangeError(
      `BPM 帯 ${bpmBand} は練習パターン ${pattern.id} で選べません`,
    );
  }
  return getBpmBandMinBpm(bpmBand);
}

/**
 * 練習パターンを切り替えたときの BPM を求める
 * @returns BPM が練習パターンの上限を超えるときは上限。超えないときは BPM のまま
 */
export function clampBpmToPattern(
  pattern: PracticePattern,
  bpm: number,
): number {
  assertValidBpm(bpm);
  return Math.min(bpm, pattern.maxBpm);
}

/**
 * BPM を 1 上げる
 * @returns 練習パターンの上限のときは上げずに上限のまま
 */
export function increaseBpm(pattern: PracticePattern, bpm: number): number {
  assertValidBpm(bpm);
  return Math.min(bpm + 1, pattern.maxBpm);
}

/**
 * BPM を 1 下げる
 * @returns BPM の下限のときは下げずに下限のまま
 */
export function decreaseBpm(bpm: number): number {
  assertValidBpm(bpm);
  return Math.max(bpm - 1, MIN_BPM);
}

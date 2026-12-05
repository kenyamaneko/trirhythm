import { assertValidBpm } from '../bpm/bpm';
import { BEATS_PER_BAR, Chart, Part, TICKS_PER_BEAT } from './chart';
import { PracticePattern } from './practicePattern';

const MILLISECONDS_PER_MINUTE = 60000;

/** グリッド。タップの正解の時刻。休符の位置も含む */
export type Grid = {
  readonly part: Part;
  /** 演奏の開始 (1 小節目の 1 拍目) からの時刻 (ms) */
  readonly timeMs: number;
  readonly isRest: boolean;
};

/** グリッドの並び。時刻の昇順で、同じ時刻ではイーブン側が先 */
export type Grids = readonly Grid[];

function assertValidBarCount(barCount: number): void {
  if (!Number.isInteger(barCount) || barCount < 1) {
    throw new RangeError(`小節の数 ${barCount} が 1 以上の整数ではありません`);
  }
}

function assertWithinMaxBpm(chart: Chart, bpm: number): void {
  if (bpm > chart.maxBpm) {
    throw new RangeError(
      `BPM ${bpm} は譜面 ${chart.id} の上限 ${chart.maxBpm} を超えています`,
    );
  }
}

function createChartGridsUnsorted(
  chart: Chart,
  bpm: number,
  barCount: number,
): Grid[] {
  const grids: Grid[] = [];
  for (let barIndex = 0; barIndex < barCount; barIndex += 1) {
    for (const note of chart.notes) {
      const ticks =
        (barIndex * BEATS_PER_BAR + note.beat) * TICKS_PER_BEAT +
        note.tickInBeat;
      grids.push({
        part: note.part,
        // BPM 100 のように割り切れる時刻の誤差を避けるため、掛け算を先にする
        timeMs: (ticks * MILLISECONDS_PER_MINUTE) / (bpm * TICKS_PER_BEAT),
        isRest: note.isRest,
      });
    }
  }
  return grids;
}

function sortByTime(grids: Grid[]): Grids {
  return grids.sort((left, right) => left.timeMs - right.timeMs);
}

/**
 * 譜面と BPM から、グリッドを作る
 * @param barCount 繰り返す小節の数。お手本は 1、演奏は `PLAY_BAR_COUNT`
 * @throws BPM が範囲外のとき、BPM が譜面の上限を超えるとき、小節の数が 1 以上の整数でないとき
 */
export function createChartGrids(
  chart: Chart,
  bpm: number,
  barCount: number,
): Grids {
  assertValidBpm(bpm);
  assertWithinMaxBpm(chart, bpm);
  assertValidBarCount(barCount);
  return sortByTime(createChartGridsUnsorted(chart, bpm, barCount));
}

/**
 * 練習パターンと BPM から、グリッドを作る
 * @param barCount 繰り返す小節の数。お手本は 1、演奏は `PLAY_BAR_COUNT`
 * @throws BPM が範囲外のとき、BPM が練習パターンの上限を超えるとき、小節の数が 1 以上の整数でないとき
 */
export function createGrids(
  pattern: PracticePattern,
  bpm: number,
  barCount: number,
): Grids {
  assertValidBpm(bpm);
  if (bpm > pattern.maxBpm) {
    throw new RangeError(
      `BPM ${bpm} は練習パターン ${pattern.id} の上限 ${pattern.maxBpm} を超えています`,
    );
  }
  assertValidBarCount(barCount);
  return sortByTime([
    ...createChartGridsUnsorted(pattern.evenChart, bpm, barCount),
    ...createChartGridsUnsorted(pattern.tripletChart, bpm, barCount),
  ]);
}

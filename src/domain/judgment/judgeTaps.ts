import { Part } from '../practicePattern/chart';
import { Grids, Grid } from '../practicePattern/grid';
import {
  COMPARISON_MARGIN_MS,
  Judgment,
  UNTAPPED_REST_POINTS,
  getJudgmentPoints,
  isWithinTolerance,
  judgeDeviation,
} from './judgment';
import { calculateJudgmentWindows } from './judgmentWindow';

/** タップ */
export type Tap = {
  /** タップしたエリアのパート */
  readonly part: Part;
  /** 演奏の開始からの時刻 (ms)。補正値を引く前の、入力イベントのタイムスタンプから求めた値 */
  readonly timeMs: number;
};

/** 1 つのグリッドの判定の結果 */
export type GridResult = {
  readonly grid: Grid;
  /** 判定したタップの、補正値を引いたあとのズレ (ms)。早いは負、遅いは正。判定ウィンドウ内にタップが無いとき null */
  readonly deviationMs: number | null;
  /**
   * 判定。休符でないときは、タップが無ければ MISS (見逃し)。
   * 休符のときは、タップがあれば MISS (休符でのタップ)、無ければ null
   */
  readonly judgment: Judgment | null;
  /** ポイント。休符でタップが無いときは `UNTAPPED_REST_POINTS` */
  readonly points: number;
};

function findNearestGridIndex(
  grids: Grids,
  tap: Tap,
  correctedTimeMs: number,
): number | null {
  let nearestIndex: number | null = null;
  let nearestDistanceMs = Infinity;
  for (let index = 0; index < grids.length; index += 1) {
    const grid = grids[index];
    const distanceMs = Math.abs(correctedTimeMs - grid.timeMs);
    if (
      grid.part === tap.part &&
      distanceMs < nearestDistanceMs - COMPARISON_MARGIN_MS
    ) {
      nearestIndex = index;
      nearestDistanceMs = distanceMs;
    }
  }
  return nearestIndex;
}

function createResult(grid: Grid, deviationMs: number | null): GridResult {
  if (grid.isRest) {
    const judgment = deviationMs === null ? null : 'MISS';
    return {
      grid,
      deviationMs,
      judgment,
      points:
        judgment === null ? UNTAPPED_REST_POINTS : getJudgmentPoints(judgment),
    };
  }
  const judgment = deviationMs === null ? 'MISS' : judgeDeviation(deviationMs);
  return { grid, deviationMs, judgment, points: getJudgmentPoints(judgment) };
}

/**
 * タップをグリッドに対応づけて判定する
 *
 * 各タップは、補正値を引いた時刻に最も近い、同じパートのグリッドに対応づける。時刻が等しく近いグリッドが複数あるときは、早いほうのグリッドにする。
 * 対応づけたグリッドの判定ウィンドウの外のタップは、何も数えない。同じグリッドに複数のタップが対応づくときは、`taps` の並びで最初のタップだけを判定する
 * @param taps タップ。受け取った順に並べる
 * @param grids グリッド。休符の位置も含め、時刻の昇順に並べる
 * @param correctionOffsetMs 補正値 (ms)。遅れる傾向は正。タップの時刻から引く
 * @returns `grids` と同じ並びの、各グリッドの結果
 */
export function judgeTaps(
  taps: readonly Tap[],
  grids: Grids,
  correctionOffsetMs: number,
): readonly GridResult[] {
  const windows = calculateJudgmentWindows(grids);
  const deviations: (number | null)[] = grids.map(() => null);
  for (const tap of taps) {
    const correctedTimeMs = tap.timeMs - correctionOffsetMs;
    const index = findNearestGridIndex(grids, tap, correctedTimeMs);
    if (index === null || deviations[index] !== null) {
      continue;
    }
    const deviationMs = correctedTimeMs - grids[index].timeMs;
    if (isWithinTolerance(deviationMs, windows[index])) {
      deviations[index] = deviationMs;
    }
  }
  return grids.map((grid, index) => createResult(grid, deviations[index]));
}

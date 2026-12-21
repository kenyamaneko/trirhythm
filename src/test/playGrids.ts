import { expect } from '@jest/globals';
import { GridResult, Tap } from '../domain/judgment/judgeTaps';
import { Judgment } from '../domain/judgment/judgment';
import { Chart, Part } from '../domain/practicePattern/chart';
import {
  Grids,
  createChartGrids,
  createGrids,
} from '../domain/practicePattern/grid';
import { createPracticePattern } from '../domain/practicePattern/practicePattern';
import { CHARTS } from '../domain/practicePattern/practicePatterns';

const BARS_PER_PLAY = 4;
const GRID_TIME_TOLERANCE_MS = 0.001;

const JUDGMENTS_IN_ORDER: readonly Judgment[] = [
  'PERFECT',
  'GREAT',
  'GOOD',
  'BAD',
  'MISS',
];

// 境界の扱いに左右されないため、判定の範囲の中ほどのズレにする
const DEVIATION_MS_OF_JUDGMENT: Readonly<Record<Judgment, number | null>> = {
  PERFECT: 0,
  GREAT: 40,
  GOOD: 60,
  BAD: 80,
  MISS: null,
};

/** 判定ごとのグリッドの数 */
export type JudgmentCounts = Readonly<Record<Judgment, number>>;

function findChartByName(name: string): Chart {
  const charts = CHARTS.filter(chart => chart.name === name);
  expect(charts).toHaveLength(1);
  return charts[0];
}

/** 画面に表示される名前が `chartName` の譜面を、演奏の小節数ぶん繰り返した、グリッドを作る */
export function createGridsOfChart(chartName: string, bpm: number): Grids {
  return createChartGrids(findChartByName(chartName), bpm, BARS_PER_PLAY);
}

/** イーブン側の譜面と 3連側の譜面を組み合わせた演奏の、グリッドを作る */
export function createGridsOfPracticePattern(
  evenChartName: string,
  tripletChartName: string,
  bpm: number,
): Grids {
  const practicePattern = createPracticePattern(
    findChartByName(evenChartName),
    findChartByName(tripletChartName),
  );
  return createGrids(practicePattern, bpm, BARS_PER_PLAY);
}

/** `part` の休符でないグリッドが `counts` の判定になるタップを作る。MISS のグリッドにはタップしない */
export function createNonRestTaps(
  grids: Grids,
  part: Part,
  counts: JudgmentCounts,
): Tap[] {
  const judgments = JUDGMENTS_IN_ORDER.flatMap(judgment =>
    Array<Judgment>(counts[judgment]).fill(judgment),
  );
  const nonRestGrids = grids.filter(grid => grid.part === part && !grid.isRest);
  expect(judgments).toHaveLength(nonRestGrids.length);
  return nonRestGrids.flatMap((grid, index) => {
    const deviationMs = DEVIATION_MS_OF_JUDGMENT[judgments[index]];
    return deviationMs === null
      ? []
      : [{ part, timeMs: grid.timeMs + deviationMs }];
  });
}

/** `part` の、すべての休符のグリッドに、ズレ 0 ms でタップを作る */
export function createRestTaps(grids: Grids, part: Part): Tap[] {
  return grids
    .filter(grid => grid.part === part && grid.isRest)
    .map(grid => ({ part, timeMs: grid.timeMs }));
}

/** タップを、時刻の早い順に並べる */
export function sortTapsByTime(taps: readonly Tap[]): Tap[] {
  return [...taps].sort((left, right) => left.timeMs - right.timeMs);
}

/** 演奏開始から `timeMs` の、`part` のグリッドの結果を取り出す */
export function findGridResult(
  results: readonly GridResult[],
  part: Part,
  timeMs: number,
): GridResult {
  const matched = results.filter(
    result =>
      result.grid.part === part &&
      Math.abs(result.grid.timeMs - timeMs) < GRID_TIME_TOLERANCE_MS,
  );
  expect(matched).toHaveLength(1);
  return matched[0];
}

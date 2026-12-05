import chartDefinitions from './chartDefinitions.json';
import { Chart, ChartId } from './chart';
import {
  PracticePattern,
  PracticePatternId,
  createPracticePattern,
} from './practicePattern';
import { parseCharts } from './parseCharts';

/** 選べる譜面の一覧。メニューに表示する順 */
export const CHARTS: readonly Chart[] = parseCharts(chartDefinitions);

/** イーブン側の譜面の一覧 */
export const EVEN_CHARTS: readonly Chart[] = CHARTS.filter(
  chart => chart.part === 'evenPart',
);

/** 3連側の譜面の一覧 */
export const TRIPLET_CHARTS: readonly Chart[] = CHARTS.filter(
  chart => chart.part === 'tripletPart',
);

/** 選べる練習パターンの一覧。イーブン側の譜面と 3連側の譜面を、自由に組み合わせたもの */
export const PRACTICE_PATTERNS: readonly PracticePattern[] =
  EVEN_CHARTS.flatMap(evenChart =>
    TRIPLET_CHARTS.map(tripletChart =>
      createPracticePattern(evenChart, tripletChart),
    ),
  );

/**
 * 識別子から譜面を取り出す
 * @throws 識別子の譜面が無いとき
 */
export function getChart(id: ChartId): Chart {
  const chart = CHARTS.find(candidate => candidate.id === id);
  if (chart === undefined) {
    throw new Error(`譜面 ${id} はありません`);
  }
  return chart;
}

/**
 * 識別子から練習パターンを取り出す
 * @throws 識別子の練習パターンが無いとき
 */
export function getPracticePattern(id: PracticePatternId): PracticePattern {
  const pattern = PRACTICE_PATTERNS.find(candidate => candidate.id === id);
  if (pattern === undefined) {
    throw new Error(`練習パターン ${id} はありません`);
  }
  return pattern;
}

/**
 * イーブン側の譜面と 3連側の譜面から、練習パターンを取り出す
 * @throws 譜面の組の練習パターンが無いとき
 */
export function findPracticePattern(
  evenChartId: ChartId,
  tripletChartId: ChartId,
): PracticePattern {
  const pattern = PRACTICE_PATTERNS.find(
    candidate =>
      candidate.evenChart.id === evenChartId &&
      candidate.tripletChart.id === tripletChartId,
  );
  if (pattern === undefined) {
    throw new Error(
      `イーブン側の譜面 ${evenChartId} と 3連側の譜面 ${tripletChartId} の練習パターンはありません`,
    );
  }
  return pattern;
}

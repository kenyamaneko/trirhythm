import { Chart } from './chart';

/** 練習パターンを区別する識別子 */
export type PracticePatternId = string;

/** 練習パターン。イーブン側の譜面と 3 連側の譜面の組 */
export type PracticePattern = {
  readonly id: PracticePatternId;
  readonly evenChart: Chart;
  readonly tripletChart: Chart;
  /** この練習パターンで選べる BPM の上限。2 つの譜面の上限のうち低いほう */
  readonly maxBpm: number;
};

/**
 * イーブン側の譜面と 3 連側の譜面から、練習パターンを作る
 * @throws 譜面のパートが、渡した位置のパートと違うとき
 */
export function createPracticePattern(
  evenChart: Chart,
  tripletChart: Chart,
): PracticePattern {
  if (evenChart.part !== 'evenPart') {
    throw new Error(`譜面 ${evenChart.id} はイーブン側の譜面ではありません`);
  }
  if (tripletChart.part !== 'tripletPart') {
    throw new Error(`譜面 ${tripletChart.id} は 3連側の譜面ではありません`);
  }
  return {
    id: `${evenChart.id}+${tripletChart.id}`,
    evenChart,
    tripletChart,
    maxBpm: Math.min(evenChart.maxBpm, tripletChart.maxBpm),
  };
}

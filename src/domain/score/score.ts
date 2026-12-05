import { GridResult } from '../judgment/judgeTaps';
import { Part } from '../practicePattern/chart';

/**
 * 1 つのパートのスコアを求める
 * @returns 100 点満点のスコア。パートの各グリッドのポイントの平均。休符の位置も含める
 * @throws パートのグリッドが無いとき
 */
export function calculatePartScore(
  results: readonly GridResult[],
  part: Part,
): number {
  const partResults = results.filter(result => result.grid.part === part);
  if (partResults.length === 0) {
    throw new Error(`パート ${part} のグリッドがありません`);
  }
  const totalPoints = partResults.reduce(
    (sum, result) => sum + result.points,
    0,
  );
  return totalPoints / partResults.length;
}

/**
 * 総合スコアを求める
 * @param evenScore イーブン側のスコア (100 点満点)
 * @param tripletScore 3連側のスコア (100 点満点)
 * @returns 100 点満点の、両側のスコアの単純平均
 */
export function calculateTotalScore(
  evenScore: number,
  tripletScore: number,
): number {
  return (evenScore + tripletScore) / 2;
}

import { Part } from '../practicePattern/chart';
import { Judgment } from './judgment';
import { GridResult } from './judgeTaps';

/** 1 つのパートの判定数 */
export type JudgmentSummary = {
  /** 判定ごとの数。MISS は、見逃しと休符でのタップの合計。休符でタップが無かったグリッドは、どの判定にも数えない */
  readonly judgmentCounts: Readonly<Record<Judgment, number>>;
  /** 見逃し (休符でないグリッドで、判定ウィンドウ内にタップが無かった数) */
  readonly missedNoteCount: number;
  /** 休符でのタップ (休符の判定ウィンドウ内にタップがあった休符の数) */
  readonly restTapCount: number;
};

/** 1 つのパートの判定数を数える */
export function summarizeJudgments(
  results: readonly GridResult[],
  part: Part,
): JudgmentSummary {
  const partResults = results.filter(result => result.grid.part === part);
  const judgmentCounts: Record<Judgment, number> = {
    PERFECT: 0,
    GREAT: 0,
    GOOD: 0,
    BAD: 0,
    MISS: 0,
  };
  for (const result of partResults) {
    if (result.judgment !== null) {
      judgmentCounts[result.judgment] += 1;
    }
  }
  return {
    judgmentCounts,
    missedNoteCount: partResults.filter(
      result => !result.grid.isRest && result.deviationMs === null,
    ).length,
    restTapCount: partResults.filter(
      result => result.grid.isRest && result.deviationMs !== null,
    ).length,
  };
}

import {
  PadAssignment,
  getPositionOfPart,
} from '../domain/padAssignment/padAssignment';
import { Part } from '../domain/practicePattern/chart';
import { Judgment, JUDGMENTS } from '../domain/judgment/judgment';
import { PadPosition } from '../domain/padAssignment/padAssignment';
import { assertNever } from '../utils/assertNever';

const SCORE_FRACTION_DIGITS = 2;

/** パートの表示名 */
export function formatPartName(part: Part): string {
  switch (part) {
    case 'evenPart':
      return 'イーブン';
    case 'tripletPart':
      return '3連';
    default:
      return assertNever(part);
  }
}

/** 位置の表示名 */
export function formatPadPosition(position: PadPosition): string {
  switch (position) {
    case 'left':
      return '左';
    case 'right':
      return '右';
    default:
      return assertNever(position);
  }
}

/** パートと、現在の割り当てでの位置の表示。例: 3連（左） */
export function formatPartWithPosition(
  part: Part,
  padAssignment: PadAssignment,
): string {
  return `${formatPartName(part)}（${formatPadPosition(
    getPositionOfPart(padAssignment, part),
  )}）`;
}

/** 小数点以下 2 桁のスコアの表示 */
export function formatScore(score: number): string {
  return score.toFixed(SCORE_FRACTION_DIGITS);
}

/** 判定数の表示。例: PERFECT 10・GREAT 3・GOOD 2・BAD 1・MISS 0 */
export function formatJudgmentCounts(
  judgmentCounts: Readonly<Record<Judgment, number>>,
): string {
  return JUDGMENTS.map(
    judgment => `${judgment} ${judgmentCounts[judgment]}`,
  ).join('・');
}

/** 補正値の表示。ミリ秒の整数に四捨五入し、遅れる傾向を + にする。例: +24 ms */
export function formatCorrectionOffset(correctionOffsetMs: number): string {
  const rounded = Math.round(correctionOffsetMs);
  return `${rounded >= 0 ? '+' : ''}${rounded} ms`;
}

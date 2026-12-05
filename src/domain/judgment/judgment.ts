/** 判定。ポイントの高い順 */
export const JUDGMENTS = ['PERFECT', 'GREAT', 'GOOD', 'BAD', 'MISS'] as const;

export type Judgment = (typeof JUDGMENTS)[number];

/** ズレから決まる判定。MISS を含まない */
export type DeviationJudgment = Exclude<Judgment, 'MISS'>;

/** 判定ごとの、ズレの絶対値の上限 (ms)。実機で調整するため、判定幅はここだけに定義する */
export const JUDGMENT_TOLERANCES_MS: Readonly<
  Record<DeviationJudgment, number>
> = {
  PERFECT: 30,
  GREAT: 50,
  GOOD: 70,
  BAD: 90,
};

/** 判定ウィンドウの上限 (ms)。ズレの絶対値がこれを超えるタップは判定しない */
export const MAX_JUDGMENT_WINDOW_MS = JUDGMENT_TOLERANCES_MS.BAD;

/** 判定ごとのポイント */
export const JUDGMENT_POINTS: Readonly<Record<Judgment, number>> = {
  PERFECT: 100,
  GREAT: 70,
  GOOD: 40,
  BAD: 20,
  MISS: 0,
};

/** 休符の位置に、タップが無かったときのポイント */
export const UNTAPPED_REST_POINTS = 100;

/** 時刻の比較で、小数の計算誤差を同じ値として扱う幅 (ms) */
export const COMPARISON_MARGIN_MS = 1e-6;

const DEVIATION_JUDGMENTS: readonly DeviationJudgment[] = [
  'PERFECT',
  'GREAT',
  'GOOD',
  'BAD',
];

/**
 * ズレの絶対値が、上限以内かを調べる
 * @param deviationMs ズレ (ms)。早いは負、遅いは正
 * @param toleranceMs 上限 (ms)。ちょうど上限のズレは以内とする
 */
export function isWithinTolerance(
  deviationMs: number,
  toleranceMs: number,
): boolean {
  // BPM から計算した時刻の小数の誤差で、上限ちょうどのズレが超過と判定されないようにするため、わずかな余裕を持たせる
  return Math.abs(deviationMs) <= toleranceMs + COMPARISON_MARGIN_MS;
}

/**
 * ズレに応じた判定を求める
 * @param deviationMs 補正値を引いたあとのズレ (ms)。早いは負、遅いは正
 * @returns PERFECT・GREAT・GOOD・BAD のどれか
 * @throws ズレの絶対値が `MAX_JUDGMENT_WINDOW_MS` を超えるとき。判定ウィンドウの外のタップは判定しないため
 */
export function judgeDeviation(deviationMs: number): DeviationJudgment {
  const judgment = DEVIATION_JUDGMENTS.find(candidate =>
    isWithinTolerance(deviationMs, JUDGMENT_TOLERANCES_MS[candidate]),
  );
  if (judgment === undefined) {
    throw new RangeError(
      `ズレ ${deviationMs}ms は判定ウィンドウの上限 ${MAX_JUDGMENT_WINDOW_MS}ms を超えています`,
    );
  }
  return judgment;
}

/** 判定のポイントを求める */
export function getJudgmentPoints(judgment: Judgment): number {
  return JUDGMENT_POINTS[judgment];
}

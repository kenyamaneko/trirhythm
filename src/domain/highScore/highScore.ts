import { BpmBand, findBpmBand } from '../bpm/bpm';
import { PracticePatternId } from '../practicePattern/practicePattern';

const SCORE_DECIMAL_SCALE = 100;

/** ハイスコアの記録 */
export type HighScoreRecord = {
  /** 総合スコア。小数点以下 2 桁に丸めた値 */
  readonly totalScore: number;
  /** 達成時の BPM */
  readonly bpm: number;
};

/** 練習パターンと BPM 帯ごとのハイスコア。記録が無い組み合わせは持たない */
export type HighScores = Readonly<
  Record<PracticePatternId, Readonly<Partial<Record<BpmBand, HighScoreRecord>>>>
>;

/** 記録が 1 つも無いハイスコア */
export const EMPTY_HIGH_SCORES: HighScores = {};

/** 練習パターンと BPM 帯のハイスコアを取り出す。記録が無いときは null */
export function findHighScore(
  highScores: HighScores,
  practicePatternId: PracticePatternId,
  bpmBand: BpmBand,
): HighScoreRecord | null {
  return highScores[practicePatternId]?.[bpmBand] ?? null;
}

/** 総合スコアを、ハイスコアの比較と保存に使う小数点以下 2 桁に丸める */
export function roundTotalScore(totalScore: number): number {
  return Math.round(totalScore * SCORE_DECIMAL_SCALE) / SCORE_DECIMAL_SCALE;
}

/** 演奏の結果をハイスコアに記録した結果 */
export type RecordedHighScores = {
  /** 記録後のハイスコア。元のハイスコアは書き換えない */
  readonly highScores: HighScores;
  /** ハイスコアを更新したか。記録が無かったところへの最初の演奏も更新とする */
  readonly isUpdated: boolean;
};

/**
 * 演奏の総合スコアを、演奏した BPM の BPM 帯のハイスコアに記録する
 * @param bpm 演奏した BPM
 * @param totalScore 総合スコア (100 点満点)
 * @returns 記録が無いとき、または小数点以下 2 桁で比べて記録より高いときに更新する。同点は更新しない
 * @throws BPM が範囲外のとき
 */
export function recordHighScore(
  highScores: HighScores,
  practicePatternId: PracticePatternId,
  bpm: number,
  totalScore: number,
): RecordedHighScores {
  const bpmBand = findBpmBand(bpm);
  const roundedScore = roundTotalScore(totalScore);
  const current = findHighScore(highScores, practicePatternId, bpmBand);
  if (current !== null && roundedScore <= current.totalScore) {
    return { highScores, isUpdated: false };
  }
  return {
    highScores: {
      ...highScores,
      [practicePatternId]: {
        ...highScores[practicePatternId],
        [bpmBand]: { totalScore: roundedScore, bpm },
      },
    },
    isUpdated: true,
  };
}

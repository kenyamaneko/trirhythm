import { HighScores } from '../domain/highScore/highScore';

/** 保存したデータが壊れていて、読み取れないときのエラー */
export class CorruptedSavedDataError extends Error {
  constructor(readonly key: string, message: string) {
    super(message);
    this.name = 'CorruptedSavedDataError';
  }
}

/** 補正値の保存先。端末内に保存する */
export interface CorrectionOffsetStore {
  /**
   * @returns 保存した補正値 (ms)。保存していないとき null
   * @throws CorruptedSavedDataError 保存した値が壊れているとき
   */
  loadCorrectionOffset(): Promise<number | null>;
  saveCorrectionOffset(correctionOffsetMs: number): Promise<void>;
}

/** ハイスコアの保存先。端末内に保存する */
export interface HighScoreStore {
  /**
   * @returns 保存したハイスコア。保存していないとき記録が 1 つも無いハイスコア
   * @throws CorruptedSavedDataError 保存した値が壊れているとき
   */
  loadHighScores(): Promise<HighScores>;
  saveHighScores(highScores: HighScores): Promise<void>;
}

/** アプリ内音量の保存先。端末内に保存する */
export interface VolumeStore {
  /**
   * @returns 保存した音量 (0 以上 100 以下の割合)。保存していないとき null
   * @throws CorruptedSavedDataError 保存した値が壊れているとき
   */
  loadVolumePercent(): Promise<number | null>;
  saveVolumePercent(volumePercent: number): Promise<void>;
}

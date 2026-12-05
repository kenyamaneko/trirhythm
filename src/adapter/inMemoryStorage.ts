import { EMPTY_HIGH_SCORES, HighScores } from '../domain/highScore/highScore';
import {
  CorrectionOffsetStore,
  HighScoreStore,
  VolumeStore,
} from '../port/storage';

/** メモリ上に保存する。アプリを終了すると消える */
export class InMemoryStorage
  implements CorrectionOffsetStore, HighScoreStore, VolumeStore
{
  private correctionOffsetMs: number | null = null;
  private highScores: HighScores = EMPTY_HIGH_SCORES;
  private volumePercent: number | null = null;

  async loadCorrectionOffset(): Promise<number | null> {
    return this.correctionOffsetMs;
  }

  async saveCorrectionOffset(correctionOffsetMs: number): Promise<void> {
    this.correctionOffsetMs = correctionOffsetMs;
  }

  async loadHighScores(): Promise<HighScores> {
    return this.highScores;
  }

  async saveHighScores(highScores: HighScores): Promise<void> {
    this.highScores = highScores;
  }

  async loadVolumePercent(): Promise<number | null> {
    return this.volumePercent;
  }

  async saveVolumePercent(volumePercent: number): Promise<void> {
    this.volumePercent = volumePercent;
  }
}

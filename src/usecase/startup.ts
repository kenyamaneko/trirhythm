import { HighScores } from '../domain/highScore/highScore';
import { VolumeController } from '../port/audio';
import {
  CorrectionOffsetStore,
  HighScoreStore,
  VolumeStore,
} from '../port/storage';
import { INITIAL_VOLUME_PERCENT } from './settings';

/** 起動時に端末から読み込むデータ */
export type StartupData = {
  /** 保存した補正値 (ms)。初回起動で保存していないとき null */
  readonly correctionOffsetMs: number | null;
  readonly highScores: HighScores;
  readonly volumePercent: number;
};

/** 起動時に読み込むデータの保存先 */
export type StartupPorts = {
  readonly correctionOffsetStore: CorrectionOffsetStore;
  readonly highScoreStore: HighScoreStore;
  readonly volumeStore: VolumeStore;
  readonly volumeController: VolumeController;
};

/** 保存したデータを読み込み、音量を音に反映する。保存していない音量は初期値にする */
export async function loadStartupData(
  ports: StartupPorts,
): Promise<StartupData> {
  const [correctionOffsetMs, highScores, savedVolumePercent] =
    await Promise.all([
      ports.correctionOffsetStore.loadCorrectionOffset(),
      ports.highScoreStore.loadHighScores(),
      ports.volumeStore.loadVolumePercent(),
    ]);
  const volumePercent = savedVolumePercent ?? INITIAL_VOLUME_PERCENT;
  ports.volumeController.setVolume(volumePercent);
  return {
    correctionOffsetMs,
    highScores,
    volumePercent,
  };
}

import { VolumeController } from '../port/audio';
import { VolumeStore } from '../port/storage';

/** アプリ内音量の下限と上限 (割合) */
export const MIN_VOLUME_PERCENT = 0;
export const MAX_VOLUME_PERCENT = 100;

/** 音量を保存していないときの音量 */
export const INITIAL_VOLUME_PERCENT = MAX_VOLUME_PERCENT;

/**
 * アプリ内音量を変えて保存する
 * @throws 音量が 0 以上 100 以下の整数でないとき
 */
export async function changeVolume(
  ports: { volumeStore: VolumeStore; volumeController: VolumeController },
  volumePercent: number,
): Promise<void> {
  if (
    !Number.isInteger(volumePercent) ||
    volumePercent < MIN_VOLUME_PERCENT ||
    volumePercent > MAX_VOLUME_PERCENT
  ) {
    throw new RangeError(
      `音量 ${volumePercent} は ${MIN_VOLUME_PERCENT} 以上 ${MAX_VOLUME_PERCENT} 以下の整数ではありません`,
    );
  }
  ports.volumeController.setVolume(volumePercent);
  await ports.volumeStore.saveVolumePercent(volumePercent);
}

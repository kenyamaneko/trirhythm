import { EMPTY_HIGH_SCORES, HighScores } from '../domain/highScore/highScore';
import {
  CorrectionOffsetStore,
  CorruptedSavedDataError,
  HighScoreStore,
  VolumeStore,
} from '../port/storage';

async function loadOrInitial<T>(
  load: () => Promise<T>,
  initialValue: T,
): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof CorruptedSavedDataError) {
      console.warn('保存した値が壊れているため、初期値にします', {
        key: error.key,
        error,
      });
      return initialValue;
    }
    throw error;
  }
}

/** 保存した補正値 (ms) を読む。保存していないときと、壊れていて読み取れないとき null */
export function loadCorrectionOffsetOrInitial(
  store: CorrectionOffsetStore,
): Promise<number | null> {
  return loadOrInitial(() => store.loadCorrectionOffset(), null);
}

/** 保存したハイスコアを読む。保存していないときと、壊れていて読み取れないとき、記録が 1 つも無いハイスコア */
export function loadHighScoresOrInitial(
  store: HighScoreStore,
): Promise<HighScores> {
  return loadOrInitial(() => store.loadHighScores(), EMPTY_HIGH_SCORES);
}

/** 保存した音量を読む。保存していないときと、壊れていて読み取れないとき null */
export function loadVolumePercentOrInitial(
  store: VolumeStore,
): Promise<number | null> {
  return loadOrInitial(() => store.loadVolumePercent(), null);
}

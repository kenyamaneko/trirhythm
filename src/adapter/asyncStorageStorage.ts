import AsyncStorage from '@react-native-async-storage/async-storage';
import { BPM_BAND_RANGES } from '../domain/bpm/bpm';
import { EMPTY_HIGH_SCORES, HighScores } from '../domain/highScore/highScore';
import { PRACTICE_PATTERNS } from '../domain/practicePattern/practicePatterns';
import {
  CorrectionOffsetStore,
  CorruptedSavedDataError,
  HighScoreStore,
  VolumeStore,
} from '../port/storage';

const KEYS = {
  correctionOffset: 'trirhythm.correctionOffsetMs',
  highScores: 'trirhythm.highScores',
  volume: 'trirhythm.volumePercent',
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseNumber(key: string, raw: string): number {
  const value = Number(raw);
  if (raw.trim() === '' || !Number.isFinite(value)) {
    throw new CorruptedSavedDataError(
      key,
      `保存した値 ${key} が数ではありません`,
    );
  }
  return value;
}

function parseHighScores(raw: string): HighScores {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    throw new CorruptedSavedDataError(
      KEYS.highScores,
      `保存したハイスコアが JSON として読めません: ${String(error)}`,
    );
  }
  if (!isRecord(json)) {
    throw new CorruptedSavedDataError(
      KEYS.highScores,
      '保存したハイスコアがオブジェクトではありません',
    );
  }
  const patternIds = PRACTICE_PATTERNS.map(pattern => pattern.id) as string[];
  const bpmBands = BPM_BAND_RANGES.map(range => range.bpmBand) as string[];
  for (const [patternId, bands] of Object.entries(json)) {
    if (!patternIds.includes(patternId) || !isRecord(bands)) {
      throw new CorruptedSavedDataError(
        KEYS.highScores,
        `保存したハイスコアの練習パターン ${patternId} が不正です`,
      );
    }
    for (const [bpmBand, record] of Object.entries(bands)) {
      if (
        !bpmBands.includes(bpmBand) ||
        !isRecord(record) ||
        typeof record.totalScore !== 'number' ||
        !Number.isFinite(record.totalScore) ||
        typeof record.bpm !== 'number' ||
        !Number.isFinite(record.bpm)
      ) {
        throw new CorruptedSavedDataError(
          KEYS.highScores,
          `保存したハイスコアの ${patternId} の ${bpmBand} が不正です`,
        );
      }
    }
  }
  return json as unknown as HighScores;
}

/** 端末内の永続ストレージに保存する */
export class AsyncStorageStorage
  implements CorrectionOffsetStore, HighScoreStore, VolumeStore
{
  async loadCorrectionOffset(): Promise<number | null> {
    const raw = await AsyncStorage.getItem(KEYS.correctionOffset);
    return raw === null ? null : parseNumber(KEYS.correctionOffset, raw);
  }

  async saveCorrectionOffset(correctionOffsetMs: number): Promise<void> {
    await AsyncStorage.setItem(
      KEYS.correctionOffset,
      String(correctionOffsetMs),
    );
  }

  async loadHighScores(): Promise<HighScores> {
    const raw = await AsyncStorage.getItem(KEYS.highScores);
    return raw === null ? EMPTY_HIGH_SCORES : parseHighScores(raw);
  }

  async saveHighScores(highScores: HighScores): Promise<void> {
    await AsyncStorage.setItem(KEYS.highScores, JSON.stringify(highScores));
  }

  async loadVolumePercent(): Promise<number | null> {
    const raw = await AsyncStorage.getItem(KEYS.volume);
    return raw === null ? null : parseNumber(KEYS.volume, raw);
  }

  async saveVolumePercent(volumePercent: number): Promise<void> {
    await AsyncStorage.setItem(KEYS.volume, String(volumePercent));
  }
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import { defineCase } from '../test/defineCase';
import { AsyncStorageStorage } from './asyncStorageStorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest'),
);

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('[本体:ハイスコア]ハイスコアの保存と取得', () => {
  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'ハイスコア 94.49 点（BPM 92）を、イーブン側が 4分音符、3連側が 1拍3連の練習パターンの BPM帯 Moderato に保存する',
            'ハイスコアを取得する',
          ],
          Then: '取得したハイスコアは 94.49 点（BPM 92）になる',
        },
      ],
    },
    async () => {
      const storage = new AsyncStorageStorage();

      await storage.saveHighScores({
        'quarterNote+oneBeatTriplet': {
          '90-119': { totalScore: 94.49, bpm: 92 },
        },
      });
      const loaded = await storage.loadHighScores();

      expect(loaded).toEqual({
        'quarterNote+oneBeatTriplet': {
          '90-119': { totalScore: 94.49, bpm: 92 },
        },
      });
    },
  );

  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '正常系',
      観点: ['件数・有無'],
      steps: [
        {
          Given: 'ハイスコアが保存されていないとき',
          When: ['ハイスコアを取得する'],
          Then: 'ハイスコアは、記録が 1 つも無い状態になる',
        },
      ],
    },
    async () => {
      const storage = new AsyncStorageStorage();

      const loaded = await storage.loadHighScores();

      expect(loaded).toEqual({});
    },
  );

  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          Given: '保存されたハイスコアが、記録として読めない内容のとき',
          When: ['ハイスコアを取得する'],
          Then: 'ハイスコアの取得は、保存されたハイスコアが読めないことを示す失敗になる',
        },
        {
          When: [
            'ハイスコア 94.49 点（BPM 92）を、イーブン側が 4分音符、3連側が 1拍3連の練習パターンの BPM帯 Moderato に保存する',
            'ハイスコアを取得する',
          ],
          Then: '取得したハイスコアは 94.49 点（BPM 92）になる',
        },
      ],
    },
    async () => {
      await AsyncStorage.setItem('trirhythm.highScores', '[]');
      const storage = new AsyncStorageStorage();

      await expect(storage.loadHighScores()).rejects.toThrow(
        '保存したハイスコアがオブジェクトではありません',
      );

      await storage.saveHighScores({
        'quarterNote+oneBeatTriplet': {
          '90-119': { totalScore: 94.49, bpm: 92 },
        },
      });
      const loaded = await storage.loadHighScores();

      expect(loaded).toEqual({
        'quarterNote+oneBeatTriplet': {
          '90-119': { totalScore: 94.49, bpm: 92 },
        },
      });
    },
  );
});

describe('[本体:タイミング補正]補正値の保存と取得', () => {
  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['補正値 +24 ms を保存する', '補正値を取得する'],
          Then: '取得した補正値は +24 ms になる',
        },
      ],
    },
    async () => {
      const storage = new AsyncStorageStorage();

      await storage.saveCorrectionOffset(24);
      const loaded = await storage.loadCorrectionOffset();

      expect(loaded).toBe(24);
    },
  );

  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '正常系',
      観点: ['件数・有無'],
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: ['補正値を取得する'],
          Then: '補正値は無い',
        },
      ],
    },
    async () => {
      const storage = new AsyncStorageStorage();

      const loaded = await storage.loadCorrectionOffset();

      expect(loaded).toBeNull();
    },
  );

  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          Given: '保存された補正値が数ではないとき',
          When: ['補正値を取得する'],
          Then: '補正値の取得は、保存された補正値が数ではないことを示す失敗になる',
        },
        {
          When: ['補正値 +24 ms を保存する', '補正値を取得する'],
          Then: '取得した補正値は +24 ms になる',
        },
      ],
    },
    async () => {
      await AsyncStorage.setItem('trirhythm.correctionOffsetMs', 'abc');
      const storage = new AsyncStorageStorage();

      await expect(storage.loadCorrectionOffset()).rejects.toThrow(
        '保存した値 trirhythm.correctionOffsetMs が数ではありません',
      );

      await storage.saveCorrectionOffset(24);
      const loaded = await storage.loadCorrectionOffset();

      expect(loaded).toBe(24);
    },
  );
});

describe('[共通:設定]音量の保存と取得', () => {
  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['音量 50% を保存する', '音量を取得する'],
          Then: '取得した音量は 50% になる',
        },
      ],
    },
    async () => {
      const storage = new AsyncStorageStorage();

      await storage.saveVolumePercent(50);
      const loaded = await storage.loadVolumePercent();

      expect(loaded).toBe(50);
    },
  );

  defineCase(
    {
      種別: 'インフラ結合テスト',
      正常異常: '正常系',
      観点: ['件数・有無'],
      steps: [
        {
          Given: '音量が保存されていないとき',
          When: ['音量を取得する'],
          Then: '音量は無い',
        },
      ],
    },
    async () => {
      const storage = new AsyncStorageStorage();

      const loaded = await storage.loadVolumePercent();

      expect(loaded).toBeNull();
    },
  );
});

import { defineCase } from '../../test/defineCase';
import { calculateCorrection } from './timingCorrection';

const CLICK_INTERVAL_MS = 600;
const WARM_UP_CLICK_COUNT = 4;

function warmUpTaps(deviationsMs: readonly number[]): number[] {
  return deviationsMs.map(
    (deviationMs, index) => index * CLICK_INTERVAL_MS + deviationMs,
  );
}

function measurementTaps(deviationsMs: readonly number[]): number[] {
  return deviationsMs.map(
    (deviationMs, index) =>
      (WARM_UP_CLICK_COUNT + index) * CLICK_INTERVAL_MS + deviationMs,
  );
}

function times(deviationMs: number, count: number): number[] {
  return Array<number>(count).fill(deviationMs);
}

describe('[本体:タイミング補正]補正値の計算', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            '慣らしの4拍のズレが +100・+80・+60・+40ms、測定の16拍のズレが +10・+14・+18・+20・+22・+23・+24・+24・+24・+25・+26・+28・+30・+32・+34・+38ms のタップから、補正値を求める',
          ],
          Then: '補正値は +24ms になる',
        },
      ],
    },
    () => {
      const taps = [
        ...warmUpTaps([100, 80, 60, 40]),
        ...measurementTaps([
          10, 14, 18, 20, 22, 23, 24, 24, 24, 25, 26, 28, 30, 32, 34, 38,
        ]),
      ];
      expect(calculateCorrection(taps)).toEqual({
        kind: 'measured',
        correctionOffsetMs: 24,
      });
    },
  );
});

describe('[本体:タイミング補正]測定の成立', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: [
            '測定の16拍のうち、8拍だけをズレ +24ms でタップしたタップから、補正値を求める',
          ],
          Then: '補正値は +24ms になる',
        },
      ],
    },
    () => {
      expect(calculateCorrection(measurementTaps(times(24, 8)))).toEqual({
        kind: 'measured',
        correctionOffsetMs: 24,
      });
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '異常系',
      観点: ['境界値'],
      steps: [
        {
          When: [
            '測定の16拍のうち、7拍だけをズレ +24ms でタップしたタップから、補正値を求める',
          ],
          Then: '測り直しになる',
        },
      ],
    },
    () => {
      expect(calculateCorrection(measurementTaps(times(24, 7)))).toEqual({
        kind: 'insufficientTaps',
      });
    },
  );
});

describe('[本体:タイミング補正]有効なタップの範囲', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: [
            '測定の16拍のうち、8拍をズレ +100ms、8拍をズレ +101ms でタップしたタップから、補正値を求める',
          ],
          Then: '補正値は +100ms になる',
        },
      ],
    },
    () => {
      const taps = measurementTaps([...times(100, 8), ...times(101, 8)]);
      expect(calculateCorrection(taps)).toEqual({
        kind: 'measured',
        correctionOffsetMs: 100,
      });
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '異常系',
      観点: ['境界値'],
      steps: [
        {
          When: [
            '測定の16拍のうち、7拍をズレ +100ms、9拍をズレ +101ms でタップしたタップから、補正値を求める',
          ],
          Then: '測り直しになる',
        },
      ],
    },
    () => {
      const taps = measurementTaps([...times(100, 7), ...times(101, 9)]);
      expect(calculateCorrection(taps)).toEqual({ kind: 'insufficientTaps' });
    },
  );
});

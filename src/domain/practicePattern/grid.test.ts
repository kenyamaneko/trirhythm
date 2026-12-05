import { defineCase } from '../../test/defineCase';
import { PLAY_BAR_COUNT } from './chart';
import { createChartGrids, createGrids } from './grid';
import { findPracticePattern, getChart } from './practicePatterns';

function chartTimes(
  chartId: string,
  bpm: number,
  filter: (grid: { isRest: boolean }) => boolean = () => true,
): number[] {
  return createChartGrids(getChart(chartId), bpm, 1)
    .filter(filter)
    .map(grid => grid.timeMs);
}

function formatTimes(timesMs: readonly number[]): string {
  return timesMs.map(timeMs => `${timeMs}ms`).join('・');
}

function defineChartTimesCase(
  chartName: string,
  chartId: string,
  expectedTimesMs: readonly number[],
): void {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 100 のとき',
          When: [`譜面「${chartName}」の1小節目のノーツの時刻を求める`],
          Then: `ノーツの時刻は ${formatTimes(expectedTimesMs)} になる`,
        },
      ],
    },
    () => {
      expect(chartTimes(chartId, 100)).toEqual(expectedTimesMs);
    },
  );
}

describe('[本体:練習パターン]1小節の譜面', () => {
  defineChartTimesCase('4分音符', 'quarterNote', [0, 600, 1200, 1800]);
  defineChartTimesCase(
    '8分音符',
    'eighthNote',
    [0, 300, 600, 900, 1200, 1500, 1800, 2100],
  );
  defineChartTimesCase(
    '1拍3連',
    'oneBeatTriplet',
    [0, 200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200],
  );
  defineChartTimesCase(
    '2拍3連',
    'twoBeatTriplet',
    [0, 400, 800, 1200, 1600, 2000],
  );
  defineChartTimesCase(
    '1拍3連（休符あり）',
    'oneBeatTripletWithRest',
    [0, 200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200],
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 100 のとき',
          When: ['譜面「1拍3連（休符あり）」の1小節目のノーツの時刻を求める'],
          Then: '休符の位置の時刻は 0ms・600ms・1200ms・1800ms になる',
        },
      ],
    },
    () => {
      expect(
        chartTimes('oneBeatTripletWithRest', 100, grid => grid.isRest),
      ).toEqual([0, 600, 1200, 1800]);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 100 のとき',
          When: ['譜面「8分音符（休符あり）」の1小節目のノーツの時刻を求める'],
          Then: '休符の位置の時刻は 0ms・600ms・1200ms・1800ms、音の位置の時刻は 300ms・900ms・1500ms・2100ms になる',
        },
      ],
    },
    () => {
      expect(
        chartTimes('eighthNoteWithRest', 100, grid => grid.isRest),
      ).toEqual([0, 600, 1200, 1800]);
      expect(
        chartTimes('eighthNoteWithRest', 100, grid => !grid.isRest),
      ).toEqual([300, 900, 1500, 2100]);
    },
  );
});

describe('[本体:練習パターン]4小節の繰り返し', () => {
  const grids = () =>
    createGrids(
      findPracticePattern('quarterNote', 'oneBeatTriplet'),
      100,
      PLAY_BAR_COUNT,
    );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 100 のとき',
          When: [
            'イーブン側が 4分音符、3連側が 1拍3連の練習パターンの4小節分のノーツを求める',
          ],
          Then: 'イーブン側のノーツの数は 16 になる',
        },
      ],
    },
    () => {
      expect(grids().filter(grid => grid.part === 'evenPart')).toHaveLength(16);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 100 のとき',
          When: [
            'イーブン側が 4分音符、3連側が 1拍3連の練習パターンの4小節分のノーツを求める',
          ],
          Then: '3連側のノーツの数は 48 になる',
        },
      ],
    },
    () => {
      expect(grids().filter(grid => grid.part === 'tripletPart')).toHaveLength(
        48,
      );
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 100 のとき',
          When: [
            'イーブン側が 4分音符、3連側が 1拍3連の練習パターンの4小節分のノーツを求める',
          ],
          Then: '3連側の最後のノーツの時刻は 9400ms になる',
        },
      ],
    },
    () => {
      const tripletTimesMs = grids()
        .filter(grid => grid.part === 'tripletPart')
        .map(grid => grid.timeMs);
      expect(Math.max(...tripletTimesMs)).toBe(9400);
    },
  );
});

describe('[本体:練習パターン]BPMによるノーツの時刻', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 80 のとき',
          When: ['譜面「1拍3連」の1小節目のノーツの時刻を求める'],
          Then: '2つ目のノーツの時刻は 250ms になる',
        },
      ],
    },
    () => {
      expect(chartTimes('oneBeatTriplet', 80)[1]).toBe(250);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 100 のとき',
          When: ['譜面「1拍3連」の1小節目のノーツの時刻を求める'],
          Then: '2つ目のノーツの時刻は 200ms になる',
        },
      ],
    },
    () => {
      expect(chartTimes('oneBeatTriplet', 100)[1]).toBe(200);
    },
  );
});

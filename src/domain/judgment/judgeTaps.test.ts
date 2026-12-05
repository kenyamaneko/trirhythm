import { defineCase } from '../../test/defineCase';
import type { Part } from '../practicePattern/chart';
import { createGrids, type Grids, type Grid } from '../practicePattern/grid';
import { getPracticePattern } from '../practicePattern/practicePatterns';
import { judgeTaps, type GridResult, type Tap } from './judgeTaps';
import { summarizeJudgments } from './judgmentSummary';

function playGrids(practicePatternId: string, bpm: number): Grids {
  return createGrids(getPracticePattern(practicePatternId), bpm, 4);
}

function gridsOf(grids: Grids, part: Part): Grid[] {
  return grids.filter(grid => grid.part === part);
}

function firstGridOf(grids: Grids, part: Part): Grid {
  return gridsOf(grids, part)[0];
}

function lastGridOf(grids: Grids, part: Part): Grid {
  const gridsOfPart = gridsOf(grids, part);
  return gridsOfPart[gridsOfPart.length - 1];
}

function firstRestOf(grids: Grids, part: Part): Grid {
  return gridsOf(grids, part).filter(grid => grid.isRest)[0];
}

function gridAt(grids: Grids, part: Part, timeMs: number): Grid {
  return gridsOf(grids, part).filter(
    grid => Math.abs(grid.timeMs - timeMs) < 0.05,
  )[0];
}

function singleGrids(grid: Grid): Grids {
  return [grid];
}

function tapAt(grid: Grid, deviationMs: number): Tap {
  return { part: grid.part, timeMs: grid.timeMs + deviationMs };
}

function resultFor(
  grids: Grids,
  results: readonly GridResult[],
  grid: Grid,
): GridResult {
  return results[grids.indexOf(grid)];
}

describe('[本体:判定]判定ウィンドウの広さ', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 60 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ +90ms で判定する'],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 60);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, 90)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('BAD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 60 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ +91ms で判定する'],
          Then: 'そのグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 60);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, 91)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 60 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ -90ms で判定する'],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 60);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, -90)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('BAD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 60 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ -91ms で判定する'],
          Then: 'そのグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 60);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, -91)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 60 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'イーブン側の最初のグリッドに、ズレ +91ms のタップをして、判定する',
          ],
          Then: '見逃しの数は 1 になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 60);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, 91)], grids, 0);
      expect(
        summarizeJudgments([resultFor(grids, results, grid)], 'evenPart')
          .missedNoteCount,
      ).toBe(1);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '異常系',
      観点: ['件数・有無'],
      steps: [
        {
          Given:
            'BPM が 60 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['イーブン側の最初のグリッドに、タップをしないで判定する'],
          Then: 'そのグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 60);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );
});

describe('[本体:判定]イーブン側の隣のグリッドが近いときの判定ウィンドウの広さ', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 210 で、練習パターンが、イーブン側が 8分音符、3連側が 2拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ +71ms で判定する'],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      const grids = playGrids('eighthNote+twoBeatTriplet', 210);
      const grid = lastGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, 71)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('BAD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 210 で、練習パターンが、イーブン側が 8分音符、3連側が 2拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ +72ms で判定する'],
          Then: 'そのグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('eighthNote+twoBeatTriplet', 210);
      const grid = lastGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, 72)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 210 で、練習パターンが、イーブン側が 8分音符、3連側が 2拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ -71ms で判定する'],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      const grids = playGrids('eighthNote+twoBeatTriplet', 210);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, -71)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('BAD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 210 で、練習パターンが、イーブン側が 8分音符、3連側が 2拍3連のとき',
          When: ['イーブン側のタップを、グリッドとのズレ -72ms で判定する'],
          Then: 'そのグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('eighthNote+twoBeatTriplet', 210);
      const grid = firstGridOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(grid, -72)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );
});

describe('[本体:判定]3連側の隣のグリッドが近いときの判定ウィンドウの広さ', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 149 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['3連側のタップを、グリッドとのズレ +67ms で判定する'],
          Then: '判定は GOOD になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 149);
      const grid = lastGridOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(grid, 67)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('GOOD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 149 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['3連側のタップを、グリッドとのズレ +68ms で判定する'],
          Then: 'そのグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 149);
      const grid = lastGridOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(grid, 68)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 149 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['3連側のタップを、グリッドとのズレ -67ms で判定する'],
          Then: '判定は GOOD になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 149);
      const grid = firstGridOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(grid, -67)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('GOOD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 149 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['3連側のタップを、グリッドとのズレ -68ms で判定する'],
          Then: 'そのグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 149);
      const grid = firstGridOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(grid, -68)], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );
});

describe('[本体:判定]タップとグリッドの対応づけ', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 120 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['演奏開始から 490ms 後のイーブン側のタップを判定する'],
          Then: '2拍目のイーブン側のグリッド (500ms) の判定は PERFECT になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 120);
      const grid = gridAt(grids, 'evenPart', 500);
      const results = judgeTaps([{ part: 'evenPart', timeMs: 490 }], grids, 0);
      expect(resultFor(grids, results, grid).judgment).toBe('PERFECT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 120 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['演奏開始から 490ms 後のイーブン側のタップを判定する'],
          Then: '2拍目のイーブン側のグリッド (500ms) のズレは -10ms になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 120);
      const grid = gridAt(grids, 'evenPart', 500);
      const results = judgeTaps([{ part: 'evenPart', timeMs: 490 }], grids, 0);
      expect(resultFor(grids, results, grid).deviationMs).toBeCloseTo(-10, 5);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 120 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['演奏開始から 160ms 後の3連側のタップを判定する'],
          Then: '3連側の 2つ目のグリッド (166.7ms) の判定は PERFECT になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 120);
      const grid = gridAt(grids, 'tripletPart', 166.7);
      const results = judgeTaps(
        [{ part: 'tripletPart', timeMs: 160 }],
        grids,
        0,
      );
      expect(resultFor(grids, results, grid).judgment).toBe('PERFECT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 120 で、練習パターンが、イーブン側が 8分音符、3連側が 1拍3連のとき',
          When: ['演奏開始から 250ms 後の3連側のタップを判定する'],
          Then: 'イーブン側の 250ms のグリッドは見逃しになる',
        },
      ],
    },
    () => {
      const grids = playGrids('eighthNote+oneBeatTriplet', 120);
      const grid = gridAt(grids, 'evenPart', 250);
      const results = judgeTaps(
        [{ part: 'tripletPart', timeMs: 250 }],
        grids,
        0,
      );
      expect(resultFor(grids, results, grid).judgment).toBe('MISS');
    },
  );
});

describe('[本体:判定]同じグリッドへの複数のタップ', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'イーブン側の最初のグリッドに、ズレ +71ms のタップをする',
            '同じグリッドに、ズレ +5ms のタップをする',
            'そのグリッドを判定する',
          ],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      const grids = singleGrids({
        part: 'evenPart',
        timeMs: 1000,
        isRest: false,
      });
      const results = judgeTaps(
        [
          { part: 'evenPart', timeMs: 1071 },
          { part: 'evenPart', timeMs: 1005 },
        ],
        grids,
        0,
      );
      expect(results[0].judgment).toBe('BAD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'イーブン側の最初のグリッドに、ズレ +5ms のタップをする',
            '同じグリッドに、ズレ +71ms のタップをする',
            'そのグリッドを判定する',
          ],
          Then: '判定は PERFECT になる',
        },
      ],
    },
    () => {
      const grids = singleGrids({
        part: 'evenPart',
        timeMs: 1000,
        isRest: false,
      });
      const results = judgeTaps(
        [
          { part: 'evenPart', timeMs: 1005 },
          { part: 'evenPart', timeMs: 1071 },
        ],
        grids,
        0,
      );
      expect(results[0].judgment).toBe('PERFECT');
    },
  );
});

describe('[本体:判定]休符の位置でのタップの判定', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            '3連側の最初の休符の位置に、ズレ +20ms のタップをして判定する',
          ],
          Then: 'その休符の位置のポイントは 0.00 点になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTripletWithRest', 100);
      const rest = firstRestOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(rest, 20)], grids, 0);
      expect(resultFor(grids, results, rest).points).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 8分音符（休符あり）、3連側が 1拍3連のとき',
          When: [
            'イーブン側の最初の休符の位置に、ズレ +20ms のタップをして判定する',
          ],
          Then: 'その休符の位置のポイントは 0.00 点になる',
        },
      ],
    },
    () => {
      const grids = playGrids('eighthNoteWithRest+oneBeatTriplet', 100);
      const rest = firstRestOf(grids, 'evenPart');
      const results = judgeTaps([tapAt(rest, 20)], grids, 0);
      expect(resultFor(grids, results, rest).points).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            '3連側の最初の休符の位置に、ズレ +90ms のタップをして判定する',
          ],
          Then: 'その休符の位置のポイントは 0.00 点になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTripletWithRest', 100);
      const rest = firstRestOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(rest, 90)], grids, 0);
      expect(resultFor(grids, results, rest).points).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            '3連側の最初の休符の位置に、ズレ +91ms のタップをして判定する',
          ],
          Then: '休符でのタップの数は 0 のまま変わらない',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTripletWithRest', 100);
      const rest = firstRestOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(rest, 91)], grids, 0);
      expect(summarizeJudgments(results, 'tripletPart').restTapCount).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 149 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            '3連側の最初の休符の位置に、ズレ +67ms のタップをして判定する',
          ],
          Then: 'その休符の位置のポイントは 0.00 点になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTripletWithRest', 149);
      const rest = firstRestOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(rest, 67)], grids, 0);
      expect(resultFor(grids, results, rest).points).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            'BPM が 149 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            '3連側の最初の休符の位置に、ズレ +68ms のタップをして判定する',
          ],
          Then: '休符でのタップの数は 0 のまま変わらない',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTripletWithRest', 149);
      const rest = firstRestOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(rest, 68)], grids, 0);
      expect(summarizeJudgments(results, 'tripletPart').restTapCount).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            '3連側の最初の休符の位置に、ズレ +10ms のタップをする',
            '同じ休符の位置に、ズレ -10ms のタップをする',
            'その休符の位置を判定する',
          ],
          Then: '休符でのタップの数は 1 になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTripletWithRest', 100);
      const rest = firstRestOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(rest, 10), tapAt(rest, -10)], grids, 0);
      expect(summarizeJudgments(results, 'tripletPart').restTapCount).toBe(1);
    },
  );
});

describe('[本体:判定]補正値を引いたあとのズレでの判定', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が +24ms のとき',
          When: ['観測したズレ +30ms のイーブン側のタップを判定する'],
          Then: '判定は PERFECT になる',
        },
      ],
    },
    () => {
      const grids = singleGrids({
        part: 'evenPart',
        timeMs: 1000,
        isRest: false,
      });
      const results = judgeTaps([tapAt(grids[0], 30)], grids, 24);
      expect(results[0].judgment).toBe('PERFECT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が -24ms のとき',
          When: ['観測したズレ -30ms のイーブン側のタップを判定する'],
          Then: '判定は PERFECT になる',
        },
      ],
    },
    () => {
      const grids = singleGrids({
        part: 'evenPart',
        timeMs: 1000,
        isRest: false,
      });
      const results = judgeTaps([tapAt(grids[0], -30)], grids, -24);
      expect(results[0].judgment).toBe('PERFECT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が +24ms で、BPM が 60 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['観測したズレ +100ms の3連側のタップを判定する'],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      const grids = playGrids('quarterNote+oneBeatTriplet', 60);
      const grid = firstGridOf(grids, 'tripletPart');
      const results = judgeTaps([tapAt(grid, 100)], grids, 24);
      expect(resultFor(grids, results, grid).judgment).toBe('BAD');
    },
  );
});

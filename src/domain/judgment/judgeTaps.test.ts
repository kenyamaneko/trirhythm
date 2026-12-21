import { defineCase } from '../../test/defineCase';
import {
  createGridsOfChart,
  createGridsOfPracticePattern,
  findGridResult,
} from '../../test/playGrids';
import { judgeTaps } from './judgeTaps';

describe('[演奏]ズレに応じた判定', () => {
  const given =
    '補正値が 0 ms で、BPM が 60 で、イーブン側の譜面が 4分音符のとき';
  const grids = createGridsOfChart('4分音符', 60);
  const secondBeatTimeMs = 1000;
  const rows = [
    { deviationLabel: '+30 ms', deviationMs: 30, judgment: 'PERFECT' },
    { deviationLabel: '-30 ms', deviationMs: -30, judgment: 'PERFECT' },
    { deviationLabel: '+31 ms', deviationMs: 31, judgment: 'GREAT' },
    { deviationLabel: '-31 ms', deviationMs: -31, judgment: 'GREAT' },
    { deviationLabel: '+50 ms', deviationMs: 50, judgment: 'GREAT' },
    { deviationLabel: '-50 ms', deviationMs: -50, judgment: 'GREAT' },
    { deviationLabel: '+51 ms', deviationMs: 51, judgment: 'GOOD' },
    { deviationLabel: '-51 ms', deviationMs: -51, judgment: 'GOOD' },
    { deviationLabel: '+70 ms', deviationMs: 70, judgment: 'GOOD' },
    { deviationLabel: '-70 ms', deviationMs: -70, judgment: 'GOOD' },
    { deviationLabel: '+71 ms', deviationMs: 71, judgment: 'BAD' },
    { deviationLabel: '-71 ms', deviationMs: -71, judgment: 'BAD' },
    { deviationLabel: '+90 ms', deviationMs: 90, judgment: 'BAD' },
    { deviationLabel: '-90 ms', deviationMs: -90, judgment: 'BAD' },
    { deviationLabel: '+91 ms', deviationMs: 91, judgment: 'MISS' },
    { deviationLabel: '-91 ms', deviationMs: -91, judgment: 'MISS' },
  ] as const;

  for (const { deviationLabel, deviationMs, judgment } of rows) {
    defineCase(
      {
        steps: [
          {
            Given: given,
            When: [
              `イーブン側の2拍目のグリッドからのズレが ${deviationLabel} のイーブン側のタップを判定する`,
            ],
            Then: `イーブン側の2拍目のグリッドは ${judgment} になる`,
          },
        ],
      },
      () => {
        const results = judgeTaps(
          [{ part: 'evenPart', timeMs: secondBeatTimeMs + deviationMs }],
          grids,
          0,
        );

        expect(
          findGridResult(results, 'evenPart', secondBeatTimeMs).judgment,
        ).toBe(judgment);
      },
    );
  }
});

describe('[演奏]補正値を引いた判定', () => {
  const grids = createGridsOfChart('4分音符', 60);
  const secondBeatTimeMs = 1000;
  const rows = [
    {
      correctionOffsetLabel: '+40 ms',
      correctionOffsetMs: 40,
      deviationLabel: '+70 ms',
      deviationMs: 70,
    },
    {
      correctionOffsetLabel: '-40 ms',
      correctionOffsetMs: -40,
      deviationLabel: '-70 ms',
      deviationMs: -70,
    },
  ] as const;

  for (const {
    correctionOffsetLabel,
    correctionOffsetMs,
    deviationLabel,
    deviationMs,
  } of rows) {
    defineCase(
      {
        steps: [
          {
            Given: `補正値が ${correctionOffsetLabel} で、BPM が 60 で、イーブン側の譜面が 4分音符のとき`,
            When: [
              `イーブン側の2拍目のグリッドからのズレが ${deviationLabel} のイーブン側のタップを判定する`,
            ],
            Then: 'イーブン側の2拍目のグリッドは PERFECT になる',
          },
        ],
      },
      () => {
        const results = judgeTaps(
          [{ part: 'evenPart', timeMs: secondBeatTimeMs + deviationMs }],
          grids,
          correctionOffsetMs,
        );

        expect(
          findGridResult(results, 'evenPart', secondBeatTimeMs).judgment,
        ).toBe('PERFECT');
      },
    );
  }
});

describe('[演奏]隣のグリッドが近いときの判定ウィンドウ', () => {
  const given =
    '補正値が 0 ms で、BPM が 210 で、イーブン側の譜面が 8分音符のとき';
  const grids = createGridsOfChart('8分音符', 210);
  const firstGrid = grids[0];
  const lastGrid = grids[grids.length - 1];
  const rows = [
    {
      gridLabel: '最初のグリッド',
      grid: firstGrid,
      deviationLabel: '-71 ms',
      deviationMs: -71,
      judgment: 'BAD',
    },
    {
      gridLabel: '最初のグリッド',
      grid: firstGrid,
      deviationLabel: '-72 ms',
      deviationMs: -72,
      judgment: 'MISS',
    },
    {
      gridLabel: '最後のグリッド',
      grid: lastGrid,
      deviationLabel: '+71 ms',
      deviationMs: 71,
      judgment: 'BAD',
    },
    {
      gridLabel: '最後のグリッド',
      grid: lastGrid,
      deviationLabel: '+72 ms',
      deviationMs: 72,
      judgment: 'MISS',
    },
  ] as const;

  for (const {
    gridLabel,
    grid,
    deviationLabel,
    deviationMs,
    judgment,
  } of rows) {
    defineCase(
      {
        steps: [
          {
            Given: given,
            When: [
              `イーブン側の${gridLabel}からのズレが ${deviationLabel} のイーブン側のタップを判定する`,
            ],
            Then: `イーブン側の${gridLabel}は ${judgment} になる`,
          },
        ],
      },
      () => {
        const results = judgeTaps(
          [{ part: 'evenPart', timeMs: grid.timeMs + deviationMs }],
          grids,
          0,
        );

        expect(findGridResult(results, 'evenPart', grid.timeMs).judgment).toBe(
          judgment,
        );
      },
    );
  }
});

describe('[演奏]タップとグリッドの対応づけ', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 200 で、イーブン側の譜面が 8分音符のとき',
          When: ['演奏開始から 75 ms のイーブン側のタップを判定する'],
          Then: '演奏開始から 0 ms のイーブン側のグリッドは BAD になる',
        },
      ],
    },
    () => {
      const grids = createGridsOfChart('8分音符', 200);

      const results = judgeTaps([{ part: 'evenPart', timeMs: 75 }], grids, 0);

      expect(findGridResult(results, 'evenPart', 0).judgment).toBe('BAD');
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 200 で、イーブン側の譜面が 8分音符のとき',
          When: ['演奏開始から 76 ms のイーブン側のタップを判定する'],
          Then: '演奏開始から 150 ms のイーブン側のグリッドは BAD になる',
        },
      ],
    },
    () => {
      const grids = createGridsOfChart('8分音符', 200);

      const results = judgeTaps([{ part: 'evenPart', timeMs: 76 }], grids, 0);

      expect(findGridResult(results, 'evenPart', 150).judgment).toBe('BAD');
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 100 で、イーブン側の譜面が 8分音符、3連側の譜面が 1拍3連のとき',
          When: ['演奏開始から 300 ms の3連側のタップを判定する'],
          Then: '演奏開始から 300 ms のイーブン側のグリッドは MISS になる',
        },
      ],
    },
    () => {
      const grids = createGridsOfPracticePattern('8分音符', '1拍3連', 100);

      const results = judgeTaps(
        [{ part: 'tripletPart', timeMs: 300 }],
        grids,
        0,
      );

      expect(findGridResult(results, 'evenPart', 300).judgment).toBe('MISS');
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 60 で、イーブン側の譜面が 4分音符のとき',
          When: [
            'イーブン側の2拍目のグリッドからのズレが -71 ms のタップ、+5 ms のタップの順の、2回のイーブン側のタップを判定する',
          ],
          Then: 'イーブン側の2拍目のグリッドは BAD になる',
        },
      ],
    },
    () => {
      const grids = createGridsOfChart('4分音符', 60);
      const secondBeatTimeMs = 1000;

      const results = judgeTaps(
        [
          { part: 'evenPart', timeMs: secondBeatTimeMs - 71 },
          { part: 'evenPart', timeMs: secondBeatTimeMs + 5 },
        ],
        grids,
        0,
      );

      expect(
        findGridResult(results, 'evenPart', secondBeatTimeMs).judgment,
      ).toBe('BAD');
    },
  );
});

describe('[演奏]休符でのタップの判定', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で、BPM が 100 で、3連側の譜面が 1拍3連（休符あり）のとき',
          When: ['演奏開始から 0 ms の3連側のタップを判定する'],
          Then: '演奏開始から 0 ms の3連側の休符は MISS になる',
        },
      ],
    },
    () => {
      const grids = createGridsOfChart('1拍3連（休符あり）', 100);

      const results = judgeTaps([{ part: 'tripletPart', timeMs: 0 }], grids, 0);

      expect(findGridResult(results, 'tripletPart', 0).judgment).toBe('MISS');
    },
  );
});

import { defineCase } from '../../test/defineCase';
import type { GridResult } from '../judgment/judgeTaps';
import type { Part } from '../practicePattern/chart';
import { calculatePartScore, calculateTotalScore } from './score';

type Outcome =
  | 'perfect'
  | 'great'
  | 'good'
  | 'bad'
  | 'missed'
  | 'untappedRest'
  | 'tappedRest';

const OUTCOME_FIELDS: Record<
  Outcome,
  Pick<GridResult, 'deviationMs' | 'judgment' | 'points'> & {
    isRest: boolean;
  }
> = {
  perfect: { isRest: false, deviationMs: 0, judgment: 'PERFECT', points: 100 },
  great: { isRest: false, deviationMs: 40, judgment: 'GREAT', points: 70 },
  good: { isRest: false, deviationMs: 60, judgment: 'GOOD', points: 40 },
  bad: { isRest: false, deviationMs: 80, judgment: 'BAD', points: 20 },
  missed: { isRest: false, deviationMs: null, judgment: 'MISS', points: 0 },
  untappedRest: {
    isRest: true,
    deviationMs: null,
    judgment: null,
    points: 100,
  },
  tappedRest: { isRest: true, deviationMs: 10, judgment: 'MISS', points: 0 },
};

function lineUp(part: Part, outcomes: readonly Outcome[]): GridResult[] {
  return outcomes.map((outcome, index) => {
    const { isRest, ...fields } = OUTCOME_FIELDS[outcome];
    return { grid: { part, timeMs: index * 100, isRest }, ...fields };
  });
}

function times(outcome: Outcome, count: number): Outcome[] {
  return Array<Outcome>(count).fill(outcome);
}

describe('[本体:スコア]イーブン側のスコア', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'イーブン側の16個のグリッドを、すべて PERFECT で叩いたとして、イーブン側のスコアを計算する',
          ],
          Then: 'イーブン側のスコアは 100.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('evenPart', times('perfect', 16));
      expect(calculatePartScore(results, 'evenPart')).toBe(100);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'イーブン側の16個のグリッドのうち、8個を PERFECT で叩き、8個を見逃したとして、イーブン側のスコアを計算する',
          ],
          Then: 'イーブン側のスコアは 50.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('evenPart', [
        ...times('perfect', 8),
        ...times('missed', 8),
      ]);
      expect(calculatePartScore(results, 'evenPart')).toBe(50);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'イーブン側の16個のグリッドを、すべて見逃したとして、イーブン側のスコアを計算する',
          ],
          Then: 'イーブン側のスコアは 0.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('evenPart', times('missed', 16));
      expect(calculatePartScore(results, 'evenPart')).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'イーブン側の16個のグリッドを、PERFECT・GREAT・GOOD・BAD で 4個ずつ叩いたとして、イーブン側のスコアを計算する',
          ],
          Then: 'イーブン側のスコアは 57.50 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('evenPart', [
        ...times('perfect', 4),
        ...times('great', 4),
        ...times('good', 4),
        ...times('bad', 4),
      ]);
      expect(calculatePartScore(results, 'evenPart')).toBe(57.5);
    },
  );
});

describe('[本体:スコア]3連側のスコア', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            '3連側の48個のグリッドを、すべて PERFECT で叩いたとして、3連側のスコアを計算する',
          ],
          Then: '3連側のスコアは 100.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('tripletPart', times('perfect', 48));
      expect(calculatePartScore(results, 'tripletPart')).toBe(100);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            '3連側の48個のグリッドのうち、24個を PERFECT で叩き、24個を見逃したとして、3連側のスコアを計算する',
          ],
          Then: '3連側のスコアは 50.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('tripletPart', [
        ...times('perfect', 24),
        ...times('missed', 24),
      ]);
      expect(calculatePartScore(results, 'tripletPart')).toBe(50);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            '3連側の48個のグリッドを、すべて見逃したとして、3連側のスコアを計算する',
          ],
          Then: '3連側のスコアは 0.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('tripletPart', times('missed', 48));
      expect(calculatePartScore(results, 'tripletPart')).toBe(0);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'イーブン側の16個のグリッドをすべて PERFECT で叩き、3連側の48個のグリッドをすべて見逃したとして、3連側のスコアを計算する',
          ],
          Then: '3連側のスコアは 0.00 点になる',
        },
      ],
    },
    () => {
      const results = [
        ...lineUp('evenPart', times('perfect', 16)),
        ...lineUp('tripletPart', times('missed', 48)),
      ];
      expect(calculatePartScore(results, 'tripletPart')).toBe(0);
    },
  );
});

describe('[本体:スコア]休符を含む3連側のスコア', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            '3連側のノーツ32個をすべて PERFECT で叩き、16個の休符を叩かなかったとして、3連側のスコアを計算する',
          ],
          Then: '3連側のスコアは 100.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('tripletPart', [
        ...times('perfect', 32),
        ...times('untappedRest', 16),
      ]);
      expect(calculatePartScore(results, 'tripletPart')).toBe(100);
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
            '3連側のノーツ32個のうち 24個を PERFECT で叩いて8個を見逃し、16個の休符をすべて叩いたとして、3連側のスコアを計算する',
          ],
          Then: '3連側のスコアは 50.00 点になる',
        },
      ],
    },
    () => {
      const results = lineUp('tripletPart', [
        ...times('perfect', 24),
        ...times('missed', 8),
        ...times('tappedRest', 16),
      ]);
      expect(calculatePartScore(results, 'tripletPart')).toBe(50);
    },
  );
});

describe('[本体:スコア]総合スコア', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'イーブン側のスコアが 100.00 点、3連側のスコアが 50.00 点の演奏の総合スコアを計算する',
          ],
          Then: '総合スコアは 75.00 点になる',
        },
      ],
    },
    () => {
      expect(calculateTotalScore(100, 50)).toBe(75);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'イーブン側のスコアが 50.00 点、3連側のスコアが 100.00 点の演奏の総合スコアを計算する',
          ],
          Then: '総合スコアは 75.00 点になる',
        },
      ],
    },
    () => {
      expect(calculateTotalScore(50, 100)).toBe(75);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'イーブン側のスコアが 100.00 点、3連側のスコアが 0.00 点の演奏の総合スコアを計算する',
          ],
          Then: '総合スコアは 50.00 点になる',
        },
      ],
    },
    () => {
      expect(calculateTotalScore(100, 0)).toBe(50);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'イーブン側の16個のグリッドをすべて PERFECT で叩き、3連側の48個のうち24個を PERFECT で叩いて24個を見逃した演奏の総合スコアを計算する',
          ],
          Then: '総合スコアは 75.00 点になる',
        },
      ],
    },
    () => {
      const results = [
        ...lineUp('evenPart', times('perfect', 16)),
        ...lineUp('tripletPart', [
          ...times('perfect', 24),
          ...times('missed', 24),
        ]),
      ];
      const evenScore = calculatePartScore(results, 'evenPart');
      const tripletScore = calculatePartScore(results, 'tripletPart');
      expect(calculateTotalScore(evenScore, tripletScore)).toBe(75);
    },
  );
});

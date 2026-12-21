import { defineCase } from '../../test/defineCase';
import { judgeTaps } from '../judgment/judgeTaps';
import {
  createGridsOfChart,
  createGridsOfPracticePattern,
  createNonRestTaps,
  createRestTaps,
  sortTapsByTime,
} from '../../test/playGrids';
import { calculatePartScore, calculateTotalScore } from './score';

const BPM_NOT_AFFECTING_SCORE = 60;

describe('[演奏]左右それぞれのスコア', () => {
  const grids = createGridsOfPracticePattern(
    '4分音符',
    '1拍3連',
    BPM_NOT_AFFECTING_SCORE,
  );
  function judgeMixedPlay() {
    return judgeTaps(
      sortTapsByTime([
        ...createNonRestTaps(grids, 'evenPart', {
          PERFECT: 5,
          GREAT: 4,
          GOOD: 3,
          BAD: 2,
          MISS: 2,
        }),
        ...createNonRestTaps(grids, 'tripletPart', {
          PERFECT: 12,
          GREAT: 0,
          GOOD: 0,
          BAD: 0,
          MISS: 36,
        }),
      ]),
      grids,
      0,
    );
  }

  defineCase(
    {
      steps: [
        {
          When: [
            'イーブン側の16個のグリッドが PERFECT 5個・GREAT 4個・GOOD 3個・BAD 2個・MISS 2個で、3連側の48個のグリッドが PERFECT 12個・MISS 36個の演奏の、イーブン側のスコアを計算する',
          ],
          Then: 'イーブン側のスコアは 58.75 点になる',
        },
      ],
    },
    () => {
      expect(calculatePartScore(judgeMixedPlay(), 'evenPart')).toBeCloseTo(
        58.75,
        2,
      );
    },
  );

  defineCase(
    {
      steps: [
        {
          When: [
            'イーブン側の16個のグリッドが PERFECT 5個・GREAT 4個・GOOD 3個・BAD 2個・MISS 2個で、3連側の48個のグリッドが PERFECT 12個・MISS 36個の演奏の、3連側のスコアを計算する',
          ],
          Then: '3連側のスコアは 25.00 点になる',
        },
      ],
    },
    () => {
      expect(calculatePartScore(judgeMixedPlay(), 'tripletPart')).toBeCloseTo(
        25,
        2,
      );
    },
  );

  defineCase(
    {
      steps: [
        {
          Given: 'イーブン側の譜面が 8分音符（休符あり）のとき',
          When: [
            '16個のグリッドがすべて MISS で、16個の休符をすべて叩かなかったイーブン側のスコアを計算する',
          ],
          Then: 'イーブン側のスコアは 50.00 点になる',
        },
      ],
    },
    () => {
      const gridsWithRests = createGridsOfChart(
        '8分音符（休符あり）',
        BPM_NOT_AFFECTING_SCORE,
      );
      const resultsWithRests = judgeTaps(
        createNonRestTaps(gridsWithRests, 'evenPart', {
          PERFECT: 0,
          GREAT: 0,
          GOOD: 0,
          BAD: 0,
          MISS: 16,
        }),
        gridsWithRests,
        0,
      );

      expect(calculatePartScore(resultsWithRests, 'evenPart')).toBeCloseTo(
        50,
        2,
      );
    },
  );

  defineCase(
    {
      steps: [
        {
          Given: 'イーブン側の譜面が 8分音符（休符あり）のとき',
          When: [
            '16個のグリッドがすべて PERFECT で、16個の休符をすべて叩いたイーブン側のスコアを計算する',
          ],
          Then: 'イーブン側のスコアは 50.00 点になる',
        },
      ],
    },
    () => {
      const gridsWithRests = createGridsOfChart(
        '8分音符（休符あり）',
        BPM_NOT_AFFECTING_SCORE,
      );
      const resultsWithRests = judgeTaps(
        sortTapsByTime([
          ...createNonRestTaps(gridsWithRests, 'evenPart', {
            PERFECT: 16,
            GREAT: 0,
            GOOD: 0,
            BAD: 0,
            MISS: 0,
          }),
          ...createRestTaps(gridsWithRests, 'evenPart'),
        ]),
        gridsWithRests,
        0,
      );

      expect(calculatePartScore(resultsWithRests, 'evenPart')).toBeCloseTo(
        50,
        2,
      );
    },
  );
});

describe('[演奏]総合スコア', () => {
  const grids = createGridsOfPracticePattern(
    '4分音符',
    '1拍3連',
    BPM_NOT_AFFECTING_SCORE,
  );
  function createAllPerfectEvenTaps() {
    return createNonRestTaps(grids, 'evenPart', {
      PERFECT: 16,
      GREAT: 0,
      GOOD: 0,
      BAD: 0,
      MISS: 0,
    });
  }

  defineCase(
    {
      steps: [
        {
          When: [
            'イーブン側の16個のグリッドがすべて PERFECT で、3連側の48個のグリッドが PERFECT 16個・MISS 32個の演奏の総合スコアを計算する',
          ],
          Then: '総合スコアは 66.67 点になる',
        },
      ],
    },
    () => {
      const results = judgeTaps(
        sortTapsByTime([
          ...createAllPerfectEvenTaps(),
          ...createNonRestTaps(grids, 'tripletPart', {
            PERFECT: 16,
            GREAT: 0,
            GOOD: 0,
            BAD: 0,
            MISS: 32,
          }),
        ]),
        grids,
        0,
      );

      expect(
        calculateTotalScore(
          calculatePartScore(results, 'evenPart'),
          calculatePartScore(results, 'tripletPart'),
        ),
      ).toBeCloseTo(66.67, 2);
    },
  );

  defineCase(
    {
      steps: [
        {
          When: [
            'イーブン側の16個のグリッドがすべて PERFECT で、3連側の48個のグリッドが PERFECT 8個・MISS 40個の演奏の総合スコアを計算する',
          ],
          Then: '総合スコアは 58.33 点になる',
        },
      ],
    },
    () => {
      const results = judgeTaps(
        sortTapsByTime([
          ...createAllPerfectEvenTaps(),
          ...createNonRestTaps(grids, 'tripletPart', {
            PERFECT: 8,
            GREAT: 0,
            GOOD: 0,
            BAD: 0,
            MISS: 40,
          }),
        ]),
        grids,
        0,
      );

      expect(
        calculateTotalScore(
          calculatePartScore(results, 'evenPart'),
          calculatePartScore(results, 'tripletPart'),
        ),
      ).toBeCloseTo(58.33, 2);
    },
  );
});

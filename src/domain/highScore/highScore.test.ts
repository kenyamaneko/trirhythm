import { defineCase } from '../../test/defineCase';
import { findHighScore, recordHighScore, type HighScores } from './highScore';

function highScoresWith(totalScore: number, bpm: number): HighScores {
  return { 'quarterNote+oneBeatTriplet': { '90-119': { totalScore, bpm } } };
}

describe('[本体:ハイスコア]ハイスコアの更新', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.49 点（BPM 92）のとき',
          When: [
            'BPM 100 の総合スコア 94.50 の演奏を、イーブン側が 4分音符、3連側が 1拍3連の練習パターンのハイスコアに記録する',
          ],
          Then: 'BPM帯 Moderato のハイスコアは 94.50 点（BPM 100） になる',
        },
      ],
    },
    () => {
      const highScores = highScoresWith(94.49, 92);
      const recorded = recordHighScore(
        highScores,
        'quarterNote+oneBeatTriplet',
        100,
        94.5,
      );
      expect(
        findHighScore(
          recorded.highScores,
          'quarterNote+oneBeatTriplet',
          '90-119',
        ),
      ).toEqual({ totalScore: 94.5, bpm: 100 });
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.10 点（BPM 92）のとき',
          When: [
            'BPM 100 の総合スコア 94.40 の演奏を、イーブン側が 4分音符、3連側が 1拍3連の練習パターンのハイスコアに記録する',
          ],
          Then: 'BPM帯 Moderato のハイスコアは 94.40 点（BPM 100） になる',
        },
      ],
    },
    () => {
      const highScores = highScoresWith(94.1, 92);
      const recorded = recordHighScore(
        highScores,
        'quarterNote+oneBeatTriplet',
        100,
        94.4,
      );
      expect(
        findHighScore(
          recorded.highScores,
          'quarterNote+oneBeatTriplet',
          '90-119',
        ),
      ).toEqual({ totalScore: 94.4, bpm: 100 });
    },
  );
});

describe('[本体:ハイスコア]ハイスコアの維持', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.49 点（BPM 92）のとき',
          When: [
            'BPM 100 の総合スコア 94.49 の演奏を、イーブン側が 4分音符、3連側が 1拍3連の練習パターンのハイスコアに記録する',
          ],
          Then: 'BPM帯 Moderato のハイスコアは 94.49 点（BPM 92） になる',
        },
      ],
    },
    () => {
      const highScores = highScoresWith(94.49, 92);
      const recorded = recordHighScore(
        highScores,
        'quarterNote+oneBeatTriplet',
        100,
        94.49,
      );
      expect(
        findHighScore(
          recorded.highScores,
          'quarterNote+oneBeatTriplet',
          '90-119',
        ),
      ).toEqual({ totalScore: 94.49, bpm: 92 });
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.49 点（BPM 92）のとき',
          When: [
            'BPM 100 の総合スコア 93.00 の演奏を、イーブン側が 4分音符、3連側が 1拍3連の練習パターンのハイスコアに記録する',
          ],
          Then: 'BPM帯 Moderato のハイスコアは 94.49 点（BPM 92） になる',
        },
      ],
    },
    () => {
      const highScores = highScoresWith(94.49, 92);
      const recorded = recordHighScore(
        highScores,
        'quarterNote+oneBeatTriplet',
        100,
        93,
      );
      expect(
        findHighScore(
          recorded.highScores,
          'quarterNote+oneBeatTriplet',
          '90-119',
        ),
      ).toEqual({ totalScore: 94.49, bpm: 92 });
    },
  );
});

describe('[本体:ハイスコア]ハイスコアの独立', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.49 点（BPM 92）のとき',
          When: [
            'BPM 120 の総合スコア 95.00 の演奏を、イーブン側が 4分音符、3連側が 1拍3連の練習パターンのハイスコアに記録する',
          ],
          Then: 'BPM帯 Moderato のハイスコアは 94.49 点（BPM 92）のまま変わらない',
        },
      ],
    },
    () => {
      const highScores = highScoresWith(94.49, 92);
      const recorded = recordHighScore(
        highScores,
        'quarterNote+oneBeatTriplet',
        120,
        95,
      );
      expect(
        findHighScore(
          recorded.highScores,
          'quarterNote+oneBeatTriplet',
          '90-119',
        ),
      ).toEqual({ totalScore: 94.49, bpm: 92 });
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.49 点（BPM 92）のとき',
          When: [
            'BPM 92 の総合スコア 95.00 の演奏を、イーブン側が 8分音符、3連側が 1拍3連の練習パターンのハイスコアに記録する',
          ],
          Then: 'イーブン側が 4分音符、3連側が 1拍3連の練習パターンの BPM帯 Moderato のハイスコアは 94.49 点（BPM 92）のまま変わらない',
        },
      ],
    },
    () => {
      const highScores = highScoresWith(94.49, 92);
      const recorded = recordHighScore(
        highScores,
        'eighthNote+oneBeatTriplet',
        92,
        95,
      );
      expect(
        findHighScore(
          recorded.highScores,
          'quarterNote+oneBeatTriplet',
          '90-119',
        ),
      ).toEqual({ totalScore: 94.49, bpm: 92 });
    },
  );
});

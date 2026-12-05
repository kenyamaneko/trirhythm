import { defineCase } from '../../test/defineCase';
import { getJudgmentPoints, judgeDeviation } from './judgment';

describe('[本体:判定]ズレに応じた判定', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ +30ms で判定する'],
          Then: '判定は PERFECT になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(30)).toBe('PERFECT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ +31ms で判定する'],
          Then: '判定は GREAT になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(31)).toBe('GREAT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ +50ms で判定する'],
          Then: '判定は GREAT になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(50)).toBe('GREAT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ +51ms で判定する'],
          Then: '判定は GOOD になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(51)).toBe('GOOD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ +70ms で判定する'],
          Then: '判定は GOOD になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(70)).toBe('GOOD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ +71ms で判定する'],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(71)).toBe('BAD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ -30ms で判定する'],
          Then: '判定は PERFECT になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(-30)).toBe('PERFECT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ -31ms で判定する'],
          Then: '判定は GREAT になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(-31)).toBe('GREAT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ -50ms で判定する'],
          Then: '判定は GREAT になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(-50)).toBe('GREAT');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ -51ms で判定する'],
          Then: '判定は GOOD になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(-51)).toBe('GOOD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ -70ms で判定する'],
          Then: '判定は GOOD になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(-70)).toBe('GOOD');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['イーブン側のタップを、グリッドとのズレ -71ms で判定する'],
          Then: '判定は BAD になる',
        },
      ],
    },
    () => {
      expect(judgeDeviation(-71)).toBe('BAD');
    },
  );
});

describe('[本体:判定]判定ごとのポイント', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['判定 PERFECT のポイントを求める'],
          Then: 'ポイントは 100.00 点になる',
        },
      ],
    },
    () => {
      expect(getJudgmentPoints('PERFECT')).toBe(100);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['判定 GREAT のポイントを求める'],
          Then: 'ポイントは 70.00 点になる',
        },
      ],
    },
    () => {
      expect(getJudgmentPoints('GREAT')).toBe(70);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['判定 GOOD のポイントを求める'],
          Then: 'ポイントは 40.00 点になる',
        },
      ],
    },
    () => {
      expect(getJudgmentPoints('GOOD')).toBe(40);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['判定 BAD のポイントを求める'],
          Then: 'ポイントは 20.00 点になる',
        },
      ],
    },
    () => {
      expect(getJudgmentPoints('BAD')).toBe(20);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['判定 MISS のポイントを求める'],
          Then: 'ポイントは 0.00 点になる',
        },
      ],
    },
    () => {
      expect(getJudgmentPoints('MISS')).toBe(0);
    },
  );
});

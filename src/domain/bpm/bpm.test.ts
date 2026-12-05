import { defineCase } from '../../test/defineCase';
import { findBpmBand } from './bpm';

describe('[共通:機能共通]BPM帯の区切り', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 60 が属するBPM帯を求める'],
          Then: 'BPM帯は「Andante（60〜89）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(60)).toBe('60-89');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 89 が属するBPM帯を求める'],
          Then: 'BPM帯は「Andante（60〜89）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(89)).toBe('60-89');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 90 が属するBPM帯を求める'],
          Then: 'BPM帯は「Moderato（90〜119）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(90)).toBe('90-119');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 119 が属するBPM帯を求める'],
          Then: 'BPM帯は「Moderato（90〜119）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(119)).toBe('90-119');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 120 が属するBPM帯を求める'],
          Then: 'BPM帯は「Allegro（120〜149）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(120)).toBe('120-149');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 149 が属するBPM帯を求める'],
          Then: 'BPM帯は「Allegro（120〜149）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(149)).toBe('120-149');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 150 が属するBPM帯を求める'],
          Then: 'BPM帯は「Vivace（150〜179）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(150)).toBe('150-179');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 179 が属するBPM帯を求める'],
          Then: 'BPM帯は「Vivace（150〜179）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(179)).toBe('150-179');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 180 が属するBPM帯を求める'],
          Then: 'BPM帯は「Presto（180〜210）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(180)).toBe('180-210');
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          When: ['BPM 210 が属するBPM帯を求める'],
          Then: 'BPM帯は「Presto（180〜210）」になる',
        },
      ],
    },
    () => {
      expect(findBpmBand(210)).toBe('180-210');
    },
  );
});

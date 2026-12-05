import { defineCase } from '../../test/defineCase';
import { getPracticePattern } from '../practicePattern/practicePatterns';
import {
  clampBpmToPattern,
  decreaseBpm,
  increaseBpm,
  listSelectableBpmBands,
  selectBpmBand,
} from './bpmSelection';

const oneBeatTripletQuarterNote = getPracticePattern(
  'quarterNote+oneBeatTriplet',
);
const twoBeatTripletQuarterNote = getPracticePattern(
  'quarterNote+twoBeatTriplet',
);

describe('[本体:BPM]練習パターンの範囲でのBPMの増加', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 120 のとき',
          When: ['BPM を 1 上げる'],
          Then: 'BPM は 121 になる',
        },
      ],
    },
    () => {
      expect(increaseBpm(oneBeatTripletQuarterNote, 120)).toBe(121);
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
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 148 のとき',
          When: ['BPM を 1 上げる'],
          Then: 'BPM は 149 になる',
        },
      ],
    },
    () => {
      expect(increaseBpm(oneBeatTripletQuarterNote, 148)).toBe(149);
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
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 149 のとき',
          When: ['BPM を 1 上げる'],
          Then: 'BPM は 149 になる',
        },
      ],
    },
    () => {
      expect(increaseBpm(oneBeatTripletQuarterNote, 149)).toBe(149);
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
            '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 209 のとき',
          When: ['BPM を 1 上げる'],
          Then: 'BPM は 210 になる',
        },
      ],
    },
    () => {
      expect(increaseBpm(twoBeatTripletQuarterNote, 209)).toBe(210);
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
            '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 210 のとき',
          When: ['BPM を 1 上げる'],
          Then: 'BPM は 210 になる',
        },
      ],
    },
    () => {
      expect(increaseBpm(twoBeatTripletQuarterNote, 210)).toBe(210);
    },
  );
});

describe('[本体:BPM]BPMの減少', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 120 のとき',
          When: ['BPM を 1 下げる'],
          Then: 'BPM は 119 になる',
        },
      ],
    },
    () => {
      expect(decreaseBpm(120)).toBe(119);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given: 'BPM が 61 のとき',
          When: ['BPM を 1 下げる'],
          Then: 'BPM は 60 になる',
        },
      ],
    },
    () => {
      expect(decreaseBpm(61)).toBe(60);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given: 'BPM が 60 のとき',
          When: ['BPM を 1 下げる'],
          Then: 'BPM は 60 になる',
        },
      ],
    },
    () => {
      expect(decreaseBpm(60)).toBe(60);
    },
  );
});

describe('[本体:BPM]3連側を1拍3連に切り替えたときのBPM', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 200 のとき',
          When: ['3連側の譜面を 1拍3連に切り替える'],
          Then: 'BPM は 149 になる',
        },
      ],
    },
    () => {
      expect(clampBpmToPattern(oneBeatTripletQuarterNote, 200)).toBe(149);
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
            '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 150 のとき',
          When: ['3連側の譜面を 1拍3連に切り替える'],
          Then: 'BPM は 149 になる',
        },
      ],
    },
    () => {
      expect(clampBpmToPattern(oneBeatTripletQuarterNote, 150)).toBe(149);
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
            '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 149 のとき',
          When: ['3連側の譜面を 1拍3連に切り替える'],
          Then: 'BPM は 149 になる',
        },
      ],
    },
    () => {
      expect(clampBpmToPattern(oneBeatTripletQuarterNote, 149)).toBe(149);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 120 のとき',
          When: ['3連側の譜面を 1拍3連に切り替える'],
          Then: 'BPM は 120 になる',
        },
      ],
    },
    () => {
      expect(clampBpmToPattern(oneBeatTripletQuarterNote, 120)).toBe(120);
    },
  );
});

describe('[本体:BPM]練習パターンで選べるBPM帯', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['同値分割'],
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['選べるBPM帯を求める'],
          Then: '選べるBPM帯は「Andante（60〜89）」「Moderato（90〜119）」「Allegro（120〜149）」になる',
        },
      ],
    },
    () => {
      expect(listSelectableBpmBands(oneBeatTripletQuarterNote)).toEqual([
        '60-89',
        '90-119',
        '120-149',
      ]);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['同値分割'],
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: ['選べるBPM帯を求める'],
          Then: '選べるBPM帯は「Andante（60〜89）」「Moderato（90〜119）」「Allegro（120〜149）」になる',
        },
      ],
    },
    () => {
      expect(
        listSelectableBpmBands(
          getPracticePattern('quarterNote+oneBeatTripletWithRest'),
        ),
      ).toEqual(['60-89', '90-119', '120-149']);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      観点: ['同値分割'],
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連のとき',
          When: ['選べるBPM帯を求める'],
          Then: '選べるBPM帯は「Andante（60〜89）」「Moderato（90〜119）」「Allegro（120〜149）」「Vivace（150〜179）」「Presto（180〜210）」になる',
        },
      ],
    },
    () => {
      expect(listSelectableBpmBands(twoBeatTripletQuarterNote)).toEqual([
        '60-89',
        '90-119',
        '120-149',
        '150-179',
        '180-210',
      ]);
    },
  );
});

describe('[本体:BPM]BPM帯を選んだときのBPM', () => {
  defineCase(
    {
      種別: '単体テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連のとき',
          When: ['BPM帯「Moderato（90〜119）」を選ぶ'],
          Then: 'BPM は 90 になる',
        },
      ],
    },
    () => {
      expect(selectBpmBand(twoBeatTripletQuarterNote, '90-119')).toBe(90);
    },
  );

  defineCase(
    {
      種別: '単体テスト',
      正常異常: '異常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['BPM帯「Vivace（150〜179）」を選ぶ'],
          Then: 'BPM帯の選択は、選べないBPM帯であることを示す失敗になる',
        },
      ],
    },
    () => {
      expect(() => selectBpmBand(oneBeatTripletQuarterNote, '150-179')).toThrow(
        RangeError,
      );
    },
  );
});

import '@testing-library/react-native/dist/matchers/extend-expect';
import { screen } from '@testing-library/react-native';
import { Viewpoint, defineCase } from '../test/defineCase';
import {
  oneBeatTripletGridTimesMs,
  pressButton,
  quarterNoteGridTimesMs,
  selectBpmBand,
  selectChart,
  setBpm,
  tapDuringPlay,
  tapsOf,
  waitForResult,
} from '../test/performanceHelpers';
import {
  RenderAppOptions,
  enterBackground,
  renderApp,
} from '../test/renderApp';

const BPM = 92;

describe('[本体:ハイスコア]ハイスコアの表示', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 92 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.49 点（BPM 92）のとき',
          When: ['メニュー画面を開く'],
          Then: 'メニュー画面のハイスコアは「94.49点（BPM 92）」と表示される',
        },
      ],
    },
    async () => {
      await renderApp({
        correctionOffsetMs: 0,
        highScores: {
          'quarterNote+oneBeatTriplet': {
            '90-119': { totalScore: 94.49, bpm: 92 },
          },
        },
      });
      await setBpm(92);
      expect(screen.getByText('94.49点（BPM 92）')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 92 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM帯 Moderato のハイスコアが 94.49 点（BPM 92）、BPM帯 Allegro のハイスコアが 80.00 点（BPM 120）のとき',
          When: [
            'メニュー画面を開く',
            'メニュー画面でBPM帯のドロップダウンから「Allegro（120〜149）」を選ぶ',
          ],
          Then: 'メニュー画面のハイスコアは「80.00点（BPM 120）」と表示される',
        },
      ],
    },
    async () => {
      await renderApp({
        correctionOffsetMs: 0,
        highScores: {
          'quarterNote+oneBeatTriplet': {
            '90-119': { totalScore: 94.49, bpm: 92 },
            '120-149': { totalScore: 80, bpm: 120 },
          },
        },
      });
      await setBpm(92);
      await selectBpmBand('Allegro（120〜149）');
      expect(screen.getByText('80.00点（BPM 120）')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 92 で、BPM帯 Moderato のハイスコアが、イーブン側が 4分音符、3連側が 1拍3連の練習パターンで 94.49 点（BPM 92）、イーブン側が 8分音符、3連側が 1拍3連の練習パターンで 70.00 点（BPM 92）のとき',
          When: [
            'メニュー画面を開く',
            'メニュー画面で左手のドロップダウンから「8分音符」を選ぶ',
          ],
          Then: 'メニュー画面のハイスコアは「70.00点（BPM 92）」と表示される',
        },
      ],
    },
    async () => {
      await renderApp({
        correctionOffsetMs: 0,
        highScores: {
          'quarterNote+oneBeatTriplet': {
            '90-119': { totalScore: 94.49, bpm: 92 },
          },
          'eighthNote+oneBeatTriplet': {
            '90-119': { totalScore: 70, bpm: 92 },
          },
        },
      });
      await setBpm(92);
      await selectChart('左手', '8分音符');
      expect(screen.getByText('70.00点（BPM 92）')).toBeOnTheScreen();
    },
  );
});

describe('[本体:ハイスコア]中断した演奏の記録', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          Given:
            '補正値が 0 ms で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 92 で、BPM帯 Moderato のハイスコアが 50.00 点（BPM 92）のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面で、3小節目まで、すべてのノーツをズレ 0ms でタップする',
            'アプリをバックグラウンドに移す',
          ],
          Then: 'メニュー画面のハイスコアは「50.00点（BPM 92）」と表示される',
        },
        {
          When: [
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個ともズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個ともズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の総合スコアは「100.00」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({
        correctionOffsetMs: 0,
        highScores: {
          'quarterNote+oneBeatTriplet': {
            '90-119': { totalScore: 50, bpm: 92 },
          },
        },
      });
      await setBpm(92);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM).slice(0, 12)),
        ...tapsOf(
          'right',
          oneBeatTripletGridTimesMs(BPM, [0, 1, 2]).slice(0, 36),
        ),
      ]);
      await enterBackground(ports);
      expect(screen.getByText('50.00点（BPM 92）')).toBeOnTheScreen();
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM)),
        ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [0, 1, 2])),
      ]);
      await waitForResult(ports, BPM);
      expect(screen.getByLabelText('総合スコア 100.00')).toBeOnTheScreen();
    },
  );
});

describe('[本体:ハイスコア]演奏後のハイスコアの更新', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 92 で、BPM帯 Moderato のハイスコアが 50.00 点（BPM 92）のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個ともズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個ともズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
            'リザルト画面で「メニューに戻る」ボタンを押す',
          ],
          Then: 'メニュー画面のハイスコアは「100.00点（BPM 92）」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({
        correctionOffsetMs: 0,
        highScores: {
          'quarterNote+oneBeatTriplet': {
            '90-119': { totalScore: 50, bpm: 92 },
          },
        },
      });
      await setBpm(92);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM)),
        ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [0, 1, 2])),
      ]);
      await waitForResult(ports, BPM);
      await pressButton('メニューに戻る');
      expect(screen.getByText('100.00点（BPM 92）')).toBeOnTheScreen();
    },
  );
});

describe('[本体:ハイスコア]ハイスコア更新の表示', () => {
  type UpdatedRow = {
    readonly highScoreGiven: string;
    readonly highScores: RenderAppOptions['highScores'];
    readonly viewpoints: readonly Viewpoint[];
  };
  const updatedRows: readonly UpdatedRow[] = [
    {
      highScoreGiven: 'ハイスコアが無いとき',
      highScores: undefined,
      viewpoints: ['件数・有無'],
    },
    {
      highScoreGiven: 'ハイスコアが 94.49 点（BPM 92）のとき',
      highScores: {
        'quarterNote+oneBeatTriplet': {
          '90-119': { totalScore: 94.49, bpm: 92 },
        },
      },
      viewpoints: [],
    },
  ];
  updatedRows.forEach(row => {
    defineCase(
      {
        種別: '部品間結合テスト',
        正常異常: '正常系',
        観点: row.viewpoints,
        steps: [
          {
            Given: `補正値が 0 ms で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 92 で、BPM帯 Moderato の${row.highScoreGiven}`,
            When: [
              'プレイ画面で「開始」ボタンを押す',
              'プレイ画面のイーブン側のタップパッドを、16個ともズレ 0ms でタップする',
              'プレイ画面の3連側のタップパッドを、48個ともズレ 0ms でタップする',
              'リザルト画面が表示されるまで待つ',
            ],
            Then: 'リザルト画面に、「ハイスコア更新」が表示される',
          },
        ],
      },
      async () => {
        const { ports } = await renderApp({
          correctionOffsetMs: 0,
          highScores: row.highScores,
        });
        await setBpm(92);
        await pressButton('はじめる');
        await pressButton('開始');
        await tapDuringPlay(ports, BPM, [
          ...tapsOf('left', quarterNoteGridTimesMs(BPM)),
          ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [0, 1, 2])),
        ]);
        await waitForResult(ports, BPM);
        expect(screen.getByText('ハイスコア更新')).toBeOnTheScreen();
      },
    );
  });
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 92 で、BPM帯 Moderato のハイスコアが 100.00 点（BPM 92）のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個ともズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個のうち24個だけズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面に、「ハイスコア更新」は表示されない',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({
        correctionOffsetMs: 0,
        highScores: {
          'quarterNote+oneBeatTriplet': {
            '90-119': { totalScore: 100, bpm: 92 },
          },
        },
      });
      await setBpm(92);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM)),
        ...tapsOf(
          'right',
          oneBeatTripletGridTimesMs(BPM, [0, 1, 2]).slice(0, 24),
        ),
      ]);
      await waitForResult(ports, BPM);
      expect(screen.queryByText('ハイスコア更新')).toBeNull();
    },
  );
});

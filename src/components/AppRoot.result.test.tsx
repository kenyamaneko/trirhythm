import '@testing-library/react-native/dist/matchers/extend-expect';
import { screen, within } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import {
  oneBeatTripletGridTimesMs,
  pressButton,
  quarterNoteGridTimesMs,
  selectChart,
  setBpm,
  tapDuringPlay,
  tapsOf,
  waitForResult,
} from '../test/performanceHelpers';
import { renderApp } from '../test/renderApp';

const BPM = 100;

describe('[本体:リザルト]総合スコアの表示', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個をズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個のうち24個をズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の総合スコアは「75.00」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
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
      expect(screen.getByText('75.00')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個をズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、ノーツ32個をズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、16個の休符のうち1個をタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の総合スコアは「98.96」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await selectChart('右手', '1拍3連（休符あり）');
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM)),
        ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [1, 2])),
        ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [0]).slice(0, 1)),
      ]);
      await waitForResult(ports, BPM);
      expect(screen.getByText('98.96')).toBeOnTheScreen();
    },
  );
});

describe('[本体:リザルト]左右別のスコアの表示', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'メニュー画面で「左右を入れ替え」ボタンを押す',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個をすべてズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個のうち24個をズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「イーブン（右）」のスコアは「100.00」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('左右を入れ替え');
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('right', quarterNoteGridTimesMs(BPM)),
        ...tapsOf(
          'left',
          oneBeatTripletGridTimesMs(BPM, [0, 1, 2]).slice(0, 24),
        ),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^イーブン（[左右]）/));
      expect(row.getByText('イーブン（右）')).toBeOnTheScreen();
      expect(row.getByText('100.00')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'メニュー画面で「左右を入れ替え」ボタンを押す',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個をすべてズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個のうち24個をズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「3連（左）」のスコアは「50.00」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('左右を入れ替え');
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('right', quarterNoteGridTimesMs(BPM)),
        ...tapsOf(
          'left',
          oneBeatTripletGridTimesMs(BPM, [0, 1, 2]).slice(0, 24),
        ),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^3連（[左右]）/));
      expect(row.getByText('3連（左）')).toBeOnTheScreen();
      expect(row.getByText('50.00')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個をすべてズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個のうち24個をズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「イーブン（左）」のスコアは「100.00」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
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
      const row = within(screen.getByLabelText(/^イーブン（[左右]）/));
      expect(row.getByText('イーブン（左）')).toBeOnTheScreen();
      expect(row.getByText('100.00')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個をすべてズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、48個のうち24個をズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「3連（右）」のスコアは「50.00」と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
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
      const row = within(screen.getByLabelText(/^3連（[左右]）/));
      expect(row.getByText('3連（右）')).toBeOnTheScreen();
      expect(row.getByText('50.00')).toBeOnTheScreen();
    },
  );
});

describe('[本体:リザルト]判定数の表示', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個のうち 10個をズレ 0ms、3個をズレ +40ms、2個をズレ +60ms、1個をズレ +80ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「イーブン（左）」の判定数は、PERFECT 10・GREAT 3・GOOD 2・BAD 1・MISS 0 と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM).slice(0, 10)),
        ...tapsOf('left', quarterNoteGridTimesMs(BPM).slice(10, 13), 40),
        ...tapsOf('left', quarterNoteGridTimesMs(BPM).slice(13, 15), 60),
        ...tapsOf('left', quarterNoteGridTimesMs(BPM).slice(15, 16), 80),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^イーブン（[左右]）/));
      expect(row.getByText('イーブン（左）')).toBeOnTheScreen();
      expect(
        row.getByText('PERFECT 10・GREAT 3・GOOD 2・BAD 1・MISS 0'),
      ).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個のうち 13個をズレ 0ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「イーブン（左）」の判定数は、PERFECT 13・GREAT 0・GOOD 0・BAD 0・MISS 3 と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM).slice(0, 13)),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^イーブン（[左右]）/));
      expect(row.getByText('イーブン（左）')).toBeOnTheScreen();
      expect(
        row.getByText('PERFECT 13・GREAT 0・GOOD 0・BAD 0・MISS 3'),
      ).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の3連側のタップパッドを、48個をすべてズレ +10ms でタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「3連（右）」の判定数は、PERFECT 48・GREAT 0・GOOD 0・BAD 0・MISS 0 と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [0, 1, 2]), 10),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^3連（[左右]）/));
      expect(row.getByText('3連（右）')).toBeOnTheScreen();
      expect(
        row.getByText('PERFECT 48・GREAT 0・GOOD 0・BAD 0・MISS 0'),
      ).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面のイーブン側のタップパッドを、16個をズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、ノーツ32個をズレ 0ms でタップする',
            'プレイ画面の3連側のタップパッドを、16個の休符のうち2個をタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「3連（右）」の判定数は、PERFECT 32・GREAT 0・GOOD 0・BAD 0・MISS 2 と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await selectChart('右手', '1拍3連（休符あり）');
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM)),
        ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [1, 2])),
        ...tapsOf('right', oneBeatTripletGridTimesMs(BPM, [0]).slice(0, 2)),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^3連（[左右]）/));
      expect(row.getByText('3連（右）')).toBeOnTheScreen();
      expect(
        row.getByText('PERFECT 32・GREAT 0・GOOD 0・BAD 0・MISS 2'),
      ).toBeOnTheScreen();
    },
  );
});

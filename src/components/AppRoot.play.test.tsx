import '@testing-library/react-native/dist/matchers/extend-expect';
import { screen, within } from '@testing-library/react-native';
import { FakePorts } from '../test/fakePorts';
import { defineCase } from '../test/defineCase';
import {
  oneBeatTripletGridTimesMs,
  pressButton,
  quarterNoteGridTimesMs,
  selectChart,
  setBpm,
  tapDuringPlay,
  tapsOf,
  waitForCountIn,
  waitForResult,
} from '../test/performanceHelpers';
import { renderApp } from '../test/renderApp';

const BPM = 100;

function demoOffsetsMs(ports: FakePorts, part: 'evenPart' | 'tripletPart') {
  return ports.demoPlayer.sounds
    .filter(sound => sound.part === part)
    .map(sound => sound.offsetMs)
    .sort((a, b) => a - b);
}

type DotKind = '黒丸' | '白抜きの丸';

const DOT_KIND_BY_LABEL: Record<string, DotKind> = {
  タップする位置: '黒丸',
  休符の位置: '白抜きの丸',
};

/** パッドに並んでいる丸の種類を、左から順に返す */
function dotKindsOfPad(padName: string): DotKind[] {
  const pad = within(screen.getByRole('button', { name: padName }));
  return pad
    .getAllByLabelText(/^(タップする位置|休符の位置)$/)
    .map(dot => DOT_KIND_BY_LABEL[String(dot.props.accessibilityLabel)]);
}

/** 4拍ぶん、同じ並びを繰り返した丸の種類 */
function repeatedBeats(dotKinds: DotKind[]): DotKind[] {
  return Array.from({ length: 4 }, () => dotKinds).flat();
}

describe('[本体:演奏]演奏中の音', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'カウントインと4小節の演奏が終わるまで待つ',
          ],
          Then: '鳴ったクリックは、4分のクリック 20回だけになる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await waitForResult(ports, BPM);
      expect(ports.clickPlayer.calls.map(call => call.clickOffsetsMs)).toEqual([
        [
          0, 600, 1200, 1800, 2400, 3000, 3600, 4200, 4800, 5400, 6000, 6600,
          7200, 7800, 8400, 9000, 9600, 10200, 10800, 11400,
        ],
      ]);
    },
  );
});

describe('[本体:演奏]お手本の再生', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['プレイ画面でお手本の再生ボタンを押す'],
          Then: 'お手本は、イーブン側と3連側の音が重なって鳴る',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('お手本を再生');
      expect({
        even: demoOffsetsMs(ports, 'evenPart'),
        triplet: demoOffsetsMs(ports, 'tripletPart'),
      }).toEqual({
        even: [0, 600, 1200, 1800],
        triplet: [
          0, 200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200,
        ],
      });
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['プレイ画面でお手本の再生ボタンを押す'],
          Then: 'お手本は、2400msごとに繰り返し鳴る',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('お手本を再生');
      expect(ports.demoPlayer.barLengthMs).toBe(2400);
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: ['プレイ画面でお手本の再生ボタンを押す'],
          Then: 'お手本の3連側の音は、0ms・600ms・1200ms・1800msで鳴らない',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await selectChart('右手', '1拍3連（休符あり）');
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('お手本を再生');
      expect(demoOffsetsMs(ports, 'tripletPart')).toEqual([
        200, 400, 800, 1000, 1400, 1600, 2000, 2200,
      ]);
    },
  );
});

describe('[本体:演奏]お手本の停止', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面でお手本の再生ボタンを押す',
            'プレイ画面でお手本の停止ボタンを押す',
          ],
          Then: 'お手本の音が止まる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('お手本を再生');
      await pressButton('お手本を止める');
      expect(ports.demoPlayer.isPlaying).toBe(false);
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'プレイ画面でお手本の再生ボタンを押す',
            'プレイ画面でお手本の停止ボタンを押す',
            'プレイ画面でお手本の再生ボタンを押す',
          ],
          Then: 'お手本は、1小節の頭から鳴る',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('お手本を再生');
      const firstSounds = [...ports.demoPlayer.sounds];
      await pressButton('お手本を止める');
      await pressButton('お手本を再生');
      expect({
        isPlaying: ports.demoPlayer.isPlaying,
        startCallCount: ports.demoPlayer.startCallCount,
        sounds: ports.demoPlayer.sounds,
        barLengthMs: ports.demoPlayer.barLengthMs,
      }).toEqual({
        isPlaying: true,
        startCallCount: 2,
        sounds: firstSounds,
        barLengthMs: 2400,
      });
    },
  );
});

describe('[本体:演奏]お手本の再生中の表示', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['プレイ画面でお手本の再生ボタンを押す'],
          Then: 'プレイ画面のお手本の枠のボタンは、停止ボタンに変わる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('お手本を再生');
      expect(
        screen.getByRole('button', { name: 'お手本を止める' }),
      ).toBeOnTheScreen();
      expect(
        screen.queryByRole('button', { name: 'お手本を再生' }),
      ).not.toBeOnTheScreen();
    },
  );
});

describe('[本体:演奏]タップパッドのプレビュー', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面のイーブン側のタップパッドの各拍に、黒丸が 1 つずつ、合計 4 つ並ぶ',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await pressButton('はじめる');
      expect(dotKindsOfPad('イーブン（左）')).toEqual(repeatedBeats(['黒丸']));
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面の3連側のタップパッドの各拍に、黒丸が 3 つずつ、合計 12 個並ぶ',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await pressButton('はじめる');
      expect(dotKindsOfPad('3連（右）')).toEqual(
        repeatedBeats(['黒丸', '黒丸', '黒丸']),
      );
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連（休符あり）のとき',
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面の3連側のタップパッドの各拍の 1つ目の丸は、白抜きの丸になる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await selectChart('右手', '1拍3連（休符あり）');
      await pressButton('はじめる');
      expect(dotKindsOfPad('3連（右）')).toEqual(
        repeatedBeats(['白抜きの丸', '黒丸', '黒丸']),
      );
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 8分音符（休符あり）、3連側が 1拍3連のとき',
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面のイーブン側のタップパッドの各拍に、白抜きの丸、黒丸の順に並ぶ',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await selectChart('左手', '8分音符（休符あり）');
      await pressButton('はじめる');
      expect(dotKindsOfPad('イーブン（左）')).toEqual(
        repeatedBeats(['白抜きの丸', '黒丸']),
      );
    },
  );
});

describe('[本体:演奏]左右の割り当てのプレビュー', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面の左のタップパッドの各拍に、黒丸が 1 つずつ並ぶ',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await pressButton('はじめる');
      expect(dotKindsOfPad('イーブン（左）')).toEqual(repeatedBeats(['黒丸']));
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'メニュー画面で「左右を入れ替え」ボタンを押す',
            'メニュー画面で「はじめる」ボタンを押す',
          ],
          Then: 'プレイ画面の左のタップパッドの各拍に、黒丸が 3 つずつ並ぶ',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await pressButton('左右を入れ替え');
      await pressButton('はじめる');
      expect(dotKindsOfPad('3連（左）')).toEqual(
        repeatedBeats(['黒丸', '黒丸', '黒丸']),
      );
    },
  );
});

describe('[本体:演奏]左右の割り当ての判定への反映', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が 0 ms で、左がイーブン、右が3連の割り当てのとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            '左のタップパッドを、イーブン側の最初のグリッドの時刻にタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「イーブン（左）」の PERFECT の判定数は 1 と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf('left', quarterNoteGridTimesMs(BPM).slice(0, 1)),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^イーブン（[左右]）/));
      expect(row.getByText('イーブン（左）')).toBeOnTheScreen();
      expect(row.getByText(/PERFECT 1・/)).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が 0 ms で、左がイーブン、右が3連の割り当てのとき',
          When: [
            'プレイ画面で「開始」ボタンを押す',
            '右のタップパッドを、3連側の最初のグリッドの時刻にタップする',
            'リザルト画面が表示されるまで待つ',
          ],
          Then: 'リザルト画面の「3連（右）」の PERFECT の判定数は 1 と表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await tapDuringPlay(ports, BPM, [
        ...tapsOf(
          'right',
          oneBeatTripletGridTimesMs(BPM, [0, 1, 2]).slice(0, 1),
        ),
      ]);
      await waitForResult(ports, BPM);
      const row = within(screen.getByLabelText(/^3連（[左右]）/));
      expect(row.getByText('3連（右）')).toBeOnTheScreen();
      expect(row.getByText(/PERFECT 1・/)).toBeOnTheScreen();
    },
  );
});

describe('[本体:演奏]左右の入れ替え', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '左がイーブン、右が3連の割り当てのとき',
          When: ['メニュー画面で「左右を入れ替え」ボタンを押す'],
          Then: 'メニュー画面の左手の見出しの横に、「3連」が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await pressButton('左右を入れ替え');
      expect(screen.getByLabelText('左手は3連側')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '左がイーブン、右が3連の割り当てのとき',
          When: ['メニュー画面で「左右を入れ替え」ボタンを押す'],
          Then: 'メニュー画面の右手の見出しの横に、「イーブン」が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await pressButton('左右を入れ替え');
      expect(screen.getByLabelText('右手はイーブン側')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '左がイーブン、右が3連の割り当てのとき',
          When: [
            'メニュー画面で「左右を入れ替え」ボタンを押す',
            'メニュー画面で「左右を入れ替え」ボタンを押す',
          ],
          Then: 'メニュー画面の左手の見出しの横に、「イーブン」が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await pressButton('左右を入れ替え');
      await pressButton('左右を入れ替え');
      expect(screen.getByLabelText('左手はイーブン側')).toBeOnTheScreen();
    },
  );
});

describe('[本体:演奏]同じ練習パターンとBPMでのやり直し', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、練習パターンが、イーブン側が 8分音符、3連側が 1拍3連で、BPM が 100 のとき',
          When: [
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'カウントインと4小節の演奏が終わるまで待つ',
            'リザルト画面で「もう一度」ボタンを押す',
          ],
          Then: 'プレイ画面のイーブン側のタップパッドの各拍に、黒丸が 2 つずつ並ぶ',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await selectChart('左手', '8分音符');
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await waitForResult(ports, BPM);
      await pressButton('もう一度');
      expect(dotKindsOfPad('イーブン（左）')).toEqual(
        repeatedBeats(['黒丸', '黒丸']),
      );
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '補正値が 0 ms で、練習パターンが、イーブン側が 8分音符、3連側が 1拍3連で、BPM が 100 のとき',
          When: [
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'カウントインと4小節の演奏が終わるまで待つ',
            'リザルト画面で「もう一度」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'カウントインが終わるまで待つ',
          ],
          Then: '鳴ったクリックは、600ms 間隔になる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await selectChart('左手', '8分音符');
      await setBpm(100);
      await pressButton('はじめる');
      await pressButton('開始');
      await waitForResult(ports, BPM);
      await pressButton('もう一度');
      await pressButton('開始');
      await waitForCountIn(ports, BPM);
      expect(ports.clickPlayer.lastCall?.clickOffsetsMs).toEqual([
        0, 600, 1200, 1800, 2400, 3000, 3600, 4200, 4800, 5400, 6000, 6600,
        7200, 7800, 8400, 9000, 9600, 10200, 10800, 11400,
      ]);
    },
  );
});

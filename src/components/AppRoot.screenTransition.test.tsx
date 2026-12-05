import { fireEvent, screen } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import {
  advanceTimeTo,
  enterBackground,
  pressBack,
  renderApp,
  tapTimingCorrectionPad,
} from '../test/renderApp';
import { FakePorts } from '../test/fakePorts';

const BEAT_MS = 600;
const CLICK_COUNT = 20;
const RESULT_DELAY_MS = 200;
const MEASUREMENT_END_MS = 19 * BEAT_MS;

async function press(role: 'button' | 'link', name: string) {
  await fireEvent.press(screen.getByRole(role, { name }));
}

const MEASUREMENT_DEVIATIONS_MS = [
  10, 14, 18, 20, 22, 23, 24, 24, 24, 25, 26, 28, 30, 32, 34, 38,
];
const WARM_UP_BEATS = 4;

async function measureTimingCorrection(ports: FakePorts) {
  await press('button', '測定する');
  const { firstClickTimeMs } = ports.clickPlayer.lastCall!;
  for (const [index, deviationMs] of MEASUREMENT_DEVIATIONS_MS.entries()) {
    await tapTimingCorrectionPad(
      ports,
      firstClickTimeMs + (WARM_UP_BEATS + index) * BEAT_MS + deviationMs,
    );
  }
  await advanceTimeTo(
    ports,
    firstClickTimeMs + MEASUREMENT_END_MS + RESULT_DELAY_MS,
  );
}

async function startPlaying(ports: FakePorts) {
  await press('button', 'はじめる');
  await press('button', '開始');
  return ports.clickPlayer.lastCall!.firstClickTimeMs;
}

async function waitForPlayEnd(ports: FakePorts, firstClickTimeMs: number) {
  await advanceTimeTo(
    ports,
    firstClickTimeMs + CLICK_COUNT * BEAT_MS + RESULT_DELAY_MS,
  );
}

async function showResult(ports: FakePorts) {
  const firstClickTimeMs = await startPlaying(ports);
  await waitForPlayEnd(ports, firstClickTimeMs);
}

const SCREEN_MARKERS = {
  menu: () => screen.getByRole('button', { name: 'はじめる' }),
  play: () => screen.getByRole('button', { name: '開始' }),
  result: () => screen.getByText('総合スコア'),
  settings: () => screen.getByRole('header', { name: '設定' }),
  timingCorrection: () => screen.getByRole('button', { name: '測定する' }),
} as const;

function expectScreen(name: keyof typeof SCREEN_MARKERS) {
  expect(SCREEN_MARKERS[name]()).toBeOnTheScreen();
}

const FAILURE_NOTICE = /うまくいきませんでした/;

describe('[本体:画面遷移]起動時の保存データの読み込みの失敗', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          Given: '保存データの読み込みが失敗するとき',
          When: ['アプリを起動する'],
          Then: '「うまくいきませんでした」の案内が表示される',
        },
        {
          When: ['「うまくいきませんでした」の案内を押す'],
          Then: '「うまくいきませんでした」の案内は表示されない',
        },
      ],
    },
    async () => {
      jest.spyOn(console, 'error').mockImplementation();
      await renderApp({
        correctionOffsetMs: 0,
        beforeRender: ports => {
          jest
            .spyOn(ports.storage, 'loadCorrectionOffset')
            .mockRejectedValue(new Error('ダミー'));
        },
      });
      expect(screen.getByText(FAILURE_NOTICE)).toBeOnTheScreen();
      await fireEvent.press(screen.getByText(FAILURE_NOTICE));
      expect(screen.queryByText(FAILURE_NOTICE)).toBeNull();
    },
  );
});

describe('[本体:画面遷移]起動からタイミング補正画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: ['アプリを起動する'],
          Then: 'タイミング補正画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp();
      expectScreen('timingCorrection');
    },
  );
});

describe('[本体:画面遷移]起動からメニュー画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      expectScreen('menu');
    },
  );
});

describe('[本体:画面遷移]初回のタイミング補正画面からメニュー画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドで、測定の16拍を、ズレ +10・+14・+18・+20・+22・+23・+24・+24・+24・+25・+26・+28・+30・+32・+34・+38ms でタップする',
            'タイミング補正画面で「保存」ボタンを押す',
          ],
          Then: 'メニュー画面が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      await measureTimingCorrection(ports);
      await press('button', '保存');
      expectScreen('menu');
    },
  );
});

describe('[本体:画面遷移]メニュー画面から設定画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['メニュー画面で設定ボタンを押す'],
          Then: '設定画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await press('button', '設定');
      expectScreen('settings');
    },
  );
});

describe('[本体:画面遷移]設定画面からメニュー画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['設定画面で戻るボタンを押す'],
          Then: 'メニュー画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await press('button', '設定');
      await press('button', '戻る');
      expectScreen('menu');
    },
  );
});

describe('[本体:画面遷移]メニュー画面からプレイ画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await press('button', 'はじめる');
      expectScreen('play');
    },
  );
});

describe('[本体:画面遷移]プレイ画面からメニュー画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'プレイ画面で演奏を始める前のとき',
          When: ['プレイ画面で戻るボタンを押す'],
          Then: 'メニュー画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await press('button', 'はじめる');
      await press('button', '戻る');
      expectScreen('menu');
    },
  );
});

describe('[本体:画面遷移]プレイ画面からリザルト画面', () => {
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
          Then: 'リザルト画面が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await showResult(ports);
      expectScreen('result');
    },
  );
});

describe('[本体:画面遷移]リザルト画面からメニュー画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['リザルト画面で「メニューに戻る」ボタンを押す'],
          Then: 'メニュー画面が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await showResult(ports);
      await press('button', 'メニューに戻る');
      expectScreen('menu');
    },
  );
});

describe('[本体:画面遷移]リザルト画面からプレイ画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['リザルト画面で「もう一度」ボタンを押す'],
          Then: 'プレイ画面が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await showResult(ports);
      await press('button', 'もう一度');
      expectScreen('play');
    },
  );
});

describe('[本体:画面遷移]設定画面からタイミング補正画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['設定画面でタイミング補正の項目を押す'],
          Then: 'タイミング補正画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await press('button', '設定');
      await press('button', 'タイミング補正');
      expectScreen('timingCorrection');
    },
  );
});

describe('[本体:画面遷移]タイミング補正画面から設定画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: [
            'アプリを起動する',
            'メニュー画面で設定ボタンを押す',
            '設定画面でタイミング補正の項目を押す',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドで、測定の16拍を、ズレ +10・+14・+18・+20・+22・+23・+24・+24・+24・+25・+26・+28・+30・+32・+34・+38ms でタップする',
            'タイミング補正画面で「保存」ボタンを押す',
          ],
          Then: '設定画面が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await press('button', '設定');
      await press('button', 'タイミング補正');
      await measureTimingCorrection(ports);
      await press('button', '保存');
      expectScreen('settings');
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '設定画面から開いたタイミング補正画面を表示しているとき',
          When: ['タイミング補正画面で戻るボタンを押す'],
          Then: '設定画面が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await press('button', '設定');
      await press('button', 'タイミング補正');
      await press('button', '戻る');
      expectScreen('settings');
    },
  );
});

describe('[本体:画面遷移]演奏中の戻る操作', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面で端末の戻る操作をする',
          ],
          Then: 'プレイ画面が表示されたままになる',
        },
        {
          When: ['カウントインと4小節の演奏が終わるまで待つ'],
          Then: 'リザルト画面が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await press('button', 'はじめる');
      await press('button', '開始');
      const firstClickTimeMs = ports.clickPlayer.lastCall!.firstClickTimeMs;
      await pressBack(ports);
      expectScreen('play');
      await waitForPlayEnd(ports, firstClickTimeMs);
      expectScreen('result');
    },
  );
});

describe('[本体:画面遷移]演奏中のバックグラウンド移行', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          When: [
            'プレイ画面で「開始」ボタンを押す',
            'アプリをバックグラウンドに移す',
          ],
          Then: 'メニュー画面が表示される',
        },
        {
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await startPlaying(ports);
      await enterBackground(ports);
      expectScreen('menu');
      await press('button', 'はじめる');
      expectScreen('play');
    },
  );
});

import { fireEvent, screen } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { FakePorts } from '../test/fakePorts';
import {
  advanceTimeTo,
  renderApp,
  tapTimingCorrectionPad,
} from '../test/renderApp';

const BEAT_MS = 600;
const PLAY_BEAT_COUNT = 20;
const RESULT_DELAY_MS = 200;
const SAVED_CORRECTION_OFFSET_MS = 0;
const WARM_UP_BEAT_COUNT = 4;
const TOTAL_MEASUREMENT_BEAT_COUNT = 20;
const MEASUREMENT_DEVIATIONS_MS = [
  10, 14, 18, 20, 22, 23, 24, 24, 24, 25, 26, 28, 30, 32, 34, 38,
];

async function renderAppWithSavedCorrection(): Promise<FakePorts> {
  const { ports } = await renderApp({
    correctionOffsetMs: SAVED_CORRECTION_OFFSET_MS,
  });
  return ports;
}

async function openPlayScreen(): Promise<FakePorts> {
  const ports = await renderAppWithSavedCorrection();
  await fireEvent.press(screen.getByRole('button', { name: 'はじめる' }));
  return ports;
}

async function openSettingsScreen(): Promise<FakePorts> {
  const ports = await renderAppWithSavedCorrection();
  await fireEvent.press(screen.getByRole('button', { name: '設定' }));
  return ports;
}

async function openResultScreen(): Promise<void> {
  const ports = await openPlayScreen();
  await fireEvent.press(screen.getByRole('button', { name: '開始' }));
  const { firstClickTimeMs } = ports.clickPlayer.lastCall!;
  await advanceTimeTo(
    ports,
    firstClickTimeMs + PLAY_BEAT_COUNT * BEAT_MS + RESULT_DELAY_MS,
  );
}

async function startMeasurementOnFirstLaunch(): Promise<{
  ports: FakePorts;
  firstClickTimeMs: number;
}> {
  const { ports } = await renderApp();
  await fireEvent.press(screen.getByRole('button', { name: '測定する' }));
  return {
    ports,
    firstClickTimeMs: ports.clickPlayer.lastCall!.firstClickTimeMs,
  };
}

async function finishMeasurementWithTaps(
  ports: FakePorts,
  firstClickTimeMs: number,
): Promise<void> {
  for (const [index, deviationMs] of MEASUREMENT_DEVIATIONS_MS.entries()) {
    await tapTimingCorrectionPad(
      ports,
      firstClickTimeMs + (WARM_UP_BEAT_COUNT + index) * BEAT_MS + deviationMs,
    );
  }
  await advanceTimeTo(
    ports,
    firstClickTimeMs +
      (TOTAL_MEASUREMENT_BEAT_COUNT - 1) * BEAT_MS +
      RESULT_DELAY_MS,
  );
}

describe('[本体:画面構成]メニュー画面の要素の配置', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、設定ボタンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByRole('button', { name: '設定' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、BPM帯のドロップダウンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByRole('combobox', { name: 'BPM帯' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、現在のBPM表示が表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByText(/^\d+$/)).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、BPM の「−」ボタンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByRole('button', { name: '−' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、BPM の「＋」ボタンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByRole('button', { name: '＋' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、「左右を入れ替え」ボタンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(
        screen.getByRole('button', { name: '左右を入れ替え' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、「左手」の見出しが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByText('左手')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、「右手」の見出しが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByText('右手')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、左手の見出しの横の、イーブン側か3連側かを示す表示が表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByLabelText(/^左手は/)).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、右手の見出しの横の、イーブン側か3連側かを示す表示が表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByLabelText(/^右手は/)).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、左手のドロップダウンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByRole('combobox', { name: '左手' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、右手のドロップダウンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByRole('combobox', { name: '右手' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、選択中の練習パターンとBPM帯のハイスコア（達成時のBPM付き）が表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(screen.getByText(/記録なし/)).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面に、「はじめる」ボタンが表示される',
        },
      ],
    },
    async () => {
      await renderAppWithSavedCorrection();
      expect(
        screen.getByRole('button', { name: 'はじめる' }),
      ).toBeOnTheScreen();
    },
  );
});

describe('[本体:画面構成]プレイ画面の要素の配置', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面に、戻るボタンが表示される',
        },
      ],
    },
    async () => {
      await openPlayScreen();
      expect(screen.getByRole('button', { name: '戻る' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面に、「お手本」と書いた枠が表示される',
        },
      ],
    },
    async () => {
      await openPlayScreen();
      expect(screen.getByText('お手本')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面に、お手本の再生ボタンが表示される',
        },
      ],
    },
    async () => {
      await openPlayScreen();
      expect(
        screen.getByRole('button', { name: 'お手本を再生' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面に、「開始」ボタンが表示される',
        },
      ],
    },
    async () => {
      await openPlayScreen();
      expect(screen.getByRole('button', { name: '開始' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面に、現在の拍を示す 4個のドットが表示される',
        },
      ],
    },
    async () => {
      await openPlayScreen();
      const beatDots = screen.getAllByLabelText(/^[1-4]拍目$/, {
        includeHiddenElements: true,
      });
      expect(beatDots).toHaveLength(4);
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面に、左のタップパッドが表示される',
        },
      ],
    },
    async () => {
      await openPlayScreen();
      expect(screen.getByRole('button', { name: /（左）/ })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面に、右のタップパッドが表示される',
        },
      ],
    },
    async () => {
      await openPlayScreen();
      expect(screen.getByRole('button', { name: /（右）/ })).toBeOnTheScreen();
    },
  );
});

describe('[本体:画面構成]リザルト画面の要素の配置', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'カウントインと4小節の演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面に、「メニューに戻る」ボタンが表示される',
        },
      ],
    },
    async () => {
      await openResultScreen();
      expect(
        screen.getByRole('button', { name: 'メニューに戻る' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'カウントインと4小節の演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面に、「もう一度」ボタンが表示される',
        },
      ],
    },
    async () => {
      await openResultScreen();
      expect(
        screen.getByRole('button', { name: 'もう一度' }),
      ).toBeOnTheScreen();
    },
  );
});

describe('[本体:画面構成]設定画面の要素の配置', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、戻るボタンが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(screen.getByRole('button', { name: '戻る' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、「設定」の見出しが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(screen.getByRole('header', { name: '設定' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、音量のスライダーが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(
        screen.getByRole('adjustable', { name: '音量' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、音量の現在値が表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(screen.getByText(/^\d+%$/)).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、「タイミング補正」の項目が表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(
        screen.getByRole('button', { name: 'タイミング補正' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、「利用規約」のリンクが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(screen.getByRole('link', { name: '利用規約' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、「プライバシーポリシー」のリンクが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(
        screen.getByRole('link', { name: 'プライバシーポリシー' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、「お問い合わせ」のリンクが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(
        screen.getByRole('link', { name: 'お問い合わせ' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、開発者名「Key and Notes」が表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(screen.getByText('Key and Notes')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: ['アプリを起動する', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面に、「バージョン」の見出しが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      expect(screen.getByText('バージョン')).toBeOnTheScreen();
    },
  );
});

describe('[本体:画面構成]タイミング補正画面の要素の配置', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: ['アプリを起動する'],
          Then: 'タイミング補正画面に、戻るボタンは表示されない',
        },
      ],
    },
    async () => {
      await renderApp();
      expect(
        screen.queryByRole('button', { name: '戻る' }),
      ).not.toBeOnTheScreen();
    },
  );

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
          ],
          Then: 'タイミング補正画面に、戻るボタンが表示される',
        },
      ],
    },
    async () => {
      await openSettingsScreen();
      await fireEvent.press(
        screen.getByRole('button', { name: 'タイミング補正' }),
      );
      expect(screen.getByRole('button', { name: '戻る' })).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: ['アプリを起動する'],
          Then: 'タイミング補正画面に、「クリックに合わせて、片手でタップしてください」の案内が表示される',
        },
      ],
    },
    async () => {
      await renderApp();
      expect(screen.getByText(/片手でタップ/)).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: ['アプリを起動する'],
          Then: 'タイミング補正画面に、「測定する」ボタンが表示される',
        },
      ],
    },
    async () => {
      await renderApp();
      expect(
        screen.getByRole('button', { name: '測定する' }),
      ).toBeOnTheScreen();
    },
  );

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
          ],
          Then: 'タイミング補正画面に、タップパッドが表示される',
        },
      ],
    },
    async () => {
      await startMeasurementOnFirstLaunch();
      expect(
        screen.getByRole('button', { name: 'タップパッド' }),
      ).toBeOnTheScreen();
    },
  );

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
          ],
          Then: 'タイミング補正画面に、「測定完了」の表示が表示される',
        },
      ],
    },
    async () => {
      const { ports, firstClickTimeMs } = await startMeasurementOnFirstLaunch();
      await finishMeasurementWithTaps(ports, firstClickTimeMs);
      expect(screen.getByText(/測定完了/)).toBeOnTheScreen();
    },
  );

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
          ],
          Then: 'タイミング補正画面に、「測り直す」ボタンが表示される',
        },
      ],
    },
    async () => {
      const { ports, firstClickTimeMs } = await startMeasurementOnFirstLaunch();
      await finishMeasurementWithTaps(ports, firstClickTimeMs);
      expect(
        screen.getByRole('button', { name: '測り直す' }),
      ).toBeOnTheScreen();
    },
  );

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
          ],
          Then: 'タイミング補正画面に、「保存」ボタンが表示される',
        },
      ],
    },
    async () => {
      const { ports, firstClickTimeMs } = await startMeasurementOnFirstLaunch();
      await finishMeasurementWithTaps(ports, firstClickTimeMs);
      expect(screen.getByRole('button', { name: '保存' })).toBeOnTheScreen();
    },
  );
});

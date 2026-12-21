import '@testing-library/react-native/dist/matchers/extend-expect';
import { screen, within } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { setUpDeviceStorage } from '../test/deviceBoundary';
import {
  expectNoticeDialog,
  expectNoNoticeDialog,
  pressEnabledButton,
  pressLink,
  silenceExpectedLogs,
  tapAllGridsOnTime,
  tapTimingCorrectionClicks,
  setUpFakeTimersForUserEvents,
  waitForNoticeDialog,
  waitForMeasurementEnd,
  waitForResultScreen,
} from '../test/operations';
import { touchVolumeSlider } from '../test/renderApp';
import { reopenApp, startApp } from '../test/startApp';

setUpFakeTimersForUserEvents();

setUpDeviceStorage();

beforeEach(silenceExpectedLogs);

describe('[リカバリーテスト]演奏結果の保存の失敗', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、ハイスコアの記録が無く、端末へのハイスコアの保存が最初の1回だけ失敗するとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
            'プレイ画面の通知ダイアログで、「OK」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面が表示される',
        },
      ],
    },
    async () => {
      const { device } = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstHighScoreSave(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(device);
      await waitForNoticeDialog(device);
      await pressEnabledButton('OK');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(device);
      await waitForResultScreen(device);

      expect(screen.getByText('総合スコア')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、ハイスコアの記録が無く、端末へのハイスコアの保存が最初の1回だけ失敗するとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'プレイ画面の通知ダイアログで、「OK」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面に、通知ダイアログが表示されない',
        },
      ],
    },
    async () => {
      const { device } = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstHighScoreSave(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(device);
      await waitForNoticeDialog(device);

      expectNoticeDialog('プレイ画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(device);
      await waitForResultScreen(device);

      expectNoNoticeDialog('リザルト画面');
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で保存されていて、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 100 で、ハイスコアの記録が無く、端末へのハイスコアの保存が最初の1回だけ失敗するとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
            'プレイ画面の通知ダイアログで、「OK」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
            'アプリを開き直す',
          ],
          Then: 'メニュー画面のハイスコアは「100.00点（BPM 100）」と表示される',
        },
      ],
    },
    async () => {
      const app = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstHighScoreSave(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(app.device);
      await waitForNoticeDialog(app.device);
      await pressEnabledButton('OK');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(app.device);
      await waitForResultScreen(app.device);
      await reopenApp(app);

      expect(screen.getByText('100.00点（BPM 100）')).toBeOnTheScreen();
    },
  );
});

describe('[リカバリーテスト]設定の保存の失敗', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、端末への音量の保存が最初の1回だけ失敗するとき',
          When: [
            'アプリを起動する',
            'メニュー画面で設定ボタンを押す',
            '設定画面の音量のスライダーの中央を押す',
          ],
          Then: '設定画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            '設定画面の通知ダイアログで、「OK」ボタンを押す',
            '設定画面の音量のスライダーの左端を押す',
          ],
          Then: '設定画面に、通知ダイアログが表示されない',
        },
        {
          When: ['アプリを開き直す', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面の音量は「0%」と表示される',
        },
      ],
    },
    async () => {
      const app = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstVolumeSave(),
      });
      await pressEnabledButton('設定');
      await touchVolumeSlider(50);

      expectNoticeDialog('設定画面');

      await pressEnabledButton('OK');
      await touchVolumeSlider(0);

      expectNoNoticeDialog('設定画面');

      await reopenApp(app);
      await pressEnabledButton('設定');

      expect(screen.getByText('0%')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていなくて、端末への補正値の保存が最初の1回だけ失敗するとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドを、5拍目から20拍目のクリックからのズレ +30 ms で1回ずつタップする',
            'タイミング補正画面で測定が終わるまで待つ',
            'タイミング補正画面で「保存」ボタンを押す',
          ],
          Then: 'タイミング補正画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'タイミング補正画面の通知ダイアログで、「OK」ボタンを押す',
            'タイミング補正画面で「保存」ボタンを押す',
          ],
          Then: 'メニュー画面に、通知ダイアログが表示されない',
        },
        {
          When: ['アプリを開き直す', 'メニュー画面で設定ボタンを押す'],
          Then: '設定画面のタイミング補正は「+30 ms」と表示される',
        },
      ],
    },
    async () => {
      const app = await startApp({
        beforeStart: boundary => boundary.failFirstCorrectionOffsetSave(),
      });
      await pressEnabledButton('測定する');
      await tapTimingCorrectionClicks(app.device, 5, 20, 30);
      await waitForMeasurementEnd(app.device);
      await pressEnabledButton('保存');

      expectNoticeDialog('タイミング補正画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('保存');

      expectNoNoticeDialog('メニュー画面');

      await reopenApp(app);
      await pressEnabledButton('設定');

      expect(
        within(
          screen.getByRole('button', { name: 'タイミング補正' }),
        ).getByText('+30 ms'),
      ).toBeOnTheScreen();
    },
  );
});

describe('[リカバリーテスト]音声の初期化の失敗', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、アプリを開き直すまで音声を初期化できないとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「お手本を再生」ボタンを押す',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'アプリを開き直す',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「お手本を再生」ボタンを押す',
          ],
          Then: 'プレイ画面のお手本のボタンは「お手本を止める」になる',
        },
      ],
    },
    async () => {
      const app = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failAudioInitialization(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('お手本を再生');

      expectNoticeDialog('プレイ画面');

      await reopenApp(app);
      await pressEnabledButton('はじめる');
      await pressEnabledButton('お手本を再生');

      expect(
        screen.getByRole('button', { name: 'お手本を止める' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、アプリを開き直すまで音声を初期化できないとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'アプリを開き直す',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面が表示される',
        },
      ],
    },
    async () => {
      let app = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failAudioInitialization(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');

      expectNoticeDialog('プレイ画面');

      app = await reopenApp(app);
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(app.device);
      await waitForResultScreen(app.device);

      expect(screen.getByText('総合スコア')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていなくて、アプリを開き直すまで音声を初期化できないとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
          ],
          Then: 'タイミング補正画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'アプリを開き直す',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドを、5拍目から20拍目のクリックに合わせて1回ずつタップする',
            'タイミング補正画面で測定が終わるまで待つ',
          ],
          Then: 'タイミング補正画面に「測定完了」が表示される',
        },
      ],
    },
    async () => {
      let app = await startApp({
        beforeStart: boundary => boundary.failAudioInitialization(),
      });
      await pressEnabledButton('測定する');

      expectNoticeDialog('タイミング補正画面');

      app = await reopenApp(app);
      await pressEnabledButton('測定する');
      await tapTimingCorrectionClicks(app.device, 5, 20, 0);
      await waitForMeasurementEnd(app.device);

      expect(screen.getByText('測定完了')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、アプリを開き直すまで音声を初期化できないとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'アプリを開き直す',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
          ],
          Then: 'プレイ画面に、通知ダイアログが表示されない',
        },
      ],
    },
    async () => {
      const app = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failAudioInitialization(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');

      expectNoticeDialog('プレイ画面');

      await reopenApp(app);
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');

      expectNoNoticeDialog('プレイ画面');
    },
  );
});

describe('[リカバリーテスト]音の再生の失敗', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、音声は初期化できるが、最初の1回だけ音を鳴らせないとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「お手本を再生」ボタンを押す',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'プレイ画面の通知ダイアログで、「OK」ボタンを押す',
            'プレイ画面で「お手本を再生」ボタンを押す',
          ],
          Then: 'プレイ画面のお手本のボタンは「お手本を止める」になる',
        },
      ],
    },
    async () => {
      await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstSoundPlayback(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('お手本を再生');

      expectNoticeDialog('プレイ画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('お手本を再生');

      expect(
        screen.getByRole('button', { name: 'お手本を止める' }),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、音声は初期化できるが、最初の1回だけ音を鳴らせないとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'プレイ画面の通知ダイアログで、「OK」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを16個のグリッドに、「3連（右）」のタップパッドを48個のグリッドに、ズレ 0 ms で、グリッドの時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面が表示される',
        },
      ],
    },
    async () => {
      const { device } = await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstSoundPlayback(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');

      expectNoticeDialog('プレイ画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(device);
      await waitForResultScreen(device);

      expect(screen.getByText('総合スコア')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていなくて、音声は初期化できるが、最初の1回だけ音を鳴らせないとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
          ],
          Then: 'タイミング補正画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'タイミング補正画面の通知ダイアログで、「OK」ボタンを押す',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドを、5拍目から20拍目のクリックに合わせて1回ずつタップする',
            'タイミング補正画面で測定が終わるまで待つ',
          ],
          Then: 'タイミング補正画面に「測定完了」が表示される',
        },
      ],
    },
    async () => {
      const { device } = await startApp({
        beforeStart: boundary => boundary.failFirstSoundPlayback(),
      });
      await pressEnabledButton('測定する');

      expectNoticeDialog('タイミング補正画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('測定する');
      await tapTimingCorrectionClicks(device, 5, 20, 0);
      await waitForMeasurementEnd(device);

      expect(screen.getByText('測定完了')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、音声は初期化できるが、最初の1回だけ音を鳴らせないとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'プレイ画面の通知ダイアログで、「OK」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
          ],
          Then: 'プレイ画面に、通知ダイアログが表示されない',
        },
      ],
    },
    async () => {
      await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstSoundPlayback(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');

      expectNoticeDialog('プレイ画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('開始');

      expectNoNoticeDialog('プレイ画面');
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、音声は初期化できるが、最初の1回だけ音を鳴らせないとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「お手本を再生」ボタンを押す',
          ],
          Then: 'プレイ画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'プレイ画面の通知ダイアログで、「OK」ボタンを押す',
            'プレイ画面で「お手本を再生」ボタンを押す',
          ],
          Then: 'プレイ画面に、通知ダイアログが表示されない',
        },
      ],
    },
    async () => {
      await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstSoundPlayback(),
      });
      await pressEnabledButton('はじめる');
      await pressEnabledButton('お手本を再生');

      expectNoticeDialog('プレイ画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('お手本を再生');

      expectNoNoticeDialog('プレイ画面');
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていなくて、音声は初期化できるが、最初の1回だけ音を鳴らせないとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
          ],
          Then: 'タイミング補正画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            'タイミング補正画面の通知ダイアログで、「OK」ボタンを押す',
            'タイミング補正画面で「測定する」ボタンを押す',
          ],
          Then: 'タイミング補正画面に、通知ダイアログが表示されない',
        },
      ],
    },
    async () => {
      await startApp({
        beforeStart: boundary => boundary.failFirstSoundPlayback(),
      });
      await pressEnabledButton('測定する');

      expectNoticeDialog('タイミング補正画面');

      await pressEnabledButton('OK');
      await pressEnabledButton('測定する');

      expectNoNoticeDialog('タイミング補正画面');
    },
  );
});

describe('[リカバリーテスト]ページを開く失敗', () => {
  const OPENED_PAGES = [
    {
      link: '利用規約',
      url: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
    },
    {
      link: 'プライバシーポリシー',
      url: 'https://keyandnotes.com/privacy/#trirhythm',
    },
    {
      link: 'お問い合わせ',
      url: 'https://forms.gle/Ssm9tQfqAK1Pk5ft6',
    },
  ];

  OPENED_PAGES.forEach(({ link, url }) => {
    defineCase(
      {
        steps: [
          {
            Given:
              '補正値が保存されていて、ページを開くことが最初の1回だけ失敗するとき',
            When: [
              'アプリを起動する',
              'メニュー画面で設定ボタンを押す',
              `設定画面で「${link}」を押す`,
            ],
            Then: '設定画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
          },
          {
            When: [
              '設定画面の通知ダイアログで、「OK」ボタンを押す',
              `設定画面で「${link}」を押す`,
            ],
            Then: `端末で、ページ「${url}」が開かれる`,
          },
        ],
      },
      async () => {
        const { device } = await startApp({
          correctionOffsetMs: 0,
          beforeStart: boundary => boundary.failFirstPageOpen(),
        });
        await pressEnabledButton('設定');
        await pressLink(link);

        expectNoticeDialog('設定画面');

        await pressEnabledButton('OK');
        await pressLink(link);

        expect(device.openedPageUrls).toEqual([url]);
      },
    );
  });

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が保存されていて、ページを開くことが最初の1回だけ失敗するとき',
          When: [
            'アプリを起動する',
            'メニュー画面で設定ボタンを押す',
            '設定画面で「お問い合わせ」を押す',
          ],
          Then: '設定画面に「うまくいきませんでした」を含む通知ダイアログが表示される',
        },
        {
          When: [
            '設定画面の通知ダイアログで、「OK」ボタンを押す',
            '設定画面で「お問い合わせ」を押す',
          ],
          Then: '設定画面に、通知ダイアログが表示されない',
        },
      ],
    },
    async () => {
      await startApp({
        correctionOffsetMs: 0,
        beforeStart: boundary => boundary.failFirstPageOpen(),
      });
      await pressEnabledButton('設定');
      await pressLink('お問い合わせ');

      expectNoticeDialog('設定画面');

      await pressEnabledButton('OK');
      await pressLink('お問い合わせ');

      expectNoNoticeDialog('設定画面');
    },
  );
});

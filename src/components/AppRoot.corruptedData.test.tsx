import '@testing-library/react-native/dist/matchers/extend-expect';
import { screen } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { corruptSavedData, setUpDeviceStorage } from '../test/deviceBoundary';
import {
  pressEnabledButton,
  silenceExpectedLogs,
  tapAllGridsOnTime,
  tapTimingCorrectionClicks,
  setUpFakeTimersForUserEvents,
  waitForMeasurementEnd,
  waitForResultScreen,
} from '../test/operations';
import { startApp } from '../test/startApp';

setUpFakeTimersForUserEvents();

setUpDeviceStorage();

beforeEach(async () => {
  await corruptSavedData();
  silenceExpectedLogs();
});

describe('[リカバリーテスト]保存データの破損', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '端末に保存された音量・補正値・ハイスコアが、読み取れない内容に壊れているとき',
          When: ['アプリを起動する'],
          Then: 'タイミング補正画面に「測定する」ボタンが表示される',
        },
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドを、5拍目から20拍目のクリックに合わせて1回ずつタップする',
            'タイミング補正画面で測定が終わるまで待つ',
            'タイミング補正画面で「保存」ボタンを押す',
          ],
          Then: 'メニュー画面のハイスコアは「記録なし」と表示される',
        },
        {
          When: ['メニュー画面で設定ボタンを押す'],
          Then: '設定画面の音量は「100%」と表示される',
        },
      ],
    },
    async () => {
      const { device } = await startApp();

      expect(
        screen.getByRole('button', { name: '測定する' }),
      ).toBeOnTheScreen();

      await pressEnabledButton('測定する');
      await tapTimingCorrectionClicks(device, 5, 20, 0);
      await waitForMeasurementEnd(device);
      await pressEnabledButton('保存');

      expect(screen.getByText('記録なし')).toBeOnTheScreen();

      await pressEnabledButton('設定');

      expect(screen.getByText('100%')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '端末に保存された音量・補正値・ハイスコアが、読み取れない内容に壊れているとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドを、5拍目から20拍目のクリックに合わせて1回ずつタップする',
            'タイミング補正画面で測定が終わるまで待つ',
            'タイミング補正画面で「保存」ボタンを押す',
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
      const { device } = await startApp();
      await pressEnabledButton('測定する');
      await tapTimingCorrectionClicks(device, 5, 20, 0);
      await waitForMeasurementEnd(device);
      await pressEnabledButton('保存');
      await pressEnabledButton('はじめる');
      await pressEnabledButton('開始');
      await tapAllGridsOnTime(device);
      await waitForResultScreen(device);

      expect(screen.getByText('総合スコア')).toBeOnTheScreen();
    },
  );
});

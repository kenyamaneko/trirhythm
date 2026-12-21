import { element } from 'detox';
import { defineCase } from '../src/test/defineCase';
import {
  launchWithSavedTimingCorrection,
  moveAppToBackground,
  pressButton,
  restartApp,
  returnToApp,
  tapBothPadsOnce,
  waitForMenuScreen,
  waitForResultScreen,
  waitUntilVisible,
} from './test/operations';
import { MENU_ELEMENTS, PLAY_ELEMENTS, RESULT_ELEMENTS } from './test/screens';

async function interruptPlayByMovingAppToBackground(): Promise<void> {
  await restartApp();
  await pressButton(MENU_ELEMENTS.はじめるボタン);
  await pressButton(PLAY_ELEMENTS.開始ボタン);
  await tapBothPadsOnce();
  await moveAppToBackground();
  await returnToApp();
}

describe('[リカバリーテスト]演奏の中断', () => {
  defineCase(
    {
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の左右のタップパッドを1回ずつタップする',
            '演奏中にアプリをバックグラウンドに移す',
            'アプリに戻る',
          ],
          Then: 'メニュー画面が表示される',
        },
      ],
    },
    async () => {
      await launchWithSavedTimingCorrection();
      await interruptPlayByMovingAppToBackground();
      await waitForMenuScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given: '補正値が保存されていて、ハイスコアの記録が無いとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の左右のタップパッドを1回ずつタップする',
            '演奏中にアプリをバックグラウンドに移す',
            'アプリに戻る',
          ],
          Then: 'メニュー画面のハイスコアは「記録なし」と表示される',
        },
      ],
    },
    async () => {
      await launchWithSavedTimingCorrection();
      await interruptPlayByMovingAppToBackground();
      await waitUntilVisible(element(MENU_ELEMENTS.ハイスコアの記録なし));
    },
  );

  defineCase(
    {
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の左右のタップパッドを1回ずつタップする',
            '演奏中にアプリをバックグラウンドに移す',
            'アプリに戻る',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の左右のタップパッドを1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面が表示される',
        },
      ],
    },
    async () => {
      await launchWithSavedTimingCorrection();
      await interruptPlayByMovingAppToBackground();
      await pressButton(MENU_ELEMENTS.はじめるボタン);
      await pressButton(PLAY_ELEMENTS.開始ボタン);
      await tapBothPadsOnce();
      await waitForResultScreen();
      await waitUntilVisible(element(RESULT_ELEMENTS.メニューに戻るボタン));
    },
  );
});

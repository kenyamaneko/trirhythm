import { by, element, expect } from 'detox';
import { defineCase } from '../src/test/defineCase';
import {
  launchWithSavedTimingCorrection,
  pressButtonRepeatedly,
  restartApp,
  waitForResultScreen,
} from './test/operations';

describe('[本体:ハイスコア]ハイスコアの保存と取得', () => {
  beforeEach(async () => {
    await launchWithSavedTimingCorrection();
  });

  defineCase(
    {
      種別: 'E2Eテスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 100 で、BPM帯 Moderato のハイスコアが無いとき',
          When: [
            'メニュー画面で BPM の「−」ボタンを 8 回押す',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'タップせずに、リザルト画面が表示されるまで待つ',
            'リザルト画面で「メニューに戻る」ボタンを押す',
            'アプリを終了する',
            'アプリを起動する',
          ],
          Then: 'メニュー画面のハイスコアは「0.00点（BPM 92）」と表示される',
        },
      ],
    },
    async () => {
      await pressButtonRepeatedly('−', 8);
      await element(by.text('はじめる')).tap();
      await element(by.text('開始')).tap();
      await waitForResultScreen();
      await element(by.text('メニューに戻る')).tap();
      await restartApp();

      await expect(element(by.text('0.00点（BPM 92）'))).toBeVisible();
    },
  );
});

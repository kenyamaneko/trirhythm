import { by, element, expect } from 'detox';
import { defineCase } from '../src/test/defineCase';
import {
  launchWithoutSavedData,
  measureTimingCorrection,
  readText,
  restartApp,
} from './test/operations';

const CORRECTION_OFFSET = /^[+-]\d+ ms$/;

describe('[本体:タイミング補正]補正値の保存と取得', () => {
  defineCase(
    {
      種別: 'E2Eテスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドで、測定の16拍を連続でタップする',
            'タイミング補正画面で「保存」ボタンを押す',
            'アプリを終了する',
            'アプリを起動する',
            'メニュー画面で設定ボタンを押す',
          ],
          Then: '設定画面のタイミング補正に、測定完了の表示と同じ補正値が表示される',
        },
      ],
    },
    async () => {
      await launchWithoutSavedData();
      await measureTimingCorrection();
      const measuredOffset = await readText(
        element(by.text(CORRECTION_OFFSET)),
      );
      await element(by.text('保存')).tap();
      await restartApp();
      await element(by.label('設定')).tap();

      await expect(element(by.text(measuredOffset))).toBeVisible();
    },
  );
});

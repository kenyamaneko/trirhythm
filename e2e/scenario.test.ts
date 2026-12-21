import { expect as jestExpect } from '@jest/globals';
import { by, element } from 'detox';
import { defineCase } from '../src/test/defineCase';
import {
  expectButtonDisabled,
  expectButtonEnabled,
  launchAppWithoutSavedData,
  launchWithSavedTimingCorrection,
  pressButton,
  pressVolumeSliderLeftEnd,
  readCorrectionOffset,
  restartApp,
  selectBpmBand,
  selectLeftHandChart,
  tapMeasurementPadRepeatedly,
  waitForMeasurementToEnd,
  waitForMenuScreen,
  waitForResultScreen,
  waitUntilVisible,
} from './test/operations';
import {
  MENU_ELEMENTS,
  PLAY_ELEMENTS,
  RESULT_ELEMENTS,
  SETTINGS_ELEMENTS,
  TIMING_CORRECTION_GUIDANCE_ELEMENTS,
  TIMING_CORRECTION_INSUFFICIENT_TAPS,
  TIMING_CORRECTION_RESULT_BUTTONS,
  findLeftHandChart,
} from './test/screens';

describe('[シナリオテスト]タイミング補正と音量を設定して使い始める', () => {
  defineCase(
    {
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: ['アプリを起動する'],
          Then: 'タイミング補正画面に「測定する」ボタンが表示される',
        },
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面で、タップせずに測定が終わるまで待つ',
          ],
          Then: 'タイミング補正画面に「タップが足りませんでした」が表示される',
        },
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドを120回続けてタップする',
            'タイミング補正画面で測定が終わるまで待つ',
          ],
          Then: 'タイミング補正画面に「測定完了」と補正値が表示される',
        },
        {
          When: ['タイミング補正画面で「測り直す」ボタンを押す'],
          Then: 'タイミング補正画面に「測定する」ボタンが表示される',
        },
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドを120回続けてタップする',
            'タイミング補正画面で測定が終わるまで待つ',
            'タイミング補正画面で「保存」ボタンを押す',
          ],
          Then: 'メニュー画面が表示される',
        },
        {
          When: ['メニュー画面で設定ボタンを押す'],
          Then: '設定画面のタイミング補正に、保存の直前の測定完了の表示と同じ補正値が表示される',
        },
        {
          When: ['設定画面の音量のスライダーの左端を押す'],
          Then: '設定画面の音量は「0%」と表示される',
        },
        {
          When: [
            '設定画面で「戻る」ボタンを押す',
            'メニュー画面で設定ボタンを押す',
          ],
          Then: '設定画面の音量は「0%」と表示される',
        },
        {
          When: ['アプリを開き直す'],
          Then: 'メニュー画面が表示される',
        },
      ],
    },
    async () => {
      const measureButton = TIMING_CORRECTION_GUIDANCE_ELEMENTS.測定するボタン;

      await launchAppWithoutSavedData();
      await waitUntilVisible(element(measureButton));

      await pressButton(measureButton);
      await waitForMeasurementToEnd();
      await waitUntilVisible(element(TIMING_CORRECTION_INSUFFICIENT_TAPS));

      await pressButton(measureButton);
      await tapMeasurementPadRepeatedly();
      await waitForMeasurementToEnd();
      await waitUntilVisible(element(by.text('測定完了')));
      await readCorrectionOffset();

      await pressButton(TIMING_CORRECTION_RESULT_BUTTONS.測り直すボタン);
      await waitUntilVisible(element(measureButton));

      await pressButton(measureButton);
      await tapMeasurementPadRepeatedly();
      await waitForMeasurementToEnd();
      const measuredCorrectionOffset = await readCorrectionOffset();
      await pressButton(TIMING_CORRECTION_RESULT_BUTTONS.保存ボタン);
      await waitForMenuScreen();

      await pressButton(MENU_ELEMENTS.設定ボタン);
      jestExpect(await readCorrectionOffset()).toBe(measuredCorrectionOffset);

      await pressVolumeSliderLeftEnd();
      await waitUntilVisible(element(by.text('0%')));

      await pressButton(SETTINGS_ELEMENTS.戻るボタン);
      await pressButton(MENU_ELEMENTS.設定ボタン);
      await waitUntilVisible(element(by.text('0%')));

      await restartApp();
      await waitForMenuScreen();
    },
  );
});

describe('[シナリオテスト]練習する内容を選ぶ', () => {
  defineCase(
    {
      steps: [
        {
          Given: '補正値が保存されているとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「左右を入れ替え」ボタンを押す',
          ],
          Then: 'メニュー画面の左手の譜面は「1拍3連」になる',
        },
        {
          When: ['メニュー画面の左手のドロップダウンから「2拍3連」を選ぶ'],
          Then: 'メニュー画面の左手の譜面は「2拍3連」になる',
        },
        {
          When: [
            'メニュー画面の BPM帯のドロップダウンから「Presto（180〜210）」を選ぶ',
          ],
          Then: 'メニュー画面の BPM は 180 になる',
        },
        {
          When: ['メニュー画面の BPM の「＋」ボタンを押す'],
          Then: 'メニュー画面の BPM は 181 になる',
        },
        {
          When: ['メニュー画面の BPM の「−」ボタンを押す'],
          Then: 'メニュー画面の BPM は 180 になる',
        },
        {
          When: [
            'メニュー画面の左手のドロップダウンから「1拍3連（休符あり）」を選ぶ',
          ],
          Then: 'メニュー画面の BPM は 149 になる',
        },
        {
          When: ['メニュー画面で「はじめる」ボタンを押す'],
          Then: 'プレイ画面の「3連（左）」のタップパッドに、休符の位置の丸が表示される',
        },
      ],
    },
    async () => {
      await launchWithSavedTimingCorrection();

      await restartApp();
      await pressButton(MENU_ELEMENTS.左右を入れ替えボタン);
      await waitUntilVisible(element(findLeftHandChart('1拍3連')));

      await selectLeftHandChart('1拍3連', '2拍3連');
      await waitUntilVisible(element(findLeftHandChart('2拍3連')));

      await selectBpmBand('Presto（180〜210）');
      await waitUntilVisible(element(by.label('BPM 180')));

      await pressButton(MENU_ELEMENTS.BPMを上げるボタン);
      await waitUntilVisible(element(by.label('BPM 181')));

      await pressButton(MENU_ELEMENTS.BPMを下げるボタン);
      await waitUntilVisible(element(by.label('BPM 180')));

      await selectLeftHandChart('2拍3連', '1拍3連（休符あり）');
      await waitUntilVisible(element(by.label('BPM 149')));

      await pressButton(MENU_ELEMENTS.はじめるボタン);
      await waitUntilVisible(
        element(
          by.label('休符の位置').withAncestor(by.label('3連（左）')),
        ).atIndex(0),
      );
    },
  );
});

describe('[シナリオテスト]演奏して結果を確かめる', () => {
  defineCase(
    {
      steps: [
        {
          Given: '補正値が保存されていて、ハイスコアの記録が無いとき',
          When: ['アプリを起動する'],
          Then: 'メニュー画面のハイスコアは「記録なし」と表示される',
        },
        {
          When: [
            'メニュー画面の BPM帯のドロップダウンから「Allegro（120〜149）」を選ぶ',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「お手本を再生」ボタンを押す',
          ],
          Then: 'プレイ画面のお手本のボタンは「お手本を止める」になる',
        },
        {
          When: ['プレイ画面で「お手本を止める」ボタンを押す'],
          Then: 'プレイ画面のお手本のボタンは「お手本を再生」になる',
        },
        {
          When: ['プレイ画面で「開始」ボタンを押す'],
          Then: 'プレイ画面の「開始」ボタンは押せなくなる',
        },
        {
          When: ['プレイ画面で、タップせずに演奏が終わるまで待つ'],
          Then: 'リザルト画面の総合スコアは「0.00」と表示される',
        },
        {
          When: ['リザルト画面で「もう一度」ボタンを押す'],
          Then: 'プレイ画面の「開始」ボタンは押せる',
        },
        {
          When: ['プレイ画面で「戻る」ボタンを押す'],
          Then: 'メニュー画面のハイスコアは「0.00点（BPM 120）」と表示される',
        },
      ],
    },
    async () => {
      await launchWithSavedTimingCorrection();

      await restartApp();
      await waitUntilVisible(element(MENU_ELEMENTS.ハイスコアの記録なし));

      await selectBpmBand('Allegro（120〜149）');
      await pressButton(MENU_ELEMENTS.はじめるボタン);
      await pressButton(PLAY_ELEMENTS.お手本を再生ボタン);
      await waitUntilVisible(element(PLAY_ELEMENTS.お手本を止めるボタン));

      await pressButton(PLAY_ELEMENTS.お手本を止めるボタン);
      await waitUntilVisible(element(PLAY_ELEMENTS.お手本を再生ボタン));

      await pressButton(PLAY_ELEMENTS.開始ボタン);
      await expectButtonDisabled('開始');

      await waitForResultScreen();
      await waitUntilVisible(element(by.label('総合スコア 0.00')));

      await pressButton(RESULT_ELEMENTS.もう一度ボタン);
      await waitUntilVisible(element(PLAY_ELEMENTS.開始ボタン));
      await expectButtonEnabled('開始');

      await pressButton(PLAY_ELEMENTS.戻るボタン);
      await waitUntilVisible(element(by.text('0.00点（BPM 120）')));
    },
  );
});

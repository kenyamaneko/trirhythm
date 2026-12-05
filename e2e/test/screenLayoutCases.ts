import { beforeAll } from '@jest/globals';
import { by, element, waitFor } from 'detox';
import { defineCase } from '../../src/test/defineCase';
import {
  expectClearOfSystemAreas,
  expectInsideScreen,
  expectNoOverlap,
  ScreenElements,
} from './layout';
import {
  launchWithoutSavedData,
  launchWithSavedTimingCorrection,
  measureTimingCorrection,
  selectChart,
  waitForResultScreen,
} from './operations';
import {
  EVEN_PART_DOTS,
  MENU_ELEMENTS,
  MENU_SCREEN,
  PLAY_ELEMENTS,
  PLAY_SCREEN,
  RESULT_ELEMENTS,
  RESULT_SCREEN,
  SETTINGS_ELEMENTS,
  SETTINGS_SCREEN,
  SWAPPED_PLAY_PADS,
  TIMING_CORRECTION_GUIDANCE_ELEMENTS,
  TIMING_CORRECTION_MEASURING_ELEMENTS,
  TIMING_CORRECTION_RESULT_BUTTONS,
  TIMING_CORRECTION_SCREEN,
  TRIPLET_PART_DOTS,
} from './screens';

type Operations = readonly [string, ...string[]];

type LayoutOptions = {
  feature: string;
  device: string;
};

type StandardScreen = {
  subFeature: string;
  screenName: string;
  isCorrectionSaved: boolean;
  when: Operations;
  open: () => Promise<void>;
  screen: Detox.NativeMatcher;
  elements: ScreenElements;
};

type ExtraScreen = {
  subFeature: string;
  isCorrectionSaved: boolean;
  isPadAssignmentStated?: boolean;
  when: Operations;
  open: () => Promise<void>;
  screen: Detox.NativeMatcher;
  elements: ScreenElements;
  subject: string;
};

const LAUNCH = 'アプリを起動する';
const PRESS_START_ON_MENU = 'メニュー画面で「はじめる」ボタンを押す';
const PRESS_MEASURE = 'タイミング補正画面で「測定する」ボタンを押す';
const TAP_MEASUREMENT =
  'タイミング補正画面のタップパッドで、測定の16拍を連続でタップする';

async function pressStartOnMenu(): Promise<void> {
  await element(by.text('はじめる')).tap();
  await waitFor(element(PLAY_SCREEN)).toExist().withTimeout(10000);
}

async function playUntilResult(): Promise<void> {
  await pressStartOnMenu();
  await element(by.text('開始')).tap();
  await waitForResultScreen();
}

const STANDARD_SCREENS: readonly StandardScreen[] = [
  {
    subFeature: 'メニュー画面のレイアウト',
    screenName: 'メニュー画面',
    isCorrectionSaved: true,
    when: [LAUNCH],
    open: launchWithSavedTimingCorrection,
    screen: MENU_SCREEN,
    elements: MENU_ELEMENTS,
  },
  {
    subFeature: 'プレイ画面のレイアウト',
    screenName: 'プレイ画面',
    isCorrectionSaved: true,
    when: [LAUNCH, PRESS_START_ON_MENU],
    open: async () => {
      await launchWithSavedTimingCorrection();
      await pressStartOnMenu();
    },
    screen: PLAY_SCREEN,
    elements: PLAY_ELEMENTS,
  },
  {
    subFeature: 'リザルト画面のレイアウト',
    screenName: 'リザルト画面',
    isCorrectionSaved: true,
    when: [
      LAUNCH,
      PRESS_START_ON_MENU,
      'プレイ画面で「開始」ボタンを押す',
      'カウントインと4小節の演奏が終わるまで待つ',
    ],
    open: async () => {
      await launchWithSavedTimingCorrection();
      await playUntilResult();
    },
    screen: RESULT_SCREEN,
    elements: RESULT_ELEMENTS,
  },
  {
    subFeature: '設定画面のレイアウト',
    screenName: '設定画面',
    isCorrectionSaved: true,
    when: [LAUNCH, 'メニュー画面で設定ボタンを押す'],
    open: async () => {
      await launchWithSavedTimingCorrection();
      await element(by.label('設定')).tap();
    },
    screen: SETTINGS_SCREEN,
    elements: SETTINGS_ELEMENTS,
  },
  {
    subFeature: 'タイミング補正画面のレイアウト',
    screenName: 'タイミング補正画面',
    isCorrectionSaved: false,
    when: [LAUNCH],
    open: launchWithoutSavedData,
    screen: TIMING_CORRECTION_SCREEN,
    elements: TIMING_CORRECTION_GUIDANCE_ELEMENTS,
  },
];

const EXTRA_SCREENS: readonly ExtraScreen[] = [
  {
    subFeature: '休符ありのプレイ画面のレイアウト',
    isCorrectionSaved: true,
    isPadAssignmentStated: true,
    when: [
      LAUNCH,
      'メニュー画面で右手のドロップダウンから「1拍3連（休符あり）」を選ぶ',
      PRESS_START_ON_MENU,
    ],
    open: async () => {
      await launchWithSavedTimingCorrection();
      await selectChart('1拍3連', '1拍3連（休符あり）');
      await pressStartOnMenu();
    },
    screen: PLAY_SCREEN,
    elements: TRIPLET_PART_DOTS,
    subject: 'プレイ画面の3連側のタップパッドの丸',
  },
  {
    subFeature: '8分のプレイ画面のレイアウト',
    isCorrectionSaved: true,
    isPadAssignmentStated: true,
    when: [
      LAUNCH,
      'メニュー画面で左手のドロップダウンから「8分音符」を選ぶ',
      PRESS_START_ON_MENU,
    ],
    open: async () => {
      await launchWithSavedTimingCorrection();
      await selectChart('4分音符', '8分音符');
      await pressStartOnMenu();
    },
    screen: PLAY_SCREEN,
    elements: EVEN_PART_DOTS,
    subject: 'プレイ画面のイーブン側のタップパッドの丸',
  },
  {
    subFeature: '左右を入れ替えたプレイ画面のレイアウト',
    isCorrectionSaved: true,
    when: [
      LAUNCH,
      'メニュー画面で「左右を入れ替え」ボタンを押す',
      PRESS_START_ON_MENU,
    ],
    open: async () => {
      await launchWithSavedTimingCorrection();
      await element(by.label('左右を入れ替え')).tap();
      await pressStartOnMenu();
    },
    screen: PLAY_SCREEN,
    elements: SWAPPED_PLAY_PADS,
    subject: 'プレイ画面の左右のタップパッド',
  },
  {
    subFeature: '測定前のタイミング補正画面のレイアウト',
    isCorrectionSaved: false,
    when: [LAUNCH],
    open: launchWithoutSavedData,
    screen: TIMING_CORRECTION_SCREEN,
    elements: TIMING_CORRECTION_GUIDANCE_ELEMENTS,
    subject: 'タイミング補正画面の案内と「測定する」ボタン',
  },
  {
    subFeature: '測定中のタイミング補正画面のレイアウト',
    isCorrectionSaved: false,
    when: [LAUNCH, PRESS_MEASURE],
    open: async () => {
      await launchWithoutSavedData();
      await element(by.text('測定する')).tap();
    },
    screen: TIMING_CORRECTION_SCREEN,
    elements: TIMING_CORRECTION_MEASURING_ELEMENTS,
    subject: 'タイミング補正画面のタップパッド',
  },
  {
    subFeature: '測定完了のタイミング補正画面のレイアウト',
    isCorrectionSaved: false,
    when: [LAUNCH, PRESS_MEASURE, TAP_MEASUREMENT],
    open: async () => {
      await launchWithoutSavedData();
      await measureTimingCorrection();
    },
    screen: TIMING_CORRECTION_SCREEN,
    elements: TIMING_CORRECTION_RESULT_BUTTONS,
    subject: 'タイミング補正画面の「測り直す」ボタンと「保存」ボタン',
  },
];

function composeGiven(
  isCorrectionSaved: boolean,
  device: string,
  isPadAssignmentStated = false,
): string {
  const correction = isCorrectionSaved
    ? '補正値が保存されていて'
    : '補正値が保存されておらず';
  const padAssignment = isPadAssignmentStated
    ? '、左がイーブン、右が3連の割り当てで'
    : '';
  return `${correction}${padAssignment}、${device}の横向きのとき`;
}

export function defineStandardScreenLayoutCases({
  feature,
  device,
}: LayoutOptions): void {
  STANDARD_SCREENS.forEach(
    ({
      subFeature,
      screenName,
      isCorrectionSaved,
      when,
      open,
      screen,
      elements,
    }) => {
      describe(`[本体:${feature}]${subFeature}`, () => {
        beforeAll(open);

        const given = composeGiven(isCorrectionSaved, device);
        defineCase(
          {
            種別: 'E2Eテスト',
            正常異常: '正常系',
            steps: [
              {
                Given: given,
                When: when,
                Then: `${screenName}のどの要素も画面の端からはみ出さない`,
              },
            ],
          },
          () => expectInsideScreen(elements, screen),
        );
        defineCase(
          {
            種別: 'E2Eテスト',
            正常異常: '正常系',
            steps: [
              {
                Given: given,
                When: when,
                Then: `${screenName}のどの要素もほかの要素と重ならない`,
              },
            ],
          },
          () => expectNoOverlap(elements),
        );
        defineCase(
          {
            種別: 'E2Eテスト',
            正常異常: '正常系',
            steps: [
              {
                Given: given,
                When: when,
                Then: `${screenName}のどの要素もステータスバーや切り欠きなどのシステム領域と重ならない`,
              },
            ],
          },
          () => expectClearOfSystemAreas(elements, screen),
        );
      });
    },
  );
}

export function defineExtraScreenLayoutCases({
  feature,
  device,
}: LayoutOptions): void {
  EXTRA_SCREENS.forEach(
    ({
      subFeature,
      isCorrectionSaved,
      isPadAssignmentStated,
      when,
      open,
      screen,
      elements,
      subject,
    }) => {
      describe(`[本体:${feature}]${subFeature}`, () => {
        beforeAll(open);

        const given = composeGiven(
          isCorrectionSaved,
          device,
          isPadAssignmentStated,
        );
        defineCase(
          {
            種別: 'E2Eテスト',
            正常異常: '正常系',
            steps: [
              {
                Given: given,
                When: when,
                Then: `${subject}は、画面の端からはみ出さない`,
              },
            ],
          },
          () => expectInsideScreen(elements, screen),
        );
        defineCase(
          {
            種別: 'E2Eテスト',
            正常異常: '正常系',
            steps: [
              {
                Given: given,
                When: when,
                Then: `${subject}は、互いに重ならない`,
              },
            ],
          },
          () => expectNoOverlap(elements),
        );
      });
    },
  );
}

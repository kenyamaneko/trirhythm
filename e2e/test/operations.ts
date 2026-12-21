import { execFileSync } from 'child_process';
import { expect as jestExpect } from '@jest/globals';
import { by, device, element, expect, waitFor } from 'detox';
import {
  CORRECTION_OFFSET,
  MENU_ELEMENTS,
  PLAY_ELEMENTS,
  RESULT_ELEMENTS,
  SETTINGS_ELEMENTS,
  TIMING_CORRECTION_FINISHED,
  TIMING_CORRECTION_GUIDANCE_ELEMENTS,
  TIMING_CORRECTION_MEASURING_ELEMENTS,
  TIMING_CORRECTION_RESULT_BUTTONS,
  findLeftHandChart,
} from './screens';

// 測定は、クリックの前後 100 ms 以内のタップが8回以上あれば成立するため、200 ms 未満の間隔で120回、連続してタップする
const MEASUREMENT_TAP_COUNT = 120;
const SCREEN_TIMEOUT_MS = 30000;
const MEASUREMENT_TIMEOUT_MS = 30000;
const PLAY_TIMEOUT_MS = 60000;
const VOLUME_SLIDER_LEFT_END_POINT = { x: 1, y: 1 };

const ANDROID_LANDSCAPE_PATTERN = /mCurrentRotation=ROTATION_(90|270)/;
// 画面の向きを変えている間だけウィンドウの状態にこの項目が出るため、これで向きの変更中かを判定する
const ANDROID_ROTATION_IN_PROGRESS_MARKER = 'AsyncRotationController';
const ROTATION_POLL_INTERVAL_MS = 100;
const ROTATION_TIMEOUT_MS = 10000;

// Android は、アクセシビリティの状態を Detox で読めないため、押せないボタンにだけ付く識別子で見分ける
const DISABLED_BUTTON_MATCHERS = {
  ios: (label: string): Detox.NativeMatcher =>
    by.traits(['button', 'notEnabled']).withDescendant(by.text(label)),
  android: (label: string): Detox.NativeMatcher =>
    by.id('disabledButton').and(by.label(label)),
};

function findDisabledButton(label: string): Detox.IndexableNativeElement {
  return element(
    DISABLED_BUTTON_MATCHERS[device.getPlatform() as 'ios' | 'android'](label),
  );
}

function isAndroidDisplayLandscape(): boolean {
  const displays = execFileSync(
    'adb',
    ['-s', device.id, 'shell', 'dumpsys', 'window', 'displays'],
    { encoding: 'utf8' },
  );
  return (
    ANDROID_LANDSCAPE_PATTERN.test(displays) &&
    !displays.includes(ANDROID_ROTATION_IN_PROGRESS_MARKER)
  );
}

async function waitUntilAndroidDisplayLandscape(): Promise<void> {
  const deadlineMs = Date.now() + ROTATION_TIMEOUT_MS;
  while (!isAndroidDisplayLandscape()) {
    jestExpect(Date.now()).toBeLessThan(deadlineMs);
    await new Promise(resolve =>
      setTimeout(resolve, ROTATION_POLL_INTERVAL_MS),
    );
  }
}

const WAIT_UNTIL_DISPLAY_ROTATED_TO_LANDSCAPE = {
  ios: async (): Promise<void> => {},
  android: waitUntilAndroidDisplayLandscape,
};

/** 保存済みのデータを消して、アプリを起動する。起動後の画面は待たない */
export async function launchAppWithoutSavedData(): Promise<void> {
  await device.launchApp({ delete: true });
}

/** アプリを終了してから、保存済みのデータを残したまま起動する */
export async function restartApp(): Promise<void> {
  await device.terminateApp();
  await device.launchApp();
}

/**
 * 画面に見える状態になるまで待つ
 * @param target 見える状態になるのを待つ要素。1 つだけに絞れていること
 * @param timeoutMs 待つ時間の上限 (ms)
 */
export async function waitUntilVisible(
  target: Detox.NativeElement,
  timeoutMs: number = SCREEN_TIMEOUT_MS,
): Promise<void> {
  await waitFor(target).toBeVisible().withTimeout(timeoutMs);
}

/**
 * 画面に見える状態になるまで待ってから、ボタンを押す
 * @param button 押すボタンを探す条件。1 つだけに絞れていること
 */
export async function pressButton(button: Detox.NativeMatcher): Promise<void> {
  await waitUntilVisible(element(button));
  await element(button).tap();
}

/** ボタンが押せる状態であることを確かめる */
export async function expectButtonEnabled(label: string): Promise<void> {
  await expect(findDisabledButton(label)).not.toExist();
}

/** ボタンが押せない状態であることを確かめる */
export async function expectButtonDisabled(label: string): Promise<void> {
  await expect(findDisabledButton(label)).toExist();
}

/** メニュー画面が表示されるまで待つ */
export async function waitForMenuScreen(): Promise<void> {
  await waitUntilVisible(element(MENU_ELEMENTS.はじめるボタン));
}

/** リザルト画面が表示されるまで待つ */
export async function waitForResultScreen(): Promise<void> {
  await waitUntilVisible(
    element(RESULT_ELEMENTS.メニューに戻るボタン),
    PLAY_TIMEOUT_MS,
  );
}

/** タイミング補正画面で、測定用のタップパッドを連続でタップする */
export async function tapMeasurementPadRepeatedly(): Promise<void> {
  await waitUntilVisible(
    element(TIMING_CORRECTION_MEASURING_ELEMENTS.タップパッド),
  );
  await element(TIMING_CORRECTION_MEASURING_ELEMENTS.タップパッド).multiTap(
    MEASUREMENT_TAP_COUNT,
  );
}

/** タイミング補正画面で、測定が終わった表示が出るまで待つ */
export async function waitForMeasurementToEnd(): Promise<void> {
  await waitUntilVisible(
    element(TIMING_CORRECTION_FINISHED),
    MEASUREMENT_TIMEOUT_MS,
  );
}

/** タイミング補正画面か設定画面に表示されている補正値の文字を読む */
export async function readCorrectionOffset(): Promise<string> {
  await waitUntilVisible(element(CORRECTION_OFFSET));
  const { text } = (await element(CORRECTION_OFFSET).getAttributes()) as {
    text: string;
  };
  return text;
}

/** 補正値を測定して保存し、メニュー画面を表示する */
export async function launchWithSavedTimingCorrection(): Promise<void> {
  await launchAppWithoutSavedData();
  await pressButton(TIMING_CORRECTION_GUIDANCE_ELEMENTS.測定するボタン);
  await tapMeasurementPadRepeatedly();
  await waitForMeasurementToEnd();
  await pressButton(TIMING_CORRECTION_RESULT_BUTTONS.保存ボタン);
  await waitForMenuScreen();
}

/** 設定画面の音量のスライダーの左端を押す */
export async function pressVolumeSliderLeftEnd(): Promise<void> {
  await element(SETTINGS_ELEMENTS.音量のスライダー).tap(
    VOLUME_SLIDER_LEFT_END_POINT,
  );
}

/**
 * メニュー画面で、左手のドロップダウンから譜面を選ぶ
 * @param currentChartName 選択中の譜面の名前
 * @param chartName 選ぶ譜面の名前。選択中の譜面とは別の名前にする
 */
export async function selectLeftHandChart(
  currentChartName: string,
  chartName: string,
): Promise<void> {
  await pressButton(findLeftHandChart(currentChartName));
  await pressButton(by.text(chartName));
}

/**
 * メニュー画面で、BPM帯のドロップダウンから BPM帯を選ぶ
 * @param name 選ぶ BPM帯の名前。選択中が初期値の BPM帯のときだけ使える
 */
export async function selectBpmBand(name: string): Promise<void> {
  await pressButton(MENU_ELEMENTS.BPM帯のドロップダウン);
  await pressButton(by.text(name));
}

/** プレイ画面で、左右のタップパッドを 1 回ずつタップする */
export async function tapBothPadsOnce(): Promise<void> {
  await element(PLAY_ELEMENTS.左のタップパッド).tap();
  await element(PLAY_ELEMENTS.右のタップパッド).tap();
}

/** アプリをバックグラウンドに移す */
export async function moveAppToBackground(): Promise<void> {
  await device.sendToHome();
}

/** バックグラウンドのアプリを、起動し直さずに前面に戻す */
export async function returnToApp(): Promise<void> {
  await device.launchApp({ newInstance: false });
  // Android は、ホーム画面が縦向きのため、前面に戻る間に画面の向きが横向きへ戻り、その途中のタップは狙った位置に届かないため、向きが戻るまで待つ
  await WAIT_UNTIL_DISPLAY_ROTATED_TO_LANDSCAPE[
    device.getPlatform() as 'ios' | 'android'
  ]();
}

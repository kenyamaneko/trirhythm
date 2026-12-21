import { by, device, element, waitFor } from 'detox';

// 測定は、クリックの前後 100 ms 以内のタップが8回以上あれば成立するため、200 ms 未満の間隔で120回、連続してタップする
const MEASUREMENT_TAP_COUNT = 120;
const LAUNCH_TIMEOUT_MS = 30000;
const MEASUREMENT_TIMEOUT_MS = 30000;
const PLAY_TIMEOUT_MS = 60000;

/** 保存済みのデータを消して、アプリを起動する */
export async function launchWithoutSavedData(): Promise<void> {
  await device.launchApp({ delete: true });
  await waitFor(element(by.text('測定する')))
    .toBeVisible()
    .withTimeout(LAUNCH_TIMEOUT_MS);
}

/**
 * タイミング補正画面で測定を始め、測定完了の表示が出るまで待つ。
 * 測定は、タップパッドを連続でタップし続けて成立させる (Detox のタップをクリックに合わせて打てないため、補正値は測定のたびに変わる)。
 */
export async function measureTimingCorrection(): Promise<void> {
  await element(by.text('測定する')).tap();
  await waitFor(element(by.label('タップパッド')))
    .toBeVisible()
    .withTimeout(LAUNCH_TIMEOUT_MS);
  await element(by.label('タップパッド')).multiTap(MEASUREMENT_TAP_COUNT);
  await waitFor(element(by.text('測定完了')))
    .toBeVisible()
    .withTimeout(MEASUREMENT_TIMEOUT_MS);
}

/** 補正値を測定して保存し、メニュー画面を表示する */
export async function launchWithSavedTimingCorrection(): Promise<void> {
  await launchWithoutSavedData();
  await measureTimingCorrection();
  await element(by.text('保存')).tap();
  await waitFor(element(by.text('はじめる')))
    .toBeVisible()
    .withTimeout(LAUNCH_TIMEOUT_MS);
}

/** アプリを終了してから、保存済みのデータを残したまま起動する */
export async function restartApp(): Promise<void> {
  await device.terminateApp();
  await device.launchApp();
}

/**
 * 画面に表示されている文字を読む
 * @param target 文字を持つ要素。1 つだけに絞れていること
 */
export async function readText(
  target: Detox.IndexableNativeElement,
): Promise<string> {
  const { text } = (await target.getAttributes()) as { text: string };
  return text;
}

/** リザルト画面が表示されるまで待つ */
export async function waitForResultScreen(): Promise<void> {
  await waitFor(element(by.text('メニューに戻る')))
    .toBeVisible()
    .withTimeout(PLAY_TIMEOUT_MS);
}

/**
 * 同じボタンを続けて押す
 * @param label ボタンに書いてある文字
 * @param pressCount 押す回数
 */
export async function pressButtonRepeatedly(
  label: string,
  pressCount: number,
): Promise<void> {
  await Array.from({ length: pressCount }).reduce<Promise<void>>(
    previous => previous.then(() => element(by.text(label)).tap()),
    Promise.resolve(),
  );
}

/**
 * メニュー画面で、手のドロップダウンから譜面を選ぶ
 * @param currentName 選択中の譜面の名前
 * @param name 選ぶ譜面の名前。選択中の譜面とは別の名前にする
 */
export async function selectChart(
  currentName: string,
  name: string,
): Promise<void> {
  await element(by.text(currentName)).tap();
  await element(by.text(name)).tap();
}

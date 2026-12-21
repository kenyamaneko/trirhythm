import '@testing-library/react-native/dist/matchers/extend-expect';
import { screen, userEvent } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { DeviceBoundary } from './deviceBoundary';
import {
  PadSide,
  advanceTimeBy,
  tapPlayPad,
  tapTimingCorrectionPad,
} from './renderApp';

const WAIT_STEP_MS = 100;
const WAIT_LIMIT_MS = 60000;
const FAILURE_NOTICE = /うまくいきませんでした/;
const EXPECTED_LOGS = [
  { level: 'error', message: '操作に失敗しました' },
  { level: 'warn', message: '保存した値が壊れているため、初期値にします' },
] as const;
const INITIAL_BPM = 100;
const TRIPLET_POSITIONS = [0, 1, 2];
const MS_PER_MINUTE = 60000;
const COUNT_IN_BEATS = 4;
const PLAY_BEATS = 16;
const TRIPLET_DIVISIONS = 3;

const user = userEvent.setup();

/** 通知ダイアログを確かめられる画面。画面にだけ出る要素で見分ける */
export type NoticeScreen =
  | 'メニュー画面'
  | 'プレイ画面'
  | 'リザルト画面'
  | '設定画面'
  | 'タイミング補正画面';

const SCREEN_MARKERS: Record<NoticeScreen, () => unknown> = {
  メニュー画面: () => screen.queryByRole('button', { name: 'はじめる' }),
  プレイ画面: () => screen.queryByRole('button', { name: '開始' }),
  リザルト画面: () => screen.queryByText('総合スコア'),
  設定画面: () => screen.queryByRole('header', { name: '設定' }),
  タイミング補正画面: () =>
    screen.queryByRole('button', { name: /^(測定する|保存|タップパッド)$/ }),
};

/** 画面が `isReached` を満たすまで、時刻を少しずつ進める。`WAIT_LIMIT_MS` 進めても満たさなければ失敗する */
async function advanceUntilScreen(
  device: DeviceBoundary,
  isReached: () => boolean,
  waitedFor: string,
): Promise<void> {
  const startMs = device.clock.nowMs();
  while (!isReached()) {
    if (device.clock.nowMs() - startMs >= WAIT_LIMIT_MS) {
      throw new Error(`${waitedFor}まで待ったが、画面が変わらなかった`);
    }
    await advanceTimeBy(device, WAIT_STEP_MS);
  }
}

/** 演奏が終わり、リザルト画面が出るまで待つ */
export async function waitForResultScreen(
  device: DeviceBoundary,
): Promise<void> {
  await advanceUntilScreen(
    device,
    () => screen.queryByText('総合スコア') !== null,
    'リザルト画面が出る',
  );
}

/** 通知ダイアログが出るまで待つ */
export async function waitForNoticeDialog(
  device: DeviceBoundary,
): Promise<void> {
  await advanceUntilScreen(
    device,
    () => screen.queryByText(FAILURE_NOTICE) !== null,
    '通知ダイアログが出る',
  );
}

/** タイミング補正の測定が終わり、タップパッドが消えるまで待つ */
export async function waitForMeasurementEnd(
  device: DeviceBoundary,
): Promise<void> {
  await advanceUntilScreen(
    device,
    () => screen.queryByRole('button', { name: 'タップパッド' }) === null,
    'タイミング補正の測定が終わる',
  );
}

/** タイミング補正のタップパッドを、`firstBeat` 拍目から `lastBeat` 拍目のクリックまで、クリックの時刻から `deviationMs` ずらして 1 回ずつタップする */
export async function tapTimingCorrectionClicks(
  device: DeviceBoundary,
  firstBeat: number,
  lastBeat: number,
  deviationMs: number,
): Promise<void> {
  const clickTimesMs = device.upcomingClickTimesMs;
  const beats = Array.from(
    { length: lastBeat - firstBeat + 1 },
    (_, index) => firstBeat + index,
  );
  for (const beat of beats) {
    await tapTimingCorrectionPad(device, clickTimesMs[beat - 1] + deviationMs);
  }
}

/** 演奏中の 1 回のタップ。グリッドの時刻 (4 小節の頭からの ms) と、そこからのズレ */
export type PlayTap = {
  readonly side: PadSide;
  readonly gridTimeMs: number;
  readonly deviationMs: number;
};

/** 4 分音符 4 小節ぶん (16 個) のグリッドの時刻 (ms) */
export function createQuarterNoteGridTimesMs(bpm: number): number[] {
  const beatMs = MS_PER_MINUTE / bpm;
  return Array.from({ length: PLAY_BEATS }, (_, beat) => beat * beatMs);
}

/** 1 拍を 3 等分した位置 (0 から 2) のうち、`positions` の 4 小節ぶんのグリッドの時刻 (ms) */
export function createOneBeatTripletGridTimesMs(
  bpm: number,
  positions: readonly number[],
): number[] {
  const beatMs = MS_PER_MINUTE / bpm;
  return Array.from({ length: PLAY_BEATS }, (_, beat) =>
    positions.map(
      position => beat * beatMs + (position * beatMs) / TRIPLET_DIVISIONS,
    ),
  ).flat();
}

/** 同じパッドを、グリッドの時刻ごとに、同じズレでタップする `PlayTap` を作る */
export function createTaps(
  side: PadSide,
  gridTimesMs: readonly number[],
  deviationMs: number,
): PlayTap[] {
  return gridTimesMs.map(gridTimeMs => ({ side, gridTimeMs, deviationMs }));
}

/** 「開始」を押した後の演奏で、タップを時刻の順にタップする */
export async function tapDuringPlay(
  device: DeviceBoundary,
  taps: readonly PlayTap[],
): Promise<void> {
  // カウントインの 4 拍の次のクリックが、演奏の最初のグリッドの時刻のため、その時刻を基準にする
  const barsStartMs = device.upcomingClickTimesMs[COUNT_IN_BEATS];
  const tapsInTimeOrder = [...taps].sort(
    (a, b) => a.gridTimeMs + a.deviationMs - (b.gridTimeMs + b.deviationMs),
  );
  for (const tap of tapsInTimeOrder) {
    await tapPlayPad(
      device,
      tap.side,
      barsStartMs + tap.gridTimeMs + tap.deviationMs,
    );
  }
}

/** 初期の練習パターンと BPM の演奏で、左右のすべてのグリッドを、ズレ 0 ms で 1 回ずつ時刻の順にタップする */
export async function tapAllGridsOnTime(device: DeviceBoundary): Promise<void> {
  await tapDuringPlay(device, [
    ...createTaps('left', createQuarterNoteGridTimesMs(INITIAL_BPM), 0),
    ...createTaps(
      'right',
      createOneBeatTripletGridTimesMs(INITIAL_BPM, TRIPLET_POSITIONS),
      0,
    ),
  ]);
}

/** 押せる状態の `name` のボタンを押す。押せない状態のボタンは、見つからず失敗する */
export async function pressEnabledButton(name: string): Promise<void> {
  await user.press(screen.getByRole('button', { name, disabled: false }));
}

/** `name` のリンクを押す */
export async function pressLink(name: string): Promise<void> {
  await user.press(screen.getByRole('link', { name }));
}

/** `noticeScreen` が見えていて、通知ダイアログが出ている */
export function expectNoticeDialog(noticeScreen: NoticeScreen): void {
  expect(SCREEN_MARKERS[noticeScreen]()).toBeOnTheScreen();
  expect(screen.getByText(FAILURE_NOTICE)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'OK' })).toBeOnTheScreen();
}

/** `noticeScreen` が見えていて、通知ダイアログが出ていない */
export function expectNoNoticeDialog(noticeScreen: NoticeScreen): void {
  expect(SCREEN_MARKERS[noticeScreen]()).toBeOnTheScreen();
  expect(screen.queryByText(FAILURE_NOTICE)).not.toBeOnTheScreen();
}

/** テストごとに、jest のフェイクのタイマーを使う。テストファイルの先頭で呼ぶ */
export function setUpFakeTimersForUserEvents(): void {
  // ユーザー操作の押す動作が 130 ms を実際には待たずに済むよう、フェイクのタイマーを使う
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });
}

/** テストが起こした失敗と、壊れた保存データを初期値にしたことのログを、テストの出力に出さない */
export function silenceExpectedLogs(): void {
  // 期待どおりのログがテストの出力を埋めるため、メッセージが一致するログだけを出さない
  EXPECTED_LOGS.forEach(({ level, message }) => {
    const outputLog = console[level];
    jest.spyOn(console, level).mockImplementation((first, ...details) => {
      if (first !== message) {
        outputLog(first, ...details);
      }
    });
  });
}

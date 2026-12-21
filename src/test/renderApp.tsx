import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { AppRoot } from '../components/AppRoot';
import { Ports } from '../port/ports';
import { FakeTimeline } from './fakePorts';

const APP_VERSION = '1.0.0';

const SCREEN_SIZE = { width: 844, height: 390 };

const NO_INSETS = { top: 0, left: 0, right: 0, bottom: 0 };

/** `ports` でアプリを画面に描画し、起動時の読み込みが終わるまで待つ */
export async function mountApp(ports: Ports) {
  const { width, height } = SCREEN_SIZE;
  Dimensions.set({
    window: { width, height, scale: 1, fontScale: 1 },
    screen: { width, height, scale: 1, fontScale: 1 },
  });
  const initialMetrics = {
    frame: { x: 0, y: 0, width, height },
    insets: NO_INSETS,
  };

  const rendered = await render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <AppRoot ports={ports} appVersion={APP_VERSION} />
    </SafeAreaProvider>,
  );
  await waitFor(() => {
    const isLoaded = [
      screen.queryByRole('button', { name: 'はじめる' }),
      screen.queryByRole('button', { name: '測定する' }),
      screen.queryByRole('alert'),
    ].some(found => found !== null);
    if (!isLoaded) {
      throw new Error('起動時の読み込みが終わっていません');
    }
  });
  return rendered;
}

/** テストが進める時刻。端末との境界のモックが満たす */
export type TimeControl = {
  readonly clock: FakeTimeline;
  readonly scheduler: FakeTimeline;
};

/** フェイクの時刻を `timeMs` まで進め、時刻が来た予約の実行による画面の更新を待つ */
export async function advanceTimeTo(
  time: TimeControl,
  timeMs: number,
): Promise<void> {
  await act(async () => {
    time.scheduler.advanceTo(timeMs);
  });
}

/** フェイクの時刻を、いまの時刻から `durationMs` だけ進める */
export async function advanceTimeBy(
  time: TimeControl,
  durationMs: number,
): Promise<void> {
  await advanceTimeTo(time, time.clock.nowMs() + durationMs);
}

/** プレイ画面のタップパッドの左右 */
export type PadSide = 'left' | 'right';

const EDGE_MARGIN_PX = 1;

/**
 * プレイ画面のパッドを、フェイクの時刻を `tapTimeMs` まで進めてからタップする。
 * タップのタイムスタンプは `tapTimeMs` で、到着時刻と等しくなる
 */
export async function tapPlayPad(
  time: TimeControl,
  side: PadSide,
  tapTimeMs: number,
): Promise<void> {
  const { width } = Dimensions.get('window');
  const pageX = side === 'left' ? EDGE_MARGIN_PX : width - EDGE_MARGIN_PX;
  await touchStart(
    time,
    () =>
      screen.getByRole('button', {
        name: side === 'left' ? /（左）/ : /（右）/,
      }),
    tapTimeMs,
    pageX,
  );
}

/** タイミング補正のパッドを、フェイクの時刻を `tapTimeMs` まで進めてからタップする */
export async function tapTimingCorrectionPad(
  time: TimeControl,
  tapTimeMs: number,
): Promise<void> {
  await touchStart(
    time,
    () => screen.getByRole('button', { name: 'タップパッド' }),
    tapTimeMs,
    0,
  );
}

async function touchStart(
  time: TimeControl,
  findTarget: () => ReturnType<typeof screen.getByRole>,
  tapTimeMs: number,
  pageX: number,
): Promise<void> {
  const target = findTarget();
  await act(async () => {
    time.scheduler.advanceTo(tapTimeMs);
  });
  await fireEvent(target, 'touchStart', {
    nativeEvent: {
      timestamp: tapTimeMs,
      changedTouches: [{ pageX, timestamp: tapTimeMs }],
    },
  });
}

const SLIDER_TRACK_WIDTH_PX = 300;
const SLIDER_THUMB_WIDTH_PX = 24;

/** 音量スライダーの、`volumePercent` % の位置に触れる */
export async function touchVolumeSlider(volumePercent: number): Promise<void> {
  const slider = screen.getByRole('adjustable', { name: '音量' });
  await fireEvent(slider, 'layout', {
    nativeEvent: { layout: { width: SLIDER_TRACK_WIDTH_PX } },
  });
  const travel = SLIDER_TRACK_WIDTH_PX - SLIDER_THUMB_WIDTH_PX;
  await fireEvent(slider, 'responderGrant', {
    nativeEvent: {
      locationX: SLIDER_THUMB_WIDTH_PX / 2 + (volumePercent / 100) * travel,
    },
  });
}

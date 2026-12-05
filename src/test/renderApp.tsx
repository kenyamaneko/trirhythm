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
import { HighScores } from '../domain/highScore/highScore';
import { FakePorts, createFakePorts } from './fakePorts';

export type Insets = {
  readonly top: number;
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
};

export type ScreenSize = {
  readonly width: number;
  readonly height: number;
  readonly insets?: Partial<Insets>;
};

export type RenderAppOptions = {
  /** 保存済みの補正値 (ms)。省略または null で未保存 (初回起動) */
  readonly correctionOffsetMs?: number | null;
  readonly highScores?: HighScores;
  /** アプリのバージョン。省略で 1.0.0 */
  readonly appVersion?: string;
  /** 保存済みの音量。省略で未保存 */
  readonly volumePercent?: number;
  /** 画面の大きさ。省略で横向きの 844×390、insets は 0 */
  readonly screenSize?: ScreenSize;
  /** 描画の直前に、偽の Ports を加工する (`jest.spyOn` で失敗させるなど) */
  readonly beforeRender?: (ports: FakePorts) => void | Promise<void>;
};

const DEFAULT_APP_VERSION = '1.0.0';

export const DEFAULT_SCREEN_SIZE: ScreenSize = { width: 844, height: 390 };

const NO_INSETS: Insets = { top: 0, left: 0, right: 0, bottom: 0 };

export async function renderApp(options: RenderAppOptions = {}) {
  const ports = createFakePorts();
  if (
    options.correctionOffsetMs !== undefined &&
    options.correctionOffsetMs !== null
  ) {
    await ports.storage.saveCorrectionOffset(options.correctionOffsetMs);
  }
  if (options.highScores !== undefined) {
    await ports.storage.saveHighScores(options.highScores);
  }
  if (options.volumePercent !== undefined) {
    await ports.storage.saveVolumePercent(options.volumePercent);
  }
  await options.beforeRender?.(ports);

  const { width, height, insets } = options.screenSize ?? DEFAULT_SCREEN_SIZE;
  Dimensions.set({
    window: { width, height, scale: 1, fontScale: 1 },
    screen: { width, height, scale: 1, fontScale: 1 },
  });
  const initialMetrics = {
    frame: { x: 0, y: 0, width, height },
    insets: { ...NO_INSETS, ...insets },
  };

  const rendered = await render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <AppRoot
        ports={ports}
        appVersion={options.appVersion ?? DEFAULT_APP_VERSION}
      />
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
  return { ports, rendered };
}

/** 偽の時刻を `timeMs` まで進め、時刻が来た予約の実行による画面の更新を待つ */
export async function advanceTimeTo(
  ports: FakePorts,
  timeMs: number,
): Promise<void> {
  await act(async () => {
    ports.scheduler.advanceTo(timeMs);
  });
}

export async function advanceTimeBy(
  ports: FakePorts,
  durationMs: number,
): Promise<void> {
  await advanceTimeTo(ports, ports.clock.nowMs() + durationMs);
}

export type PadSide = 'left' | 'right';

const EDGE_MARGIN_PX = 1;

/**
 * プレイ画面のパッドを、偽の時刻を `tapTimeMs` まで進めてからタップする。
 * タップのタイムスタンプは `tapTimeMs` で、到着時刻と等しくなる
 */
export async function tapPlayPad(
  ports: FakePorts,
  side: PadSide,
  tapTimeMs: number,
): Promise<void> {
  const { width } = Dimensions.get('window');
  const pageX = side === 'left' ? EDGE_MARGIN_PX : width - EDGE_MARGIN_PX;
  await touchStart(
    ports,
    () =>
      screen.getByRole('button', {
        name: side === 'left' ? /（左）/ : /（右）/,
      }),
    tapTimeMs,
    pageX,
  );
}

/** タイミング補正のパッドを、偽の時刻を `tapTimeMs` まで進めてからタップする */
export async function tapTimingCorrectionPad(
  ports: FakePorts,
  tapTimeMs: number,
): Promise<void> {
  await touchStart(
    ports,
    () => screen.getByRole('button', { name: 'タップパッド' }),
    tapTimeMs,
    0,
  );
}

async function touchStart(
  ports: FakePorts,
  findTarget: () => ReturnType<typeof screen.getByRole>,
  tapTimeMs: number,
  pageX: number,
): Promise<void> {
  const target = findTarget();
  await act(async () => {
    ports.scheduler.advanceTo(tapTimeMs);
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

/** アプリをバックグラウンドへ移す */
export async function enterBackground(ports: FakePorts): Promise<void> {
  await act(async () => {
    ports.appLifecycle.enterBackground();
  });
}

/** 戻る操作をする。アプリが受け付けたかを返す */
export async function pressBack(ports: FakePorts): Promise<boolean> {
  let handled = false;
  await act(async () => {
    handled = ports.backNavigation.requestBack();
  });
  return handled;
}

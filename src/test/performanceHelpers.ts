import '@testing-library/react-native/dist/matchers/extend-expect';
import { fireEvent, screen } from '@testing-library/react-native';
import { FakePorts } from './fakePorts';
import { PadSide, advanceTimeTo, tapPlayPad } from './renderApp';

const MS_PER_MINUTE = 60000;
const COUNT_IN_BEATS = 4;
const TOTAL_CLICKS = 20;
const RESULT_DELAY_MS = 200;
const PERFORMANCE_BEATS = 16;
const TRIPLET_DIVISIONS = 3;

/** 演奏中の 1 回のタップ。グリッドの時刻 (4 小節の頭からの ms) と、そこからのズレ */
export type PlayTap = {
  readonly side: PadSide;
  readonly gridTimeMs: number;
  readonly deviationMs: number;
};

/** 4 分音符 4 小節ぶん (16 個) のグリッドの時刻 (ms) */
export function quarterNoteGridTimesMs(bpm: number): number[] {
  const beatMs = MS_PER_MINUTE / bpm;
  return Array.from({ length: PERFORMANCE_BEATS }, (_, beat) => beat * beatMs);
}

/** 1 拍を 3 等分した位置 (0 から 2) のうち、`positions` の 4 小節ぶんのグリッドの時刻 (ms) */
export function oneBeatTripletGridTimesMs(
  bpm: number,
  positions: readonly number[],
): number[] {
  const beatMs = MS_PER_MINUTE / bpm;
  return Array.from({ length: PERFORMANCE_BEATS }, (_, beat) =>
    positions.map(
      position => beat * beatMs + (position * beatMs) / TRIPLET_DIVISIONS,
    ),
  ).flat();
}

/** 同じパッドを、グリッドの時刻ごとに、同じズレでタップする */
export function tapsOf(
  side: PadSide,
  gridTimesMs: readonly number[],
  deviationMs = 0,
): PlayTap[] {
  return gridTimesMs.map(gridTimeMs => ({ side, gridTimeMs, deviationMs }));
}

/**
 * 「開始」を押した後の演奏で、タップを時刻順にタップする。
 * タップの時刻は、最初のクリック + カウントイン 4 拍 + グリッドの時刻 + ズレ
 */
export async function tapDuringPlay(
  ports: FakePorts,
  bpm: number,
  taps: readonly PlayTap[],
): Promise<void> {
  const { firstClickTimeMs } = ports.clickPlayer.lastCall!;
  const barsStartMs = firstClickTimeMs + (COUNT_IN_BEATS * MS_PER_MINUTE) / bpm;
  const tapsInTimeOrder = [...taps].sort(
    (a, b) => a.gridTimeMs + a.deviationMs - (b.gridTimeMs + b.deviationMs),
  );
  for (const tap of tapsInTimeOrder) {
    await tapPlayPad(
      ports,
      tap.side,
      barsStartMs + tap.gridTimeMs + tap.deviationMs,
    );
  }
}

/** 「開始」を押した後の演奏が終わり、リザルトが出るまで時刻を進める */
export async function waitForResult(
  ports: FakePorts,
  bpm: number,
): Promise<void> {
  const { firstClickTimeMs } = ports.clickPlayer.lastCall!;
  await advanceTimeTo(
    ports,
    firstClickTimeMs + (TOTAL_CLICKS * MS_PER_MINUTE) / bpm + RESULT_DELAY_MS,
  );
  expect(screen.getByText('総合スコア')).toBeOnTheScreen();
}

/** 「開始」を押した後の演奏で、カウントインが終わるまで時刻を進める */
export async function waitForCountIn(
  ports: FakePorts,
  bpm: number,
): Promise<void> {
  const { firstClickTimeMs } = ports.clickPlayer.lastCall!;
  await advanceTimeTo(
    ports,
    firstClickTimeMs + (COUNT_IN_BEATS * MS_PER_MINUTE) / bpm,
  );
}

/** `name` のボタンを押す */
export async function pressButton(name: string): Promise<void> {
  await fireEvent.press(screen.getByRole('button', { name }));
}

/** メニュー画面で、`hand` のドロップダウンから譜面 `name` を選ぶ */
export async function selectChart(
  hand: '左手' | '右手',
  name: string,
): Promise<void> {
  await fireEvent.press(screen.getByRole('combobox', { name: hand }));
  await fireEvent.press(screen.getByRole('menuitem', { name }));
}

/** メニュー画面で、BPM帯のドロップダウンから `name` を選ぶ */
export async function selectBpmBand(name: string): Promise<void> {
  await fireEvent.press(screen.getByRole('combobox', { name: 'BPM帯' }));
  await fireEvent.press(screen.getByRole('menuitem', { name }));
}

/** メニュー画面で、BPM の「−」「＋」を押して、BPM を `targetBpm` にする */
export async function setBpm(targetBpm: number): Promise<void> {
  const currentBpm = Number(screen.getByText(/^\d+$/).props.children);
  for (let i = 0; i < Math.max(0, currentBpm - targetBpm); i += 1) {
    await fireEvent.press(screen.getByRole('button', { name: '−' }));
  }
  for (let i = 0; i < Math.max(0, targetBpm - currentBpm); i += 1) {
    await fireEvent.press(screen.getByRole('button', { name: '＋' }));
  }
}

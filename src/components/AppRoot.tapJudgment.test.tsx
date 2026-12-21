import '@testing-library/react-native/dist/matchers/extend-expect';
import { screen, within } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { DeviceBoundary, setUpDeviceStorage } from '../test/deviceBoundary';
import {
  createOneBeatTripletGridTimesMs,
  createQuarterNoteGridTimesMs,
  createTaps,
  pressEnabledButton,
  tapDuringPlay,
  setUpFakeTimersForUserEvents,
  waitForResultScreen,
} from '../test/operations';
import { startApp } from '../test/startApp';

const BPM = 100;
const EVEN_GRID_TIMES_MS = createQuarterNoteGridTimesMs(BPM);
const TRIPLET_GRID_TIMES_MS = createOneBeatTripletGridTimesMs(BPM, [0, 1, 2]);

async function startPlayAndTapGrids(device: DeviceBoundary): Promise<void> {
  await pressEnabledButton('はじめる');
  await pressEnabledButton('開始');
  await tapDuringPlay(device, [
    ...createTaps('left', EVEN_GRID_TIMES_MS.slice(0, 8), 0),
    ...createTaps('left', EVEN_GRID_TIMES_MS.slice(8, 12), 60),
    ...createTaps('right', TRIPLET_GRID_TIMES_MS.slice(0, 24), 0),
  ]);
  await waitForResultScreen(device);
}

setUpFakeTimersForUserEvents();

setUpDeviceStorage();

describe('[演奏]プレイ画面のタップの判定', () => {
  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で保存されていて、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 100 のとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを8個のグリッドにズレ 0 ms で、別の4個のグリッドにズレ +60 ms で、「3連（右）」のタップパッドを24個のグリッドにズレ 0 ms で、タップする時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面の「イーブン（左）」の判定数は「PERFECT 8・GREAT 0・GOOD 4・BAD 0・MISS 4」と表示される',
        },
      ],
    },
    async () => {
      const { device } = await startApp({ correctionOffsetMs: 0 });
      await startPlayAndTapGrids(device);

      expect(
        within(screen.getByLabelText(/^イーブン（左）/)).getByText(
          'PERFECT 8・GREAT 0・GOOD 4・BAD 0・MISS 4',
        ),
      ).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      steps: [
        {
          Given:
            '補正値が 0 ms で保存されていて、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 100 のとき',
          When: [
            'アプリを起動する',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面で「開始」ボタンを押す',
            'プレイ画面の「イーブン（左）」のタップパッドを8個のグリッドにズレ 0 ms で、別の4個のグリッドにズレ +60 ms で、「3連（右）」のタップパッドを24個のグリッドにズレ 0 ms で、タップする時刻の順に1回ずつタップする',
            'プレイ画面で演奏が終わるまで待つ',
          ],
          Then: 'リザルト画面の「3連（右）」の判定数は「PERFECT 24・GREAT 0・GOOD 0・BAD 0・MISS 24」と表示される',
        },
      ],
    },
    async () => {
      const { device } = await startApp({ correctionOffsetMs: 0 });
      await startPlayAndTapGrids(device);

      expect(
        within(screen.getByLabelText(/^3連（右）/)).getByText(
          'PERFECT 24・GREAT 0・GOOD 0・BAD 0・MISS 24',
        ),
      ).toBeOnTheScreen();
    },
  );
});

import { fireEvent, screen } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { FakePorts } from '../test/fakePorts';
import {
  advanceTimeTo,
  renderApp,
  tapTimingCorrectionPad,
} from '../test/renderApp';

const BEAT_MS = 600;
const WARM_UP_BEAT_COUNT = 4;
const TOTAL_BEAT_COUNT = 20;
const RESULT_DELAY_MS = 200;
const WARM_UP_DEVIATIONS_MS = [100, 80, 60, 40];
const MEASUREMENT_DEVIATIONS_MS = [
  10, 14, 18, 20, 22, 23, 24, 24, 24, 25, 26, 28, 30, 32, 34, 38,
];

async function pressMeasureButton(ports: FakePorts): Promise<number> {
  await fireEvent.press(screen.getByRole('button', { name: '測定する' }));
  return ports.clickPlayer.lastCall!.firstClickTimeMs;
}

async function tapBeats(
  ports: FakePorts,
  firstClickTimeMs: number,
  firstBeatIndex: number,
  deviationsMs: readonly number[],
): Promise<void> {
  for (const [index, deviationMs] of deviationsMs.entries()) {
    await tapTimingCorrectionPad(
      ports,
      firstClickTimeMs + (firstBeatIndex + index) * BEAT_MS + deviationMs,
    );
  }
}

async function waitForMeasurementEnd(
  ports: FakePorts,
  firstClickTimeMs: number,
): Promise<void> {
  await advanceTimeTo(
    ports,
    firstClickTimeMs + (TOTAL_BEAT_COUNT - 1) * BEAT_MS + RESULT_DELAY_MS,
  );
}

async function measureWithMeasurementTaps(ports: FakePorts): Promise<void> {
  const firstClickTimeMs = await pressMeasureButton(ports);
  await tapBeats(
    ports,
    firstClickTimeMs,
    WARM_UP_BEAT_COUNT,
    MEASUREMENT_DEVIATIONS_MS,
  );
  await waitForMeasurementEnd(ports, firstClickTimeMs);
}

describe('[本体:タイミング補正]測定中の音', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            '慣らしの4拍と測定の16拍が終わるまで待つ',
          ],
          Then: '鳴ったクリックの間隔は 600ms になる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      const firstClickTimeMs = await pressMeasureButton(ports);
      await waitForMeasurementEnd(ports, firstClickTimeMs);
      const { clickOffsetsMs } = ports.clickPlayer.lastCall!;
      const intervalsMs = clickOffsetsMs
        .slice(1)
        .map((offsetMs, index) => offsetMs - clickOffsetsMs[index]);
      expect(intervalsMs).toEqual(Array(19).fill(600));
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            '慣らしの4拍と測定の16拍が終わるまで待つ',
          ],
          Then: '鳴ったクリックは 20回になる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      const firstClickTimeMs = await pressMeasureButton(ports);
      await waitForMeasurementEnd(ports, firstClickTimeMs);
      expect(ports.clickPlayer.lastCall!.clickOffsetsMs).toHaveLength(20);
    },
  );
});

describe('[本体:タイミング補正]補正値の測定', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドで、慣らしの4拍を、ズレ +100・+80・+60・+40ms でタップする',
            'タイミング補正画面のタップパッドで、測定の16拍を、ズレ +10・+14・+18・+20・+22・+23・+24・+24・+24・+25・+26・+28・+30・+32・+34・+38ms でタップする',
          ],
          Then: 'タイミング補正画面の測定完了の表示に、補正値「+24 ms」が表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      const firstClickTimeMs = await pressMeasureButton(ports);
      await tapBeats(ports, firstClickTimeMs, 0, WARM_UP_DEVIATIONS_MS);
      await tapBeats(
        ports,
        firstClickTimeMs,
        WARM_UP_BEAT_COUNT,
        MEASUREMENT_DEVIATIONS_MS,
      );
      await waitForMeasurementEnd(ports, firstClickTimeMs);
      expect(screen.getByText('+24 ms')).toBeOnTheScreen();
    },
  );
});

describe('[本体:タイミング補正]測定のやり直し', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            '測定の16拍のあいだ、タップしない',
          ],
          Then: 'タイミング補正画面に、「タップが足りませんでした」「もう一度測定してください」の案内が表示される',
        },
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドで、測定の16拍を、ズレ +10・+14・+18・+20・+22・+23・+24・+24・+24・+25・+26・+28・+30・+32・+34・+38ms でタップする',
          ],
          Then: 'タイミング補正画面に、測定完了の表示が出る',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      const firstClickTimeMs = await pressMeasureButton(ports);
      await waitForMeasurementEnd(ports, firstClickTimeMs);
      expect(screen.getByText(/足りません/)).toBeOnTheScreen();
      expect(screen.getByText(/もう一度測定/)).toBeOnTheScreen();

      await measureWithMeasurementTaps(ports);
      expect(screen.getByText(/測定完了/)).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '異常系',
      観点: ['回復確認'],
      steps: [
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            '測定の16拍のあいだ、タップしない',
          ],
          Then: 'タイミング補正画面に、「タップが足りませんでした」「もう一度測定してください」の案内が表示される',
        },
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドで、測定の16拍を、ズレ +10・+14・+18・+20・+22・+23・+24・+24・+24・+25・+26・+28・+30・+32・+34・+38ms でタップする',
          ],
          Then: 'タイミング補正画面に、「タップが足りませんでした」「もう一度測定してください」の案内は表示されない',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      const firstClickTimeMs = await pressMeasureButton(ports);
      await waitForMeasurementEnd(ports, firstClickTimeMs);
      expect(screen.getByText(/足りません/)).toBeOnTheScreen();
      expect(screen.getByText(/もう一度測定/)).toBeOnTheScreen();

      await measureWithMeasurementTaps(ports);
      expect(screen.queryByText(/足りません/)).toBeNull();
      expect(screen.queryByText(/もう一度測定/)).toBeNull();
    },
  );
});

describe('[本体:タイミング補正]測定が成立しなかったあとの画面', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '異常系',
      steps: [
        {
          When: [
            'タイミング補正画面で「測定する」ボタンを押す',
            '測定の16拍のあいだ、タップしない',
          ],
          Then: 'タイミング補正画面に、「測定する」ボタンが表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      const firstClickTimeMs = await pressMeasureButton(ports);
      await waitForMeasurementEnd(ports, firstClickTimeMs);
      expect(
        screen.getByRole('button', { name: '測定する' }),
      ).toBeOnTheScreen();
    },
  );
});

describe('[本体:タイミング補正]測り直し', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値が保存されていないとき',
          When: [
            'アプリを起動する',
            'タイミング補正画面で「測定する」ボタンを押す',
            'タイミング補正画面のタップパッドで、測定の16拍を、ズレ +10・+14・+18・+20・+22・+23・+24・+24・+24・+25・+26・+28・+30・+32・+34・+38ms でタップする',
            'タイミング補正画面で「測り直す」ボタンを押す',
          ],
          Then: 'タイミング補正画面に、「測定する」ボタンが表示される',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp();
      await measureWithMeasurementTaps(ports);
      await fireEvent.press(screen.getByRole('button', { name: '測り直す' }));
      expect(
        screen.getByRole('button', { name: '測定する' }),
      ).toBeOnTheScreen();
    },
  );
});

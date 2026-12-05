import {
  calculateCorrection,
  createCalibrationClickTimes,
} from '../domain/timingCorrection/timingCorrection';
import { ClickPlayer, ScheduledClicks } from '../port/audio';
import { Clock } from '../port/clock';
import { Scheduler } from '../port/scheduler';
import { CorrectionOffsetStore } from '../port/storage';
import { assertNever } from '../utils/assertNever';
import {
  MutableObservable,
  Observable,
  createObservable,
} from '../utils/observable';
import {
  ArrivedTap,
  TAP_RECEPTION_MARGIN_MS,
  convertTapsToClockTimesMs,
} from './tapReception';

/** タイミング補正の状態 */
export type TimingCorrectionState =
  | {
      readonly phase: 'beforeMeasurement';
      /** 直前の測定が、有効なタップが足りず成立しなかったか */
      readonly isInsufficientTaps: boolean;
    }
  | { readonly phase: 'measuring' }
  | {
      readonly phase: 'measured';
      /** 測定した補正値 (ms)。遅れる傾向は正 */
      readonly correctionOffsetMs: number;
    };

/** 1 回のタイミング補正。慣らしの拍のあと、測定の拍のクリックに合わせてタップする */
export interface TimingCorrectionSession
  extends Observable<TimingCorrectionState> {
  /** クリックを鳴らし、測定を始める */
  startMeasurement(): Promise<void>;
  /** タップを受け付ける。測定中でないときは何もしない */
  recordTap(timestampMs: number): void;
  /** 測定完了の状態から、測定前の状態に戻す */
  discardMeasurement(): void;
  /**
   * 測定した補正値を保存する
   * @returns 保存した補正値 (ms)
   * @throws 測定が完了していないとき
   */
  saveCorrection(): Promise<number>;
  /** 測定を中断する。鳴っていないクリックを止め、補正値は保存しない */
  cancel(): void;
}

/** タイミング補正に必要な port */
export type TimingCorrectionPorts = {
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly clickPlayer: ClickPlayer;
  readonly correctionOffsetStore: CorrectionOffsetStore;
};

export function createTimingCorrectionSession(
  ports: TimingCorrectionPorts,
): TimingCorrectionSession {
  const clickOffsetsMs = createCalibrationClickTimes();
  const state: MutableObservable<TimingCorrectionState> =
    createObservable<TimingCorrectionState>({
      phase: 'beforeMeasurement',
      isInsufficientTaps: false,
    });
  const recordedTaps: ArrivedTap[] = [];
  let cancelTimer: (() => void) | null = null;
  let scheduledClicks: ScheduledClicks | null = null;
  let isCancelled = false;
  let isReceivingTaps = false;

  function stopMeasurement(): void {
    isReceivingTaps = false;
    cancelTimer?.();
    cancelTimer = null;
    scheduledClicks?.stop();
    scheduledClicks = null;
  }

  function finishMeasurement(firstClickTimeMs: number): void {
    isReceivingTaps = false;
    const result = calculateCorrection(
      convertTapsToClockTimesMs(recordedTaps).map(
        timeMs => timeMs - firstClickTimeMs,
      ),
    );
    switch (result.kind) {
      case 'measured':
        state.setValue({
          phase: 'measured',
          correctionOffsetMs: result.correctionOffsetMs,
        });
        break;
      case 'insufficientTaps':
        state.setValue({
          phase: 'beforeMeasurement',
          isInsufficientTaps: true,
        });
        break;
      default:
        assertNever(result);
    }
  }

  async function startMeasurement(): Promise<void> {
    if (isCancelled || state.getValue().phase !== 'beforeMeasurement') {
      return;
    }
    recordedTaps.length = 0;
    state.setValue({ phase: 'measuring' });
    try {
      const clicks = await ports.clickPlayer.scheduleClicks(clickOffsetsMs);
      if (isCancelled) {
        clicks.stop();
        return;
      }
      scheduledClicks = clicks;
      isReceivingTaps = true;
      const lastClickOffsetMs = clickOffsetsMs[clickOffsetsMs.length - 1];
      const finishTimeMs =
        clicks.firstClickTimeMs + lastClickOffsetMs + TAP_RECEPTION_MARGIN_MS;
      cancelTimer = ports.scheduler.runAfter(
        Math.max(0, finishTimeMs - ports.clock.nowMs()),
        () => finishMeasurement(clicks.firstClickTimeMs),
      );
    } catch (error) {
      stopMeasurement();
      state.setValue({
        phase: 'beforeMeasurement',
        isInsufficientTaps: false,
      });
      throw error;
    }
  }

  function recordTap(timestampMs: number): void {
    if (!isReceivingTaps) {
      return;
    }
    recordedTaps.push({ timestampMs, arrivedAtMs: ports.clock.nowMs() });
  }

  function discardMeasurement(): void {
    if (state.getValue().phase === 'measured') {
      state.setValue({
        phase: 'beforeMeasurement',
        isInsufficientTaps: false,
      });
    }
  }

  async function saveCorrection(): Promise<number> {
    const current = state.getValue();
    if (current.phase !== 'measured') {
      throw new Error('測定が完了していないため、補正値を保存できません');
    }
    await ports.correctionOffsetStore.saveCorrectionOffset(
      current.correctionOffsetMs,
    );
    return current.correctionOffsetMs;
  }

  function cancel(): void {
    isCancelled = true;
    stopMeasurement();
  }

  return {
    ...state,
    startMeasurement,
    recordTap,
    discardMeasurement,
    saveCorrection,
    cancel,
  };
}

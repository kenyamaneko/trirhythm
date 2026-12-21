import {
  HighScores,
  recordHighScore,
  roundTotalScore,
} from '../domain/highScore/highScore';
import { Judgment } from '../domain/judgment/judgment';
import { GridResult, Tap, judgeTaps } from '../domain/judgment/judgeTaps';
import { summarizeJudgments } from '../domain/judgment/judgmentSummary';
import {
  PadAssignment,
  PadPosition,
  getPartAtPosition,
} from '../domain/padAssignment/padAssignment';
import {
  BEATS_PER_BAR,
  PARTS,
  PLAY_BAR_COUNT,
  Part,
} from '../domain/practicePattern/chart';
import { createGrids } from '../domain/practicePattern/grid';
import { PracticePatternId } from '../domain/practicePattern/practicePattern';
import { getPracticePattern } from '../domain/practicePattern/practicePatterns';
import { calculatePartScore, calculateTotalScore } from '../domain/score/score';
import { Clock } from '../port/clock';
import { ClickPlayer, ScheduledClicks } from '../port/audio';
import { Scheduler } from '../port/scheduler';
import { CorrectionOffsetStore, HighScoreStore } from '../port/storage';
import {
  loadCorrectionOffsetOrInitial,
  loadHighScoresOrInitial,
} from './savedData';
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

const MILLISECONDS_PER_MINUTE = 60000;

/** 演奏の前に鳴らすカウントインの小節数 */
const COUNT_IN_BAR_COUNT = 1;

/** 演奏で鳴らすクリックの数。カウントインと演奏の拍ごとに 1 回 */
const CLICK_COUNT = (COUNT_IN_BAR_COUNT + PLAY_BAR_COUNT) * BEATS_PER_BAR;

/** パッドをタップした位置と、入力イベントの時刻 */
export type PadTap = {
  readonly position: PadPosition;
  /** 入力イベントが持つ、タップした時刻 (ms) */
  readonly timestampMs: number;
};

/** 演奏の状態 */
export type PlaySessionState =
  | { readonly phase: 'ready' }
  | {
      readonly phase: 'inProgress';
      /** 鳴っているクリックの、小節内の拍の位置 (0 始まり)。最初のクリックが鳴る前は null */
      readonly currentBeat: number | null;
    }
  | { readonly phase: 'finished' };

/** 1 つのパートの演奏の結果 */
export type PartResult = {
  /** 100 点満点のスコア */
  readonly score: number;
  /** 判定ごとの数。MISS は、見逃しと休符でのタップの合計 */
  readonly judgmentCounts: Readonly<Record<Judgment, number>>;
};

/** 演奏の結果 */
export type PlayResult = {
  readonly practicePatternId: PracticePatternId;
  readonly bpm: number;
  readonly padAssignment: PadAssignment;
  /** 小数点以下 2 桁に丸めた総合スコア */
  readonly totalScore: number;
  readonly partResults: Readonly<Record<Part, PartResult>>;
  readonly isHighScoreUpdated: boolean;
  /** この演奏を記録したあとのハイスコア */
  readonly highScores: HighScores;
};

/** 演奏する練習パターン・BPM・左右の割り当て */
export type PlaySessionParams = {
  readonly practicePatternId: PracticePatternId;
  readonly bpm: number;
  readonly padAssignment: PadAssignment;
};

/** 演奏の終了と失敗の通知先 */
export type PlaySessionCallbacks = {
  /** 4 小節を叩き切り、結果が出たときに呼ぶ。中断した演奏では呼ばない */
  onFinished(result: PlayResult): void;
  /** 演奏の開始か終了の処理に失敗したときに呼ぶ。演奏は、開始前の状態に戻っている */
  onFailed(error: unknown): void;
};

/** 1 回の演奏。カウントイン 1 小節のあと、4 小節を演奏する */
export interface PlaySession extends Observable<PlaySessionState> {
  /** 演奏を始める。補正値を保存していないときは失敗する */
  start(): Promise<void>;
  /** パッドのタップを受け付ける。演奏が始まっていないときと、終わったあとは何もしない */
  recordTap(tap: PadTap): void;
  /** 演奏を中断する。鳴っていないクリックを止め、結果は記録しない */
  cancel(): void;
}

/** 演奏に必要な port */
export type PlaySessionPorts = {
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly clickPlayer: ClickPlayer;
  readonly correctionOffsetStore: CorrectionOffsetStore;
  readonly highScoreStore: HighScoreStore;
};

type RecordedTap = ArrivedTap & { readonly position: PadPosition };

export function createPlaySession(
  ports: PlaySessionPorts,
  params: PlaySessionParams,
  callbacks: PlaySessionCallbacks,
): PlaySession {
  const pattern = getPracticePattern(params.practicePatternId);
  const beatMs = MILLISECONDS_PER_MINUTE / params.bpm;
  const state: MutableObservable<PlaySessionState> =
    createObservable<PlaySessionState>({ phase: 'ready' });
  const recordedTaps: RecordedTap[] = [];
  const cancelTimers: (() => void)[] = [];
  let scheduledClicks: ScheduledClicks | null = null;
  let isCancelled = false;
  let isReceivingTaps = false;

  function cancelTimersAndClicks(): void {
    isReceivingTaps = false;
    cancelTimers.splice(0).forEach(cancelTimer => cancelTimer());
    scheduledClicks?.stop();
    scheduledClicks = null;
  }

  function returnToReady(): void {
    cancelTimersAndClicks();
    recordedTaps.length = 0;
    state.setValue({ phase: 'ready' });
  }

  function runAtClockTime(timeMs: number, task: () => void): void {
    const delayMs = Math.max(0, timeMs - ports.clock.nowMs());
    cancelTimers.push(ports.scheduler.runAfter(delayMs, task));
  }

  function judgeRecordedTaps(
    firstClickTimeMs: number,
    correctionOffsetMs: number,
  ): readonly GridResult[] {
    const playStartTimeMs =
      firstClickTimeMs + COUNT_IN_BAR_COUNT * BEATS_PER_BAR * beatMs;
    const clockTimesMs = convertTapsToClockTimesMs(recordedTaps);
    const taps: Tap[] = recordedTaps.map((tap, index) => ({
      part: getPartAtPosition(params.padAssignment, tap.position),
      timeMs: clockTimesMs[index] - playStartTimeMs,
    }));
    return judgeTaps(
      taps,
      createGrids(pattern, params.bpm, PLAY_BAR_COUNT),
      correctionOffsetMs,
    );
  }

  async function finish(
    firstClickTimeMs: number,
    correctionOffsetMs: number,
  ): Promise<void> {
    isReceivingTaps = false;
    const results = judgeRecordedTaps(firstClickTimeMs, correctionOffsetMs);
    const [evenPart, tripletPart] = PARTS;
    const evenScore = calculatePartScore(results, evenPart);
    const tripletScore = calculatePartScore(results, tripletPart);
    const totalScore = roundTotalScore(
      calculateTotalScore(evenScore, tripletScore),
    );
    const recorded = recordHighScore(
      await loadHighScoresOrInitial(ports.highScoreStore),
      pattern.id,
      params.bpm,
      totalScore,
    );
    if (isCancelled) {
      return;
    }
    if (recorded.isUpdated) {
      await ports.highScoreStore.saveHighScores(recorded.highScores);
    }
    state.setValue({ phase: 'finished' });
    callbacks.onFinished({
      practicePatternId: pattern.id,
      bpm: params.bpm,
      padAssignment: params.padAssignment,
      totalScore,
      partResults: {
        evenPart: {
          score: evenScore,
          judgmentCounts: summarizeJudgments(results, evenPart).judgmentCounts,
        },
        tripletPart: {
          score: tripletScore,
          judgmentCounts: summarizeJudgments(results, tripletPart)
            .judgmentCounts,
        },
      },
      isHighScoreUpdated: recorded.isUpdated,
      highScores: recorded.highScores,
    });
  }

  async function start(): Promise<void> {
    if (isCancelled || state.getValue().phase !== 'ready') {
      return;
    }
    state.setValue({ phase: 'inProgress', currentBeat: null });
    try {
      const correctionOffsetMs = await loadCorrectionOffsetOrInitial(
        ports.correctionOffsetStore,
      );
      if (correctionOffsetMs === null) {
        throw new Error('補正値が保存されていないため、演奏を始められません');
      }
      const clicks = await ports.clickPlayer.scheduleClicks(
        Array.from({ length: CLICK_COUNT }, (_, index) => index * beatMs),
      );
      if (isCancelled) {
        clicks.stop();
        return;
      }
      scheduledClicks = clicks;
      isReceivingTaps = true;
      for (let index = 0; index < CLICK_COUNT; index += 1) {
        runAtClockTime(clicks.firstClickTimeMs + index * beatMs, () =>
          state.setValue({
            phase: 'inProgress',
            currentBeat: index % BEATS_PER_BAR,
          }),
        );
      }
      runAtClockTime(
        clicks.firstClickTimeMs +
          CLICK_COUNT * beatMs +
          TAP_RECEPTION_MARGIN_MS,
        () => {
          finish(clicks.firstClickTimeMs, correctionOffsetMs).catch(error => {
            returnToReady();
            callbacks.onFailed(error);
          });
        },
      );
    } catch (error) {
      returnToReady();
      throw error;
    }
  }

  function recordTap(tap: PadTap): void {
    if (!isReceivingTaps) {
      return;
    }
    recordedTaps.push({
      position: tap.position,
      timestampMs: tap.timestampMs,
      arrivedAtMs: ports.clock.nowMs(),
    });
  }

  function cancel(): void {
    isCancelled = true;
    cancelTimersAndClicks();
  }

  return { ...state, start, recordTap, cancel };
}

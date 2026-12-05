import { InMemoryStorage } from '../adapter/inMemoryStorage';
import {
  ClickPlayer,
  DemoPlayback,
  DemoPlayer,
  DemoSound,
  ScheduledClicks,
  VolumeController,
} from '../port/audio';
import { AppLifecycle } from '../port/appLifecycle';
import { BackNavigation } from '../port/backNavigation';
import { Clock } from '../port/clock';
import { LinkOpener } from '../port/linkOpener';
import { Ports } from '../port/ports';
import { CancelTimer, Scheduler } from '../port/scheduler';

/** 偽の `ClickPlayer` が、最初のクリックを鳴らす時刻に使う、偽の `Clock` の現在時刻からの遅れ (ms) */
export const FIRST_CLICK_DELAY_MS = 500;

type PendingTask = {
  readonly timeMs: number;
  readonly sequence: number;
  readonly task: () => void;
};

/** テストが進める時刻。`Clock` と `Scheduler` を 1 つの時刻で実装する */
export class FakeTimeline implements Clock, Scheduler {
  private currentMs: number;
  private pendingTasks: PendingTask[] = [];
  private nextSequence = 0;

  constructor(startMs = 0) {
    this.currentMs = startMs;
  }

  nowMs(): number {
    return this.currentMs;
  }

  runAfter(delayMs: number, task: () => void): CancelTimer {
    const pending: PendingTask = {
      timeMs: this.currentMs + Math.max(0, delayMs),
      sequence: this.nextSequence++,
      task,
    };
    this.pendingTasks.push(pending);
    return () => {
      this.pendingTasks = this.pendingTasks.filter(
        candidate => candidate !== pending,
      );
    };
  }

  /** まだ実行していない予約の数 */
  get pendingTaskCount(): number {
    return this.pendingTasks.length;
  }

  /** 時刻を `timeMs` まで進め、途中で時刻が来た予約を、時刻順 (同時刻は予約順) に実行する */
  advanceTo(timeMs: number): void {
    if (timeMs < this.currentMs) {
      throw new Error(
        `時刻は戻せません (現在 ${this.currentMs} ms、指定 ${timeMs} ms)`,
      );
    }
    for (;;) {
      const next = this.takeNextTaskUntil(timeMs);
      if (next === null) {
        break;
      }
      this.currentMs = next.timeMs;
      next.task();
    }
    this.currentMs = timeMs;
  }

  advanceBy(durationMs: number): void {
    this.advanceTo(this.currentMs + durationMs);
  }

  private takeNextTaskUntil(timeMs: number): PendingTask | null {
    let earliest: PendingTask | null = null;
    for (const candidate of this.pendingTasks) {
      if (
        candidate.timeMs <= timeMs &&
        (earliest === null ||
          candidate.timeMs < earliest.timeMs ||
          (candidate.timeMs === earliest.timeMs &&
            candidate.sequence < earliest.sequence))
      ) {
        earliest = candidate;
      }
    }
    if (earliest === null) {
      return null;
    }
    this.pendingTasks = this.pendingTasks.filter(
      candidate => candidate !== earliest,
    );
    return earliest;
  }
}

/** `scheduleClicks` の 1 回の呼び出し。`stop` が呼ばれると、同じ記録に反映される */
export class ScheduleClicksCall {
  private stopCount = 0;

  constructor(
    /** 渡された、最初のクリックからの各クリックの時刻 (ms) */
    readonly clickOffsetsMs: readonly number[],
    /** 返した `firstClickTimeMs` */
    readonly firstClickTimeMs: number,
  ) {}

  /** `stop` が呼ばれた回数 */
  get stopCallCount(): number {
    return this.stopCount;
  }

  /** `stop` が 1 回以上呼ばれたか */
  get isStopped(): boolean {
    return this.stopCount > 0;
  }

  recordStop(): void {
    this.stopCount += 1;
  }
}

export class FakeClickPlayer implements ClickPlayer {
  private readonly recordedCalls: ScheduleClicksCall[] = [];

  constructor(private readonly clock: Clock) {}

  /** 呼び出しの記録。古い順 */
  get calls(): readonly ScheduleClicksCall[] {
    return [...this.recordedCalls];
  }

  get lastCall(): ScheduleClicksCall | null {
    return this.recordedCalls[this.recordedCalls.length - 1] ?? null;
  }

  async scheduleClicks(
    clickOffsetsMs: readonly number[],
  ): Promise<ScheduledClicks> {
    const firstClickTimeMs = this.clock.nowMs() + FIRST_CLICK_DELAY_MS;
    const call = new ScheduleClicksCall([...clickOffsetsMs], firstClickTimeMs);
    this.recordedCalls.push(call);
    return { firstClickTimeMs, stop: () => call.recordStop() };
  }
}

export class FakeDemoPlayer implements DemoPlayer {
  private playbackCount = 0;
  private currentPlayback: number | null = null;
  private currentSounds: readonly DemoSound[] = [];
  private currentBarLengthMs: number | null = null;
  private started = 0;
  private stopped = 0;

  /** 再生中か */
  get isPlaying(): boolean {
    return this.currentPlayback !== null;
  }

  /** 最後に再生を始めたときの音。まだ始めていないとき空 */
  get sounds(): readonly DemoSound[] {
    return this.currentSounds;
  }

  /** 最後に再生を始めたときの 1 小節の長さ (ms)。まだ始めていないとき null */
  get barLengthMs(): number | null {
    return this.currentBarLengthMs;
  }

  /** `startDemo` を呼んだ回数 */
  get startCallCount(): number {
    return this.started;
  }

  /** 再生を止めた回数 (再生中でないときの `stop` は数えない) */
  get stopCallCount(): number {
    return this.stopped;
  }

  async startDemo(
    sounds: readonly DemoSound[],
    barLengthMs: number,
  ): Promise<DemoPlayback> {
    const playback = ++this.playbackCount;
    this.currentPlayback = playback;
    this.currentSounds = [...sounds];
    this.currentBarLengthMs = barLengthMs;
    this.started += 1;
    return {
      stop: () => {
        if (this.currentPlayback === playback) {
          this.currentPlayback = null;
          this.stopped += 1;
        }
      },
    };
  }
}

export class FakeVolumeController implements VolumeController {
  private readonly history: number[] = [];

  /** 最後に設定された音量。まだ設定されていないとき null */
  get volumePercent(): number | null {
    return this.history[this.history.length - 1] ?? null;
  }

  /** 設定された音量の履歴。古い順 */
  get volumeHistory(): readonly number[] {
    return [...this.history];
  }

  setVolume(volumePercent: number): void {
    this.history.push(volumePercent);
  }
}

export class FakeAppLifecycle implements AppLifecycle {
  private readonly listeners = new Set<() => void>();

  /** 購読中の数 */
  get listenerCount(): number {
    return this.listeners.size;
  }

  onEnteredBackground(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** アプリがバックグラウンドに移ったことにする */
  enterBackground(): void {
    [...this.listeners].forEach(listener => listener());
  }
}

export class FakeBackNavigation implements BackNavigation {
  private readonly handlers: (() => boolean)[] = [];

  /** 購読中の数 */
  get handlerCount(): number {
    return this.handlers.length;
  }

  onBackRequested(handler: () => boolean): () => void {
    this.handlers.push(handler);
    return () => {
      const index = this.handlers.indexOf(handler);
      if (index >= 0) {
        this.handlers.splice(index, 1);
      }
    };
  }

  /**
   * 戻る操作をする。後から購読した順に呼び、受け付けた処理があればそこで止める
   * @returns アプリが受け付けたか。false なら端末の既定の動作になる
   */
  requestBack(): boolean {
    for (const handler of [...this.handlers].reverse()) {
      if (handler()) {
        return true;
      }
    }
    return false;
  }
}

export class FakeLinkOpener implements LinkOpener {
  private readonly urls: string[] = [];

  /** 開いた URL。古い順 */
  get openedUrls(): readonly string[] {
    return [...this.urls];
  }

  async openUrl(url: string): Promise<void> {
    this.urls.push(url);
  }
}

/** 偽の `Ports` 一式。`Ports` として `AppRoot` に渡せ、テストが観測・操作する口も持つ */
export type FakePorts = Ports & {
  readonly clock: FakeTimeline;
  readonly scheduler: FakeTimeline;
  readonly clickPlayer: FakeClickPlayer;
  readonly demoPlayer: FakeDemoPlayer;
  readonly volumeController: FakeVolumeController;
  readonly correctionOffsetStore: InMemoryStorage;
  readonly highScoreStore: InMemoryStorage;
  readonly volumeStore: InMemoryStorage;
  readonly appLifecycle: FakeAppLifecycle;
  readonly backNavigation: FakeBackNavigation;
  readonly linkOpener: FakeLinkOpener;
  /** 4 つの保存先の実体 */
  readonly storage: InMemoryStorage;
};

export function createFakePorts(): FakePorts {
  const timeline = new FakeTimeline();
  const storage = new InMemoryStorage();
  return {
    clock: timeline,
    scheduler: timeline,
    clickPlayer: new FakeClickPlayer(timeline),
    demoPlayer: new FakeDemoPlayer(),
    volumeController: new FakeVolumeController(),
    correctionOffsetStore: storage,
    highScoreStore: storage,
    volumeStore: storage,
    appLifecycle: new FakeAppLifecycle(),
    backNavigation: new FakeBackNavigation(),
    linkOpener: new FakeLinkOpener(),
    storage,
  };
}

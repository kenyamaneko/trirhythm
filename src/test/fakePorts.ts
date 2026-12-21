import { AppLifecycle, Unsubscribe } from '../port/appLifecycle';
import { BackNavigation } from '../port/backNavigation';
import { Clock } from '../port/clock';
import { CancelTimer, Scheduler } from '../port/scheduler';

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

/** 画面のテストで、アプリがバックグラウンドに移ることはないため、通知しない */
export class FakeAppLifecycle implements AppLifecycle {
  onEnteredBackground(): Unsubscribe {
    return () => {};
  }
}

/** 画面のテストで、戻る操作はしないため、受け付ける処理を呼ばない */
export class FakeBackNavigation implements BackNavigation {
  onBackRequested(): Unsubscribe {
    return () => {};
  }
}

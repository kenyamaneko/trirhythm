import { CancelTimer, Scheduler } from '../port/scheduler';

/** `setTimeout` による処理の予約 */
export class TimeoutScheduler implements Scheduler {
  runAfter(delayMs: number, task: () => void): CancelTimer {
    const timer = setTimeout(task, delayMs);
    return () => clearTimeout(timer);
  }
}

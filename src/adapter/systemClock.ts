import { Clock } from '../port/clock';

/** `performance.now()` による時刻 */
export class SystemClock implements Clock {
  nowMs(): number {
    return performance.now();
  }
}

/** 予約した処理を取り消す */
export type CancelTimer = () => void;

/** 処理の予約 */
export interface Scheduler {
  /** `delayMs` 後に `task` を 1 回実行する */
  runAfter(delayMs: number, task: () => void): CancelTimer;
}

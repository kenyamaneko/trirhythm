/** 購読の解除 */
export type Unsubscribe = () => void;

/** アプリの状態の変化 */
export interface AppLifecycle {
  /** アプリがバックグラウンドに移ったときに `listener` を呼ぶ */
  onEnteredBackground(listener: () => void): Unsubscribe;
}

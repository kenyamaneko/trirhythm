import { Unsubscribe } from './appLifecycle';

/** 端末の戻る操作 (Android の戻るボタンやジェスチャー) */
export interface BackNavigation {
  /**
   * 戻る操作のときに `handler` を呼ぶ
   * @param handler 戻る操作を受け付けたら true を返す。false を返すと端末の既定の動作 (アプリを閉じるなど) になる
   */
  onBackRequested(handler: () => boolean): Unsubscribe;
}

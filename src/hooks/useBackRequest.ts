import { useEffect, useRef } from 'react';
import { useAppEnvironment } from '../state/appEnvironment';

/**
 * 端末の戻る操作を受け取る
 * @param handler 戻る操作を受け付けたら true を返す。false を返すと端末の既定の動作になる
 */
export function useBackRequest(handler: () => boolean): void {
  const { backNavigation } = useAppEnvironment();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(
    () => backNavigation.onBackRequested(() => handlerRef.current()),
    [backNavigation],
  );
}

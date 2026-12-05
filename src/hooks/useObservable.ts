import { useSyncExternalStore } from 'react';
import { Observable } from '../utils/observable';

/** `Observable` の現在の値を読み、変わったら再描画する */
export function useObservable<T>(observable: Observable<T>): T {
  return useSyncExternalStore(observable.subscribe, observable.getValue);
}

/** 値の変化を購読できる、値の入れ物 */
export interface Observable<T> {
  getValue(): T;
  /** 値が変わるたびに `listener` を呼ぶ。戻り値で購読を解除する */
  subscribe(listener: () => void): () => void;
}

/** 値を書き換えられる `Observable` */
export interface MutableObservable<T> extends Observable<T> {
  setValue(value: T): void;
}

export function createObservable<T>(initialValue: T): MutableObservable<T> {
  let value = initialValue;
  const listeners = new Set<() => void>();
  return {
    getValue: () => value,
    setValue: next => {
      value = next;
      listeners.forEach(listener => listener());
    },
    subscribe: listener => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** `switch` の `default` で呼び、網羅できていない値をコンパイル時と実行時に検出する */
export function assertNever(value: never): never {
  throw new Error(`想定外の値です: ${JSON.stringify(value)}`);
}

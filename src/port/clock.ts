/** 現在時刻。音の再生時刻の計算結果と、タップの到着時刻の両方に、この値を使う */
export interface Clock {
  /** 単調に増える時刻 (ms)。起点は実装が決める */
  nowMs(): number;
}

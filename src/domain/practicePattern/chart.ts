/** 小節の拍の数 (拍子は 4/4 のみ) */
export const BEATS_PER_BAR = 4;

/** 1 拍を分けた tick の数。イーブンの 8 分音符 (6 tick)・1 拍 3 連 (4 tick)・2 拍 3 連 (8 tick) を整数で表せる最小の数 */
export const TICKS_PER_BEAT = 12;

/** 1 回の演奏で繰り返す小節の数 */
export const PLAY_BAR_COUNT = 4;

/** イーブン側と 3 連側 */
export const PARTS = ['evenPart', 'tripletPart'] as const;

/** イーブン側 (`evenPart`) または 3 連側 (`tripletPart`) */
export type Part = (typeof PARTS)[number];

/** 3 連の何番目かの最小と最大 */
export const MIN_TRIPLET_ORDER = 1;
export const MAX_TRIPLET_ORDER = 3;

/** 譜面のノーツ。休符も 1 つのノーツとして持つ */
export type Note = {
  /** 小節内の拍の位置。0 始まりで、0 以上 `BEATS_PER_BAR` 未満の整数 */
  readonly beat: number;
  /** 拍内位置。0 始まりで、0 以上 `TICKS_PER_BEAT` 未満の整数 */
  readonly tickInBeat: number;
  readonly part: Part;
  /** 3 連の何番目か。1 始まりで 1〜3。イーブン側のノーツは null */
  readonly tripletOrder: number | null;
  readonly isRest: boolean;
};

/** 譜面を区別する識別子 */
export type ChartId = string;

/** 1 つのパートの譜面。1 小節分のノーツを持ち、演奏では同じ譜面を `PLAY_BAR_COUNT` 回繰り返す */
export type Chart = {
  readonly id: ChartId;
  /** 画面に表示する名前 (例: 1拍3連) */
  readonly name: string;
  readonly part: Part;
  /** この譜面で選べる BPM の上限 */
  readonly maxBpm: number;
  readonly notes: readonly Note[];
};

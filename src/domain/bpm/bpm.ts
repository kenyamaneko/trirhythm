/** BPM の下限 */
export const MIN_BPM = 60;

/** BPM の上限 */
export const MAX_BPM = 210;

/** BPM 帯とその名前、範囲。BPM の小さい順。名前は速度標語 */
export const BPM_BAND_RANGES = [
  { bpmBand: '60-89', name: 'Andante', minBpm: 60, maxBpm: 89 },
  { bpmBand: '90-119', name: 'Moderato', minBpm: 90, maxBpm: 119 },
  { bpmBand: '120-149', name: 'Allegro', minBpm: 120, maxBpm: 149 },
  { bpmBand: '150-179', name: 'Vivace', minBpm: 150, maxBpm: 179 },
  { bpmBand: '180-210', name: 'Presto', minBpm: 180, maxBpm: 210 },
] as const;

/** BPM 帯。値は「60〜89」のような表示の `〜` を `-` にしたもの */
export type BpmBand = (typeof BPM_BAND_RANGES)[number]['bpmBand'];

/**
 * BPM が 1 刻みで `MIN_BPM` 以上 `MAX_BPM` 以下の整数かを確かめる
 * @throws 範囲外または整数でないとき
 */
export function assertValidBpm(bpm: number): void {
  if (!Number.isInteger(bpm) || bpm < MIN_BPM || bpm > MAX_BPM) {
    throw new RangeError(
      `BPM ${bpm} は ${MIN_BPM} 以上 ${MAX_BPM} 以下の整数ではありません`,
    );
  }
}

/**
 * BPM が属する BPM 帯を求める
 * @throws BPM が範囲外または整数でないとき
 */
export function findBpmBand(bpm: number): BpmBand {
  assertValidBpm(bpm);
  const range = BPM_BAND_RANGES.find(
    candidate => bpm >= candidate.minBpm && bpm <= candidate.maxBpm,
  );
  if (range === undefined) {
    throw new Error(`BPM ${bpm} が属する BPM 帯がありません`);
  }
  return range.bpmBand;
}

/** BPM 帯の表示。名前と範囲を並べる。例: Moderato（90〜119） */
export function getBpmBandLabel(bpmBand: BpmBand): string {
  const range = BPM_BAND_RANGES.find(
    candidate => candidate.bpmBand === bpmBand,
  );
  if (range === undefined) {
    throw new RangeError(`BPM 帯 ${bpmBand} は定義されていません`);
  }
  return `${range.name}（${range.minBpm}〜${range.maxBpm}）`;
}

/** BPM 帯を選んだときの BPM。その帯の下限 */
export function getBpmBandMinBpm(bpmBand: BpmBand): number {
  const range = BPM_BAND_RANGES.find(
    candidate => candidate.bpmBand === bpmBand,
  );
  if (range === undefined) {
    throw new Error(`BPM 帯 ${bpmBand} はありません`);
  }
  return range.minBpm;
}

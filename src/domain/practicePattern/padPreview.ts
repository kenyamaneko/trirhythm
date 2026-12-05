import { BEATS_PER_BAR, Chart, TICKS_PER_BEAT } from './chart';

/** タップパッドのプレビューの 1 つの丸 */
export type PreviewDot = {
  /** 叩かない位置。休符の位置と、打点のない位置 */
  readonly isRest: boolean;
};

/** タップパッドのプレビュー。縦線で区切る 1 拍ごとの丸。拍の順で、拍の中では時刻の昇順 */
export type PadPreview = readonly (readonly PreviewDot[])[];

function findGreatestCommonDivisor(left: number, right: number): number {
  return right === 0 ? left : findGreatestCommonDivisor(right, left % right);
}

/**
 * 譜面を、タップパッドに表示する 1 拍ごとの丸にする
 * @returns 1 拍を、譜面のノーツの拍内位置がすべて乗る最も大きい等間隔に分けた位置ごとの丸。4分音符は 1 つ、8分音符は 2 つ、1拍3連と 2拍3連は 3 つ。ノーツのある位置は、休符でなければ黒丸、休符なら白抜きの丸。ノーツのない位置は白抜きの丸
 */
export function createPadPreview(chart: Chart): PadPreview {
  const positionTicks = chart.notes.reduce(
    (divisor, note) => findGreatestCommonDivisor(divisor, note.tickInBeat),
    TICKS_PER_BEAT,
  );
  return Array.from({ length: BEATS_PER_BAR }, (_, beat) =>
    Array.from({ length: TICKS_PER_BEAT / positionTicks }, (__, position) => {
      const note = chart.notes.find(
        candidate =>
          candidate.beat === beat &&
          candidate.tickInBeat === position * positionTicks,
      );
      return { isRest: note === undefined || note.isRest };
    }),
  );
}

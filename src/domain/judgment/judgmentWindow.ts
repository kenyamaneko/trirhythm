import { Grids } from '../practicePattern/grid';
import { MAX_JUDGMENT_WINDOW_MS } from './judgment';

/**
 * 各グリッドの判定ウィンドウの広さを求める
 * @param grids グリッド。休符の位置も含める
 * @returns `grids` と同じ並びの、ウィンドウの広さ (ms)。グリッドの時刻の前後それぞれに、この広さのウィンドウを持つ。
 * 広さは、`MAX_JUDGMENT_WINDOW_MS` と、同じパートの最も近いグリッドまでの間隔の半分のうち、狭いほう。同じパートに他のグリッドが無いときは `MAX_JUDGMENT_WINDOW_MS`
 */
export function calculateJudgmentWindows(grids: Grids): readonly number[] {
  return grids.map(grid => {
    const partTimes = grids
      .filter(other => other.part === grid.part && other !== grid)
      .map(other => other.timeMs);
    const gaps = partTimes.map(time => Math.abs(time - grid.timeMs));
    return Math.min(MAX_JUDGMENT_WINDOW_MS, ...gaps.map(gap => gap / 2));
  });
}

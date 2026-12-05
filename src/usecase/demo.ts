import { BEATS_PER_BAR } from '../domain/practicePattern/chart';
import { createGrids } from '../domain/practicePattern/grid';
import { PracticePattern } from '../domain/practicePattern/practicePattern';
import { DemoPlayback, DemoPlayer } from '../port/audio';

const MILLISECONDS_PER_MINUTE = 60000;

/** お手本の再生と停止 */
export interface DemoController {
  /** お手本を 1 小節の頭から鳴らし始める。再生中は止めて、鳴らし直す */
  start(pattern: PracticePattern, bpm: number): Promise<void>;
  /** お手本を止める。止まっているときは何もしない */
  stop(): void;
}

export function createDemoController(player: DemoPlayer): DemoController {
  let playback: DemoPlayback | null = null;
  let requestCount = 0;

  function stop(): void {
    requestCount += 1;
    playback?.stop();
    playback = null;
  }

  async function start(pattern: PracticePattern, bpm: number): Promise<void> {
    stop();
    const requestNumber = requestCount;
    const sounds = createGrids(pattern, bpm, 1)
      .filter(grid => !grid.isRest)
      .map(grid => ({ part: grid.part, offsetMs: grid.timeMs }));
    const barLengthMs = (BEATS_PER_BAR * MILLISECONDS_PER_MINUTE) / bpm;
    const started = await player.startDemo(sounds, barLengthMs);
    if (requestNumber !== requestCount) {
      started.stop();
      return;
    }
    playback = started;
  }

  return { start, stop };
}

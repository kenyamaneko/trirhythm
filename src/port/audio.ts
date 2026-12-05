import { Part } from '../domain/practicePattern/chart';

/** 予約したクリック */
export type ScheduledClicks = {
  /** 最初のクリックが鳴る時刻。`Clock` の時刻 (ms) */
  readonly firstClickTimeMs: number;
  /** まだ鳴っていないクリックを止める */
  stop(): void;
};

/** クリックの再生 */
export interface ClickPlayer {
  /**
   * クリックを予約する
   * @param clickOffsetsMs 最初のクリックからの、各クリックの時刻 (ms)
   */
  scheduleClicks(clickOffsetsMs: readonly number[]): Promise<ScheduledClicks>;
}

/** お手本の 1 つの音 */
export type DemoSound = {
  readonly part: Part;
  /** 小節の頭からの時刻 (ms) */
  readonly offsetMs: number;
};

/** 再生中のお手本 */
export type DemoPlayback = {
  /** お手本を止める */
  stop(): void;
};

/** お手本の再生 */
export interface DemoPlayer {
  /**
   * 1 小節のお手本を、止めるまで繰り返して鳴らす。1 小節の頭から鳴らし始める
   * @param sounds 1 小節で鳴らす音。休符は含まない
   * @param barLengthMs 1 小節の長さ (ms)
   */
  startDemo(
    sounds: readonly DemoSound[],
    barLengthMs: number,
  ): Promise<DemoPlayback>;
}

/** アプリ内音量の反映 */
export interface VolumeController {
  /** 音量 (0 以上 100 以下の割合) を、以降に鳴らす音と鳴っている音に反映する */
  setVolume(volumePercent: number): void;
}

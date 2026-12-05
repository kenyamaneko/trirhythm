import { AppLifecycle } from './appLifecycle';
import { ClickPlayer, DemoPlayer, VolumeController } from './audio';
import { BackNavigation } from './backNavigation';
import { Clock } from './clock';
import { LinkOpener } from './linkOpener';
import { Scheduler } from './scheduler';
import { CorrectionOffsetStore, HighScoreStore, VolumeStore } from './storage';

/** アプリが外部とつながるための、すべての port の実装 */
export type Ports = {
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly clickPlayer: ClickPlayer;
  readonly demoPlayer: DemoPlayer;
  readonly volumeController: VolumeController;
  readonly correctionOffsetStore: CorrectionOffsetStore;
  readonly highScoreStore: HighScoreStore;
  readonly volumeStore: VolumeStore;
  readonly appLifecycle: AppLifecycle;
  readonly backNavigation: BackNavigation;
  readonly linkOpener: LinkOpener;
};

import { Ports } from '../port/ports';
import { DemoController, createDemoController } from './demo';
import {
  PlaySession,
  PlaySessionCallbacks,
  PlaySessionParams,
  createPlaySession,
} from './playSession';
import { changeVolume } from './settings';
import { StartupData, loadStartupData } from './startup';
import {
  TimingCorrectionSession,
  createTimingCorrectionSession,
} from './timingCorrectionSession';

/** 画面が使う、アプリの操作 */
export type AppUsecases = {
  /** 保存したデータを読み込む */
  loadStartupData(): Promise<StartupData>;
  createDemoController(): DemoController;
  createPlaySession(
    params: PlaySessionParams,
    callbacks: PlaySessionCallbacks,
  ): PlaySession;
  createTimingCorrectionSession(): TimingCorrectionSession;
  /** アプリ内音量 (0 以上 100 以下の整数の割合) を変えて保存する */
  changeVolume(volumePercent: number): Promise<void>;
  /** 端末でページを開く */
  openLink(url: string): Promise<void>;
};

export function createAppUsecases(ports: Ports): AppUsecases {
  return {
    loadStartupData: () => loadStartupData(ports),
    createDemoController: () => createDemoController(ports.demoPlayer),
    createPlaySession: (params, callbacks) =>
      createPlaySession(ports, params, callbacks),
    createTimingCorrectionSession: () => createTimingCorrectionSession(ports),
    changeVolume: volumePercent => changeVolume(ports, volumePercent),
    openLink: url => ports.linkOpener.openUrl(url),
  };
}

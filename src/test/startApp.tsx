import { DeviceBoundary } from './deviceBoundary';
import { mountApp } from './renderApp';

/** アプリを起動するときの、端末の状態と加工 */
export type StartAppOptions = {
  /** 端末に保存済みの補正値 (ms)。省略で未保存 (初回起動) */
  readonly correctionOffsetMs?: number;
  /** 描画の直前に、端末との境界を加工する (失敗させるなど) */
  readonly beforeStart?: (device: DeviceBoundary) => void;
};

/** 端末との境界をモックにして、アプリを起動する */
export async function startApp(options: StartAppOptions = {}) {
  const device = new DeviceBoundary();
  if (options.correctionOffsetMs !== undefined) {
    await device.ports.correctionOffsetStore.saveCorrectionOffset(
      options.correctionOffsetMs,
    );
  }
  options.beforeStart?.(device);
  const rendered = await mountApp(device.ports);
  return { device, rendered };
}

/** `startApp` が起動したアプリ */
export type StartedApp = Awaited<ReturnType<typeof startApp>>;

/** アプリを終了して、端末の保存内容を保ったまま起動し直す */
export async function reopenApp(app: StartedApp): Promise<StartedApp> {
  await app.rendered.unmount();
  app.device.close();
  return startApp();
}

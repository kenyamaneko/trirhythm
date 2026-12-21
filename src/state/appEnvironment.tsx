import { createContext, useContext } from 'react';
import { AppLifecycle } from '../port/appLifecycle';
import { BackNavigation } from '../port/backNavigation';
import { AppUsecases } from '../usecase/appUsecases';

/** 失敗をユーザーに伝える、アプリの操作 */
export type Operation =
  | 'loadStartupData'
  | 'changeVolume'
  | 'openLink'
  | 'startDemo'
  | 'startPlay'
  | 'finishPlay'
  | 'startMeasurement'
  | 'saveCorrection';

/** 画面が使う、アプリの操作と、端末からの通知の受け取り口 */
export type AppEnvironment = {
  readonly usecases: AppUsecases;
  readonly appLifecycle: AppLifecycle;
  readonly backNavigation: BackNavigation;
  /** 操作の失敗をユーザーに伝える。同じ操作が次に成功するまで、通知を出し続ける */
  reportFailure(operation: Operation, error: unknown): void;
  /** 操作の成功を伝える。同じ操作の失敗の通知を出していれば、消す */
  reportSuccess(operation: Operation): void;
};

const AppEnvironmentContext = createContext<AppEnvironment | null>(null);

export const AppEnvironmentProvider = AppEnvironmentContext.Provider;

export function useAppEnvironment(): AppEnvironment {
  const environment = useContext(AppEnvironmentContext);
  if (environment === null) {
    throw new Error('AppEnvironmentProvider の外では使えません');
  }
  return environment;
}

import { PlayResult, PlaySessionParams } from '../usecase/playSession';

/** 表示している画面 */
export type Screen =
  | {
      readonly name: 'timingCorrection';
      /** 開いた元。初回起動では戻れず、設定から開いたときは設定へ戻る */
      readonly origin: 'firstLaunch' | 'settings';
    }
  | { readonly name: 'menu' }
  | { readonly name: 'settings' }
  | { readonly name: 'play'; readonly params: PlaySessionParams }
  | { readonly name: 'result'; readonly result: PlayResult };

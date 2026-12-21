import { by, device } from 'detox';

type ScreenElements = Readonly<Record<string, Detox.NativeMatcher>>;

function findButton(label: string): Detox.NativeMatcher {
  return by.text(label);
}

/** 設定画面の音量のスライダーを探す条件 */
function findVolumeSlider(): Detox.NativeMatcher {
  // 見出しの文字「音量」も同じラベルを持つため、iOS は調整できる特性で、Android は音量の値を後ろに含むラベルで、スライダーだけに絞る
  return device.getPlatform() === 'ios'
    ? by.label('音量').and(by.traits(['adjustable']))
    : by.label(/^音量.+$/);
}

export const MENU_ELEMENTS: ScreenElements = {
  設定ボタン: by.label('設定'),
  左右を入れ替えボタン: by.label('左右を入れ替え'),
  BPM帯のドロップダウン: by.text('Moderato（90〜119）'),
  BPMを下げるボタン: findButton('−'),
  BPMを上げるボタン: findButton('＋'),
  ハイスコアの記録なし: by.text('記録なし'),
  はじめるボタン: findButton('はじめる'),
};

/** メニュー画面の左手のドロップダウンが、指定した名前の譜面を表示している状態を探す条件 */
export function findLeftHandChart(chartName: string): Detox.NativeMatcher {
  // Android は、ドロップダウンのラベルの後ろに選択中の譜面の名前が付くため、ラベルの先頭が「左手」であることで絞る
  return by.text(chartName).withAncestor(by.label(/^左手.*$/));
}

export const PLAY_ELEMENTS: ScreenElements = {
  戻るボタン: findButton('戻る'),
  お手本を再生ボタン: by.label('お手本を再生'),
  お手本を止めるボタン: by.label('お手本を止める'),
  開始ボタン: findButton('開始'),
  左のタップパッド: by.label('イーブン（左）'),
  右のタップパッド: by.label('3連（右）'),
};

export const RESULT_ELEMENTS: ScreenElements = {
  メニューに戻るボタン: findButton('メニューに戻る'),
  もう一度ボタン: findButton('もう一度'),
};

export const SETTINGS_ELEMENTS: ScreenElements = {
  戻るボタン: findButton('戻る'),
  音量のスライダー: findVolumeSlider(),
};

export const TIMING_CORRECTION_GUIDANCE_ELEMENTS: ScreenElements = {
  測定するボタン: findButton('測定する'),
};

export const TIMING_CORRECTION_MEASURING_ELEMENTS: ScreenElements = {
  タップパッド: by.label('タップパッド'),
};

export const TIMING_CORRECTION_RESULT_BUTTONS: ScreenElements = {
  測り直すボタン: findButton('測り直す'),
  保存ボタン: findButton('保存'),
};

/** タイミング補正画面と設定画面の補正値の表示を探す条件 */
export const CORRECTION_OFFSET = by.text(/^[+-]?\d+ ms$/);

/** 測定が足りなかったときの通知 */
// 通知の文字の後ろに、改行で「もう一度測定してください」の案内が続くため、後ろの文字も許す
export const TIMING_CORRECTION_INSUFFICIENT_TAPS = by.text(
  /^タップが足りませんでした[\s\S]*$/,
);

/** 測定が終わった表示。タップが足りたときと足りなかったときで、表示が違う */
export const TIMING_CORRECTION_FINISHED = by.text(
  /^(測定完了|タップが足りませんでした[\s\S]*)$/,
);

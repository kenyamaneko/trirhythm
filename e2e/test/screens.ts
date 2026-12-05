import { by, device } from 'detox';
import type { ScreenElements } from './layout';

function button(name: string): Detox.NativeMatcher {
  return by.text(name);
}

function dotsInPad(padName: string, dotName: string): Detox.NativeMatcher {
  return by.label(dotName).withAncestor(by.label(padName));
}

/** 見出しの文字「音量」も同じ label を持つため、スライダーだけに絞る。iOS は調整できる特性で、Android は label が音量の値を後ろに含むことで絞る */
function volumeSlider(): Detox.NativeMatcher {
  return device.getPlatform() === 'ios'
    ? by.label('音量').and(by.traits(['adjustable']))
    : by.label(/^音量.+$/);
}

/**
 * 画面全体を覆う要素。画面の大きさと、iOS の安全領域の余白を読むために使う。
 * テキスト・label・role を持たず、見える文字では指せないため、例外として testID で指す。
 * label を足すと、Android で中の要素の読み上げ順が変わる恐れがある
 */
export const MENU_SCREEN = by.id('menu-screen');
export const PLAY_SCREEN = by.id('play-screen');
export const RESULT_SCREEN = by.id('result-screen');
export const SETTINGS_SCREEN = by.id('settings-screen');
export const TIMING_CORRECTION_SCREEN = by.id('timing-correction-screen');

/** 正規表現は、文字列の全体に一致させる (Detox の仕様) */
export const MENU_ELEMENTS: ScreenElements = {
  設定ボタン: by.label('設定'),
  左手の見出し: by.text('左手'),
  左手の部位: by.label(/^左手は.*$/),
  左手のドロップダウン: by.text('4分音符'),
  右手の見出し: by.text('右手'),
  右手の部位: by.label(/^右手は.*$/),
  右手のドロップダウン: by.text('1拍3連'),
  左右を入れ替えボタン: by.label('左右を入れ替え'),
  BPM帯の見出し: by.text('BPM帯'),
  BPM帯のドロップダウン: by.text('Moderato（90〜119）'),
  BPMを下げるボタン: button('−'),
  BPMの値: by.label('BPM 100'),
  BPMを上げるボタン: button('＋'),
  ハイスコアの見出し: by.text('ハイスコア'),
  ハイスコアの値: by.text('記録なし'),
  はじめるボタン: button('はじめる'),
};

export const PLAY_ELEMENTS: ScreenElements = {
  戻るボタン: button('戻る'),
  お手本の見出し: by.text('お手本'),
  お手本を再生ボタン: by.label('お手本を再生'),
  開始ボタン: button('開始'),
  拍のドット1: by.label('1拍目'),
  拍のドット2: by.label('2拍目'),
  拍のドット3: by.label('3拍目'),
  拍のドット4: by.label('4拍目'),
  左のタップパッド: by.label('イーブン（左）'),
  右のタップパッド: by.label('3連（右）'),
};

export const SWAPPED_PLAY_PADS: ScreenElements = {
  左のタップパッド: by.label('3連（左）'),
  右のタップパッド: by.label('イーブン（右）'),
};

export const EVEN_PART_DOTS: ScreenElements = {
  イーブン側の丸: dotsInPad('イーブン（左）', 'タップする位置'),
};
export const TRIPLET_PART_DOTS: ScreenElements = {
  '3連側の打点の丸': dotsInPad('3連（右）', 'タップする位置'),
  '3連側の休符の丸': dotsInPad('3連（右）', '休符の位置'),
};

export const RESULT_ELEMENTS: ScreenElements = {
  総合スコアの見出し: by.text('総合スコア'),
  ハイスコア更新の表示: by.text('ハイスコア更新'),
  イーブン側の名前: by.text('イーブン（左）'),
  '3連側の名前': by.text('3連（右）'),
  スコア: by.text(/^\d+\.\d{2}$/),
  判定数: by.text(/^PERFECT .*$/),
  メニューに戻るボタン: button('メニューに戻る'),
  もう一度ボタン: button('もう一度'),
};

export const SETTINGS_ELEMENTS: ScreenElements = {
  戻るボタン: button('戻る'),
  設定の見出し: by.text('設定'),
  音量の見出し: by.text('音量'),
  音量のスライダー: volumeSlider(),
  音量の値: by.text('100%'),
  タイミング補正の項目: by.text('タイミング補正'),
  補正値: by.text(/^[+-]\d+ ms$/),
  利用規約のリンク: button('利用規約'),
  プライバシーポリシーのリンク: button('プライバシーポリシー'),
  お問い合わせのリンク: button('お問い合わせ'),
  開発者名: by.text('Key and Notes'),
  バージョンの見出し: by.text('バージョン'),
  バージョンの値: by.text(/^v\d+\.\d+\.\d+$/),
};

export const TIMING_CORRECTION_GUIDANCE_ELEMENTS: ScreenElements = {
  案内: by.text('クリックに合わせて、片手でタップしてください'),
  測定するボタン: button('測定する'),
};

export const TIMING_CORRECTION_MEASURING_ELEMENTS: ScreenElements = {
  タップパッド: by.label('タップパッド'),
};

export const TIMING_CORRECTION_RESULT_BUTTONS: ScreenElements = {
  測り直すボタン: button('測り直す'),
  保存ボタン: button('保存'),
};

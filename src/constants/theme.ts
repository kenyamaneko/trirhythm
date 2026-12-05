/** 画面の色の一式 */
export type Colors = {
  readonly background: string;
  /** 枠で囲む項目や、押せるものの背景 */
  readonly surface: string;
  readonly border: string;
  readonly text: string;
  readonly textMuted: string;
  /** ボタンやつまみなど、主な操作の色 */
  readonly accent: string;
  readonly onAccent: string;
  /** リンクの文字の色 */
  readonly link: string;
  readonly disabled: string;
  readonly evenPad: string;
  readonly tripletPad: string;
  readonly beatDotInactive: string;
  readonly beatDotActive: string;
  readonly notice: string;
  readonly overlay: string;
};

/** ライトモードの色。文字と枠線は無彩色の灰色 */
export const LIGHT_COLORS: Colors = {
  background: '#FFFFFF',
  surface: '#F5F5F5',
  border: '#E0E0E0',
  text: '#1A1A1A',
  textMuted: '#666666',
  accent: '#FF8A65',
  onAccent: '#FFFFFF',
  link: '#E0613A',
  disabled: '#B0B0B0',
  evenPad: '#D5F0EA',
  tripletPad: '#FFE6DC',
  beatDotInactive: '#E0E0E0',
  beatDotActive: '#FF8A65',
  notice: '#B3261E',
  overlay: 'rgba(0, 0, 0, 0.4)',
};

/** ダークモードの色 */
export const DARK_COLORS: Colors = {
  background: '#121212',
  surface: '#2C2C2C',
  border: '#3A3A3A',
  text: '#F2F2F2',
  textMuted: '#A0A0A0',
  accent: '#FF8A65',
  onAccent: '#FFFFFF',
  link: '#FF9D7E',
  disabled: '#6A6A6A',
  evenPad: '#1F4A45',
  tripletPad: '#5A2E24',
  beatDotInactive: '#3A3A3A',
  beatDotActive: '#FF8A65',
  notice: '#F2B8B5',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

/** 画面の余白 (dp) */
export const SPACING = {
  small: 6,
  medium: 12,
  large: 20,
} as const;

/** 文字の大きさ (dp)。端末の文字サイズの設定は反映しない */
export const FONT_SIZES = {
  caption: 12,
  body: 14,
  button: 16,
  title: 20,
  score: 40,
} as const;

/** 押せるものの最小の高さ (dp) */
export const MIN_TOUCH_SIZE = 44;

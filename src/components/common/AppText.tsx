import { Text, TextProps } from 'react-native';

/** 端末の文字サイズの設定を反映しない文字 */
export function AppText(props: TextProps) {
  return <Text allowFontScaling={false} {...props} />;
}

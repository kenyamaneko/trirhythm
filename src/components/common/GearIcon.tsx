import { Image, StyleSheet } from 'react-native';
import { Colors } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';

const ICON_SIZE = 24;

/** 設定を表す歯車の絵 (Heroicons、MIT License)。スクリーンリーダーには、これを持つボタンの名前だけを伝える */
export function GearIcon() {
  const styles = useThemedStyles(createStyles);
  return (
    <Image
      source={require('../../assets/images/settings-icon.png')}
      style={styles.icon}
      importantForAccessibility="no-hide-descendants"
    />
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    icon: {
      width: ICON_SIZE,
      height: ICON_SIZE,
      tintColor: colors.text,
    },
  });

import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, SPACING } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';

type ScreenFrameProps = {
  children: ReactNode;
  testID: string;
};

/** ステータスバーや切り欠きなどのシステム領域を避けて、内容を置く */
export function ScreenFrame({ children, testID }: ScreenFrameProps) {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  return (
    <View
      testID={testID}
      style={[
        styles.frame,
        {
          paddingTop: insets.top + SPACING.small,
          paddingBottom: insets.bottom + SPACING.small,
          paddingLeft: insets.left + SPACING.medium,
          paddingRight: insets.right + SPACING.medium,
        },
      ]}
    >
      {children}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    frame: { flex: 1, backgroundColor: colors.background },
  });

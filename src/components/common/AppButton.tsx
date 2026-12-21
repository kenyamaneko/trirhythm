import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import {
  Colors,
  FONT_SIZES,
  MIN_TOUCH_SIZE,
  SPACING,
} from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { AppText } from './AppText';

const DISABLED_BUTTON_TEST_ID = 'disabledButton';

type AppButtonProps = {
  /** 画面に表示する文字。スクリーンリーダーでの名前にもなる */
  label: string;
  onPress: () => void;
  isDisabled?: boolean;
  /** 主な操作のボタンにする */
  isPrimary?: boolean;
  /** ページを開くものは link にする */
  role?: 'button' | 'link';
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  label,
  onPress,
  isDisabled = false,
  isPrimary = false,
  role = 'button',
  style,
}: AppButtonProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
      // Android の Detox は、押せない状態をアクセシビリティの状態から読めないため、押せないボタンにだけ識別子を付ける
      testID={isDisabled ? DISABLED_BUTTON_TEST_ID : undefined}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.button,
        isPrimary ? styles.primary : styles.secondary,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      <AppText
        style={[
          styles.label,
          isPrimary ? styles.primaryLabel : styles.secondaryLabel,
        ]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    button: {
      minHeight: MIN_TOUCH_SIZE,
      paddingHorizontal: SPACING.medium,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primary: { backgroundColor: colors.accent },
    secondary: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    disabled: { opacity: 0.4 },
    label: { fontSize: FONT_SIZES.button },
    primaryLabel: { color: colors.onAccent, fontWeight: 'bold' },
    secondaryLabel: { color: colors.text },
  });

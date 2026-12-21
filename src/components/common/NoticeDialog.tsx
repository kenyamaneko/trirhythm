import { Modal, StyleSheet, View } from 'react-native';
import { Colors, FONT_SIZES, SPACING } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

const PANEL_MAX_WIDTH = 420;

type NoticeDialogProps = {
  isVisible: boolean;
  /** ユーザーに知らせる文 */
  message: string;
  /** 「OK」を押したときと、端末の戻る操作をしたときに呼ぶ */
  onConfirm: () => void;
};

/** ユーザーに知らせることを表示し、「OK」を押すと閉じるダイアログ */
export function NoticeDialog({
  isVisible,
  message,
  onConfirm,
}: NoticeDialogProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Modal
      transparent
      visible={isVisible}
      animationType="none"
      statusBarTranslucent
      supportedOrientations={['landscape']}
      onRequestClose={onConfirm}
    >
      <View style={styles.overlay}>
        <View accessibilityViewIsModal style={styles.panel}>
          <AppText accessibilityRole="alert" style={styles.message}>
            {message}
          </AppText>
          <AppButton label="OK" isPrimary onPress={onConfirm} />
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.overlay,
    },
    panel: {
      maxWidth: PANEL_MAX_WIDTH,
      marginHorizontal: SPACING.large,
      padding: SPACING.large,
      gap: SPACING.large,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    message: { fontSize: FONT_SIZES.body, color: colors.text },
  });

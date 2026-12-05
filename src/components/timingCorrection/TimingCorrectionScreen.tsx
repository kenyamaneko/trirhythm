import { GestureResponderEvent, StyleSheet, View } from 'react-native';
import {
  Colors,
  FONT_SIZES,
  MIN_TOUCH_SIZE,
  SPACING,
} from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { TimingCorrectionState } from '../../usecase/timingCorrectionSession';
import { AppButton } from '../common/AppButton';
import { AppText } from '../common/AppText';
import { BackButton } from '../common/BackButton';
import { ScreenFrame } from '../common/ScreenFrame';
import { formatCorrectionOffset } from '../formatters';

type TimingCorrectionScreenProps = {
  state: TimingCorrectionState;
  /** 戻るボタンを表示するか。初回起動では補正を必ず行うため表示しない */
  canGoBack: boolean;
  onBack: () => void;
  onStartMeasurement: () => void;
  /** @param timestampMs 入力イベントが持つ、タップした時刻 (ms) */
  onTap: (timestampMs: number) => void;
  onDiscardMeasurement: () => void;
  onSave: () => void;
};

export function TimingCorrectionScreen({
  state,
  canGoBack,
  onBack,
  onStartMeasurement,
  onTap,
  onDiscardMeasurement,
  onSave,
}: TimingCorrectionScreenProps) {
  const styles = useThemedStyles(createStyles);
  function handleTouchStart(event: GestureResponderEvent): void {
    for (const touch of event.nativeEvent.changedTouches) {
      onTap(touch.timestamp ?? event.nativeEvent.timestamp);
    }
  }

  return (
    <ScreenFrame testID="timing-correction-screen">
      <View style={styles.header}>
        {canGoBack ? <BackButton onPress={onBack} /> : null}
      </View>
      <View style={styles.content}>
        {state.phase === 'beforeMeasurement' ? (
          <>
            <AppText style={styles.guidance}>
              クリックに合わせて、片手でタップしてください
            </AppText>
            {state.isInsufficientTaps ? (
              <AppText accessibilityRole="alert" style={styles.notice}>
                {'タップが足りませんでした\nもう一度測定してください'}
              </AppText>
            ) : null}
            <AppButton
              label="測定する"
              onPress={onStartMeasurement}
              isPrimary
            />
          </>
        ) : null}
        {state.phase === 'measuring' ? (
          <View
            accessible
            accessibilityRole="button"
            accessibilityLabel="タップパッド"
            style={styles.tapPad}
            onStartShouldSetResponder={() => true}
            onTouchStart={handleTouchStart}
          />
        ) : null}
        {state.phase === 'measured' ? (
          <>
            <AppText style={styles.title}>測定完了</AppText>
            <AppText style={styles.offset}>
              {formatCorrectionOffset(state.correctionOffsetMs)}
            </AppText>
            <View style={styles.buttons}>
              <AppButton label="測り直す" onPress={onDiscardMeasurement} />
              <AppButton label="保存" onPress={onSave} isPrimary />
            </View>
          </>
        ) : null}
      </View>
    </ScreenFrame>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    header: { height: MIN_TOUCH_SIZE, alignItems: 'flex-start' },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.medium,
    },
    guidance: { fontSize: FONT_SIZES.title, color: colors.text },
    notice: { fontSize: FONT_SIZES.button, color: colors.notice },
    title: { fontSize: FONT_SIZES.title, color: colors.text },
    offset: {
      fontSize: FONT_SIZES.score,
      fontWeight: 'bold',
      color: colors.text,
    },
    buttons: { flexDirection: 'row', gap: SPACING.large },
    tapPad: {
      height: '100%',
      aspectRatio: 1,
      borderRadius: 1000,
      backgroundColor: colors.evenPad,
    },
  });

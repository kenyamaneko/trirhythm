import { StyleSheet, View } from 'react-native';
import { Colors } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { BEATS_PER_BAR } from '../../domain/practicePattern/chart';

const DOT_SIZE = 16;

type BeatDotsProps = {
  /** 鳴っているクリックの、小節内の拍の位置 (0 始まり)。鳴っていないとき null */
  currentBeat: number | null;
};

/** 現在の拍を示す、拍の数のドット。位置は図形だけで示すため、スクリーンリーダーの対象にしない */
export function BeatDots({ currentBeat }: BeatDotsProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={styles.row}
    >
      {Array.from({ length: BEATS_PER_BAR }, (_, index) => (
        <View
          key={index}
          accessibilityLabel={`${index + 1}拍目`}
          accessibilityState={{ selected: index === currentBeat }}
          style={[styles.dot, index === currentBeat && styles.activeDot]}
        />
      ))}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: colors.beatDotInactive,
    },
    activeDot: { backgroundColor: colors.beatDotActive },
  });

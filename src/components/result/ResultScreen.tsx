import { StyleSheet, View } from 'react-native';
import { Colors, FONT_SIZES, SPACING } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { PARTS } from '../../domain/practicePattern/chart';
import { PlayResult } from '../../usecase/playSession';
import { AppButton } from '../common/AppButton';
import { AppText } from '../common/AppText';
import { ScreenFrame } from '../common/ScreenFrame';
import {
  formatJudgmentCounts,
  formatPartWithPosition,
  formatScore,
} from '../formatters';

type ResultScreenProps = {
  result: PlayResult;
  onBackToMenu: () => void;
  /** 同じ練習パターンと BPM で、もう一度演奏する */
  onRetry: () => void;
};

export function ResultScreen({
  result,
  onBackToMenu,
  onRetry,
}: ResultScreenProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <ScreenFrame testID="result-screen">
      <View style={styles.total}>
        <AppText style={styles.caption}>総合スコア</AppText>
        <AppText
          accessibilityLabel={`総合スコア ${formatScore(result.totalScore)}`}
          style={styles.totalScore}
        >
          {formatScore(result.totalScore)}
        </AppText>
        {result.isHighScoreUpdated ? (
          <AppText style={styles.highScoreUpdated}>ハイスコア更新</AppText>
        ) : null}
      </View>
      <View style={styles.parts}>
        {PARTS.map(part => (
          <View
            key={part}
            accessible
            accessibilityLabel={`${formatPartWithPosition(
              part,
              result.padAssignment,
            )} ${formatScore(
              result.partResults[part].score,
            )} ${formatJudgmentCounts(
              result.partResults[part].judgmentCounts,
            )}`}
            style={styles.part}
          >
            <AppText style={styles.partName}>
              {formatPartWithPosition(part, result.padAssignment)}
            </AppText>
            <AppText style={styles.partScore}>
              {formatScore(result.partResults[part].score)}
            </AppText>
            <AppText style={styles.judgments}>
              {formatJudgmentCounts(result.partResults[part].judgmentCounts)}
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.buttons}>
        <AppButton label="メニューに戻る" onPress={onBackToMenu} />
        <AppButton label="もう一度" onPress={onRetry} isPrimary />
      </View>
    </ScreenFrame>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    total: { alignItems: 'center', minHeight: 100, justifyContent: 'center' },
    caption: { fontSize: FONT_SIZES.caption, color: colors.textMuted },
    totalScore: {
      fontSize: FONT_SIZES.score,
      fontWeight: 'bold',
      color: colors.text,
    },
    highScoreUpdated: {
      fontSize: FONT_SIZES.button,
      fontWeight: 'bold',
      color: colors.link,
    },
    parts: { flex: 1, flexDirection: 'row', gap: SPACING.large },
    part: {
      flex: 1,
      padding: SPACING.medium,
      borderRadius: 8,
      backgroundColor: colors.surface,
      alignItems: 'center',
    },
    partName: { fontSize: FONT_SIZES.button, color: colors.textMuted },
    partScore: {
      fontSize: FONT_SIZES.title,
      fontWeight: 'bold',
      color: colors.text,
    },
    judgments: {
      fontSize: FONT_SIZES.body,
      color: colors.text,
      textAlign: 'center',
    },
    buttons: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: SPACING.large,
      marginTop: SPACING.medium,
    },
  });

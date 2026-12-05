import { Pressable, StyleSheet, View } from 'react-native';
import {
  BpmBand,
  BPM_BAND_RANGES,
  getBpmBandLabel,
} from '../../domain/bpm/bpm';
import { HighScores } from '../../domain/highScore/highScore';
import { PAD_POSITIONS } from '../../domain/padAssignment/padAssignment';
import { ChartId } from '../../domain/practicePattern/chart';
import {
  Colors,
  FONT_SIZES,
  MIN_TOUCH_SIZE,
  SPACING,
} from '../../constants/theme';
import { useColors } from '../../hooks/useColors';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { MenuState, createMenuView } from '../../usecase/menu';
import { AppButton } from '../common/AppButton';
import { AppText } from '../common/AppText';
import { Dropdown } from '../common/Dropdown';
import { GearIcon } from '../common/GearIcon';
import { ScreenFrame } from '../common/ScreenFrame';
import { formatPartName, formatScore } from '../formatters';
import { getPartColor } from '../partColors';

const HAND_HEADINGS = { left: '左手', right: '右手' } as const;
const START_BUTTON_HEIGHT = 56;

type MenuScreenProps = {
  state: MenuState;
  highScores: HighScores;
  onOpenSettings: () => void;
  onSelectChart: (chartId: ChartId) => void;
  onSelectBpmBand: (bpmBand: BpmBand) => void;
  onIncreaseBpm: () => void;
  onDecreaseBpm: () => void;
  onSwapPadAssignment: () => void;
  onStart: () => void;
};

export function MenuScreen({
  state,
  highScores,
  onOpenSettings,
  onSelectChart,
  onSelectBpmBand,
  onIncreaseBpm,
  onDecreaseBpm,
  onSwapPadAssignment,
  onStart,
}: MenuScreenProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const view = createMenuView(state, highScores);
  const highScoreText =
    view.highScore === null
      ? '記録なし'
      : `${formatScore(view.highScore.totalScore)}点（BPM ${
          view.highScore.bpm
        }）`;
  const [leftPosition, rightPosition] = PAD_POSITIONS;

  function renderHand(position: typeof leftPosition | typeof rightPosition) {
    const hand = view.hands[position];
    return (
      <View style={styles.hand}>
        <Dropdown
          heading={HAND_HEADINGS[position]}
          headingAddon={
            <View
              accessible
              accessibilityLabel={`${HAND_HEADINGS[position]}は${formatPartName(
                hand.part,
              )}側`}
              style={[
                styles.part,
                { backgroundColor: getPartColor(colors, hand.part) },
              ]}
            >
              <AppText style={styles.partLabel}>
                {formatPartName(hand.part)}
              </AppText>
            </View>
          }
          options={hand.charts.map(chart => ({
            value: chart.id,
            label: chart.name,
          }))}
          selectedValue={hand.selectedChart.id}
          onSelect={onSelectChart}
        />
      </View>
    );
  }

  return (
    <ScreenFrame testID="menu-screen">
      <View style={styles.settingsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="設定"
          onPress={onOpenSettings}
          style={styles.gearButton}
        >
          <GearIcon />
        </Pressable>
      </View>
      <View style={styles.columns}>
        <View style={styles.leftColumn}>
          <View style={styles.hands}>
            {renderHand(leftPosition)}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="左右を入れ替え"
              onPress={onSwapPadAssignment}
              style={styles.swapButton}
            >
              <AppText importantForAccessibility="no" style={styles.swapGlyph}>
                ⇄
              </AppText>
            </Pressable>
            {renderHand(rightPosition)}
          </View>
          <Dropdown
            heading="BPM帯"
            options={BPM_BAND_RANGES.map(range => ({
              value: range.bpmBand,
              label: getBpmBandLabel(range.bpmBand),
              isDisabled: !view.selectableBpmBands.includes(range.bpmBand),
            }))}
            selectedValue={view.bpmBand}
            onSelect={onSelectBpmBand}
          />
          <View style={styles.bpmRow}>
            <AppButton label="−" onPress={onDecreaseBpm} />
            <AppText
              accessibilityLabel={`BPM ${state.bpm}`}
              style={styles.bpmNumber}
            >
              {state.bpm}
            </AppText>
            <AppButton label="＋" onPress={onIncreaseBpm} />
          </View>
        </View>
        <View style={styles.rightColumn}>
          <View style={styles.highScore}>
            <AppText style={styles.highScoreCaption}>ハイスコア</AppText>
            <AppText style={styles.highScoreText}>{highScoreText}</AppText>
          </View>
          <AppButton
            label="はじめる"
            onPress={onStart}
            isPrimary
            style={styles.startButton}
          />
        </View>
      </View>
    </ScreenFrame>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    settingsRow: { alignItems: 'flex-end', marginBottom: SPACING.small },
    gearButton: {
      width: MIN_TOUCH_SIZE,
      height: MIN_TOUCH_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      backgroundColor: colors.surface,
    },
    columns: { flex: 1, flexDirection: 'row', gap: SPACING.large },
    leftColumn: { flex: 1, justifyContent: 'space-between' },
    rightColumn: { flex: 1, justifyContent: 'space-between' },
    hands: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.small },
    hand: { flex: 1 },
    part: {
      marginLeft: SPACING.small,
      paddingHorizontal: SPACING.small,
      borderRadius: 10,
    },
    partLabel: { fontSize: 11, color: colors.text },
    swapButton: {
      width: MIN_TOUCH_SIZE,
      height: MIN_TOUCH_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    swapGlyph: { fontSize: FONT_SIZES.title, color: colors.text },
    bpmRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.medium,
    },
    bpmNumber: {
      minWidth: 90,
      textAlign: 'center',
      fontSize: FONT_SIZES.score,
      fontWeight: 'bold',
      color: colors.text,
    },
    highScore: {
      padding: SPACING.medium,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.surface,
    },
    highScoreCaption: {
      fontSize: FONT_SIZES.body,
      fontWeight: '500',
      color: colors.textMuted,
    },
    highScoreText: {
      fontSize: FONT_SIZES.title,
      fontWeight: 'bold',
      color: colors.text,
    },
    startButton: { minHeight: START_BUTTON_HEIGHT },
  });

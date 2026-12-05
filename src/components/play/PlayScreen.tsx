import {
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FONT_SIZES, SPACING } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { useColors } from '../../hooks/useColors';
import {
  PAD_POSITIONS,
  PadAssignment,
  getPartAtPosition,
} from '../../domain/padAssignment/padAssignment';
import { Part } from '../../domain/practicePattern/chart';
import { PadPreview } from '../../domain/practicePattern/padPreview';
import { PadTap, PlaySessionState } from '../../usecase/playSession';
import { AppButton } from '../common/AppButton';
import { AppText } from '../common/AppText';
import { BackButton } from '../common/BackButton';
import { BeatDots } from '../common/BeatDots';
import { ScreenFrame } from '../common/ScreenFrame';
import { formatPartWithPosition } from '../formatters';
import { getPartColor } from '../partColors';

const DOT_SIZE = 12;
const DOT_BORDER = 2;
const DOT_GAP = 3;
const BAR_LINE_WIDTH = 2;
const BAR_LINE_HEIGHT = 56;
const DEMO_TOGGLE_SIZE = 36;
const DEMO_ICON_SIZE = 16;

/** タップパッドの丸の名前。パッドの名前に含まれて読み上げられるため、丸ごとには読み上げられない */
const NOTE_DOT_LABEL = 'タップする位置';
const REST_DOT_LABEL = '休符の位置';

type PlayScreenProps = {
  padAssignment: PadAssignment;
  /** パートごとのタップパッドのプレビュー */
  previews: Readonly<Record<Part, PadPreview>>;
  sessionState: PlaySessionState;
  /** お手本を再生中か */
  isDemoPlaying: boolean;
  onBack: () => void;
  onPlayDemo: () => void;
  onStopDemo: () => void;
  onStart: () => void;
  onTap: (tap: PadTap) => void;
};

export function PlayScreen({
  padAssignment,
  previews,
  sessionState,
  isDemoPlaying,
  onBack,
  onPlayDemo,
  onStopDemo,
  onStart,
  onTap,
}: PlayScreenProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isInProgress = sessionState.phase !== 'ready';
  const currentBeat =
    sessionState.phase === 'inProgress' ? sessionState.currentBeat : null;
  // 左右のタップパッドは、システム領域を除いた画面の幅を等分して置くため、その中央を境に左右を決める
  const boundaryX = insets.left + (width - insets.left - insets.right) / 2;

  // Android の React Native は、2 本目以降の指のタッチも最初の指が触れた View に届けるため、親の View でタッチを受け、タッチごとの座標で左右を決める
  function handleTouchStart(event: GestureResponderEvent): void {
    for (const touch of event.nativeEvent.changedTouches) {
      onTap({
        position: touch.pageX < boundaryX ? 'left' : 'right',
        timestampMs: touch.timestamp ?? event.nativeEvent.timestamp,
      });
    }
  }

  return (
    <ScreenFrame testID="play-screen">
      <View style={styles.topBar}>
        <BackButton onPress={onBack} isDisabled={isInProgress} />
        <View style={styles.demoFrame}>
          <AppText style={styles.demoCaption}>お手本</AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isDemoPlaying ? 'お手本を止める' : 'お手本を再生'
            }
            accessibilityState={{ disabled: isInProgress }}
            disabled={isInProgress}
            onPress={isDemoPlaying ? onStopDemo : onPlayDemo}
            style={[styles.demoToggle, isInProgress && styles.disabled]}
          >
            <View
              importantForAccessibility="no-hide-descendants"
              style={isDemoPlaying ? styles.stopIcon : styles.playIcon}
            />
          </Pressable>
        </View>
        <AppButton
          label="開始"
          onPress={onStart}
          isDisabled={isInProgress}
          isPrimary
        />
      </View>
      <View style={styles.beatDots}>
        <BeatDots currentBeat={currentBeat} />
      </View>
      <View
        style={styles.pads}
        onStartShouldSetResponder={() => true}
        onTouchStart={handleTouchStart}
      >
        {PAD_POSITIONS.map(position => {
          const part = getPartAtPosition(padAssignment, position);
          return (
            <View
              key={position}
              accessible
              accessibilityRole="button"
              accessibilityLabel={formatPartWithPosition(part, padAssignment)}
              style={[
                styles.pad,
                { backgroundColor: getPartColor(colors, part) },
              ]}
            >
              <View style={styles.padContent}>
                {previews[part].map((beatDots, beatIndex) => (
                  <View key={beatIndex} style={styles.beat}>
                    <View style={styles.barLineBefore} />
                    {beatIndex === previews[part].length - 1 ? (
                      <View style={styles.barLineAfter} />
                    ) : null}
                    {beatDots.map((dot, dotIndex) => (
                      <View
                        key={dotIndex}
                        accessibilityLabel={
                          dot.isRest ? REST_DOT_LABEL : NOTE_DOT_LABEL
                        }
                        style={dot.isRest ? styles.restDot : styles.dot}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </View>
    </ScreenFrame>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: SPACING.medium,
    },
    demoFrame: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.medium,
      paddingLeft: SPACING.medium,
      paddingRight: SPACING.small,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.surface,
    },
    demoCaption: {
      fontSize: FONT_SIZES.body,
      fontWeight: '500',
      color: colors.textMuted,
    },
    demoToggle: {
      width: DEMO_TOGGLE_SIZE,
      height: DEMO_TOGGLE_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 6,
      backgroundColor: colors.background,
    },
    disabled: { opacity: 0.4 },
    playIcon: {
      width: 0,
      height: 0,
      marginLeft: 3,
      borderTopWidth: DEMO_ICON_SIZE / 2,
      borderBottomWidth: DEMO_ICON_SIZE / 2,
      borderLeftWidth: DEMO_ICON_SIZE * 0.85,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: colors.text,
    },
    stopIcon: {
      width: DEMO_ICON_SIZE * 0.85,
      height: DEMO_ICON_SIZE * 0.85,
      borderRadius: 2,
      backgroundColor: colors.text,
    },
    beatDots: {
      alignItems: 'center',
      marginVertical: SPACING.medium,
    },
    pads: { flex: 1, flexDirection: 'row', gap: SPACING.medium },
    pad: { flex: 1, borderRadius: 12 },
    padContent: {
      flex: 1,
      flexDirection: 'row',
      marginHorizontal: '20%',
    },
    beat: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: DOT_GAP,
    },
    barLineBefore: {
      position: 'absolute',
      left: 0,
      top: '50%',
      height: BAR_LINE_HEIGHT,
      marginTop: -BAR_LINE_HEIGHT / 2,
      borderLeftWidth: BAR_LINE_WIDTH,
      borderLeftColor: colors.text,
    },
    barLineAfter: {
      position: 'absolute',
      right: 0,
      top: '50%',
      height: BAR_LINE_HEIGHT,
      marginTop: -BAR_LINE_HEIGHT / 2,
      borderRightWidth: BAR_LINE_WIDTH,
      borderRightColor: colors.text,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: colors.text,
    },
    restDot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      borderWidth: DOT_BORDER,
      borderColor: colors.text,
    },
  });

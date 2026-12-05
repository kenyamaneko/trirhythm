import { useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native';
import { Colors, MIN_TOUCH_SIZE } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { MAX_VOLUME_PERCENT, MIN_VOLUME_PERCENT } from '../../usecase/settings';

const THUMB_SIZE = 24;
const TRACK_HEIGHT = 4;

/** スクリーンリーダーの調整操作で増減する量 (割合) */
const ADJUST_STEP_PERCENT = 10;

type VolumeSliderProps = {
  /** スクリーンリーダーでの名前になる、見出しの文字 */
  label: string;
  volumePercent: number;
  onChange: (volumePercent: number) => void;
};

function clampPercent(percent: number): number {
  return Math.min(MAX_VOLUME_PERCENT, Math.max(MIN_VOLUME_PERCENT, percent));
}

/** つまみを動かして音量を選ぶスライダー。つまみの位置のタッチは、このスライダー全体が受ける */
export function VolumeSlider({
  label,
  volumePercent,
  onChange,
}: VolumeSliderProps) {
  const styles = useThemedStyles(createStyles);
  const [width, setWidth] = useState(0);
  const travel = Math.max(0, width - THUMB_SIZE);
  const ratio =
    (volumePercent - MIN_VOLUME_PERCENT) /
    (MAX_VOLUME_PERCENT - MIN_VOLUME_PERCENT);

  function changeByTouch(event: GestureResponderEvent): void {
    if (travel === 0) {
      return;
    }
    const touchRatio = (event.nativeEvent.locationX - THUMB_SIZE / 2) / travel;
    const percent = Math.round(
      MIN_VOLUME_PERCENT +
        Math.min(1, Math.max(0, touchRatio)) *
          (MAX_VOLUME_PERCENT - MIN_VOLUME_PERCENT),
    );
    onChange(percent);
  }

  function handleLayout(event: LayoutChangeEvent): void {
    setWidth(event.nativeEvent.layout.width);
  }

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{
        min: MIN_VOLUME_PERCENT,
        max: MAX_VOLUME_PERCENT,
        now: volumePercent,
        text: `${volumePercent}%`,
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={event => {
        const direction = event.nativeEvent.actionName === 'increment' ? 1 : -1;
        onChange(clampPercent(volumePercent + direction * ADJUST_STEP_PERCENT));
      }}
      onLayout={handleLayout}
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={changeByTouch}
      onResponderMove={changeByTouch}
      style={styles.touchArea}
    >
      <View pointerEvents="none" style={styles.track} />
      <View
        pointerEvents="none"
        style={[styles.filled, { width: THUMB_SIZE / 2 + ratio * travel }]}
      />
      <View
        pointerEvents="none"
        style={[styles.thumb, { left: ratio * travel }]}
      />
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    touchArea: { height: MIN_TOUCH_SIZE, justifyContent: 'center' },
    track: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: colors.border,
    },
    filled: {
      position: 'absolute',
      left: 0,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: colors.accent,
    },
    thumb: {
      position: 'absolute',
      width: THUMB_SIZE,
      height: THUMB_SIZE,
      borderRadius: THUMB_SIZE / 2,
      backgroundColor: colors.accent,
    },
  });

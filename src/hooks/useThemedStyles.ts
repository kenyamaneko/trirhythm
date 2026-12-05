import { useMemo } from 'react';
import { Colors } from '../constants/theme';
import { useColors } from './useColors';

/**
 * システムの外観に合わせた色でスタイルを作る
 * @param createStyles 色から `StyleSheet.create` でスタイルを作る関数。再描画のたびに作り直さないため、モジュールの直下で定義したものを渡す
 */
export function useThemedStyles<T>(createStyles: (colors: Colors) => T): T {
  const colors = useColors();
  return useMemo(() => createStyles(colors), [colors, createStyles]);
}

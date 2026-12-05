import { useColorScheme } from 'react-native';
import { Colors, DARK_COLORS, LIGHT_COLORS } from '../constants/theme';

/** システムの外観 (ライト・ダーク) に合わせた色 */
export function useColors(): Colors {
  return useColorScheme() === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}

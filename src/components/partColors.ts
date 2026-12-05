import { Colors } from '../constants/theme';
import { Part } from '../domain/practicePattern/chart';

/** パートごとの、タップパッドとパートの表示の色 */
export function getPartColor(colors: Colors, part: Part): string {
  return part === 'evenPart' ? colors.evenPad : colors.tripletPad;
}

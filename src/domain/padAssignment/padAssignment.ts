import { Part } from '../practicePattern/chart';

/** タップパッドを置く画面上の位置 */
export const PAD_POSITIONS = ['left', 'right'] as const;

export type PadPosition = (typeof PAD_POSITIONS)[number];

/** 左右の割り当て。イーブン側を置く位置を持ち、3連側は反対の位置に置く */
export type PadAssignment = {
  readonly evenPartPosition: PadPosition;
};

/** 左右の割り当ての初期値 */
export const INITIAL_PAD_ASSIGNMENT: PadAssignment = {
  evenPartPosition: 'left',
};

function getOppositePosition(position: PadPosition): PadPosition {
  return position === 'left' ? 'right' : 'left';
}

/** イーブン側と3連側の置く位置を入れ替える */
export function swapPadAssignment(assignment: PadAssignment): PadAssignment {
  return { evenPartPosition: getOppositePosition(assignment.evenPartPosition) };
}

/** タップパッドを置く位置のパートを求める */
export function getPartAtPosition(
  assignment: PadAssignment,
  position: PadPosition,
): Part {
  return position === assignment.evenPartPosition ? 'evenPart' : 'tripletPart';
}

/** パートを置く位置を求める */
export function getPositionOfPart(
  assignment: PadAssignment,
  part: Part,
): PadPosition {
  return part === 'evenPart'
    ? assignment.evenPartPosition
    : getOppositePosition(assignment.evenPartPosition);
}

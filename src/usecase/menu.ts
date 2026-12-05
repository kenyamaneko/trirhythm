import { BpmBand, findBpmBand } from '../domain/bpm/bpm';
import {
  clampBpmToPattern,
  decreaseBpm,
  increaseBpm,
  listSelectableBpmBands,
  selectBpmBand,
} from '../domain/bpm/bpmSelection';
import {
  HighScoreRecord,
  HighScores,
  findHighScore,
} from '../domain/highScore/highScore';
import {
  INITIAL_PAD_ASSIGNMENT,
  PAD_POSITIONS,
  PadAssignment,
  PadPosition,
  getPartAtPosition,
  swapPadAssignment,
} from '../domain/padAssignment/padAssignment';
import { Chart, ChartId, Part } from '../domain/practicePattern/chart';
import { PracticePattern } from '../domain/practicePattern/practicePattern';
import {
  EVEN_CHARTS,
  TRIPLET_CHARTS,
  findPracticePattern,
  getChart,
} from '../domain/practicePattern/practicePatterns';

/** メニューで選んでいる内容。譜面はパートごとに持つため、左右の割り当てを入れ替えても、選んでいる譜面はパートについて保たれる */
export type MenuState = {
  readonly evenChartId: ChartId;
  readonly tripletChartId: ChartId;
  readonly bpm: number;
  readonly padAssignment: PadAssignment;
};

/** メニューを最初に開いたときの BPM */
export const INITIAL_BPM = 100;

/** メニューを最初に開いたときの状態。譜面は各パートの一覧の先頭、左右の割り当てはイーブン側が左 */
export function createInitialMenuState(): MenuState {
  return {
    evenChartId: EVEN_CHARTS[0].id,
    tripletChartId: TRIPLET_CHARTS[0].id,
    bpm: INITIAL_BPM,
    padAssignment: INITIAL_PAD_ASSIGNMENT,
  };
}

/** メニューで選んでいる練習パターン */
export function getSelectedPracticePattern(state: MenuState): PracticePattern {
  return findPracticePattern(state.evenChartId, state.tripletChartId);
}

/** 譜面を選ぶ。選んだ譜面のパートの譜面が切り替わる。BPM が選んだ練習パターンの上限を超えるときは上限にする */
export function selectChart(state: MenuState, chartId: ChartId): MenuState {
  const chart = getChart(chartId);
  const next: MenuState =
    chart.part === 'evenPart'
      ? { ...state, evenChartId: chartId }
      : { ...state, tripletChartId: chartId };
  return {
    ...next,
    bpm: clampBpmToPattern(getSelectedPracticePattern(next), next.bpm),
  };
}

/** BPM 帯を選ぶ。BPM は、その帯の下限になる */
export function selectMenuBpmBand(
  state: MenuState,
  bpmBand: BpmBand,
): MenuState {
  return {
    ...state,
    bpm: selectBpmBand(getSelectedPracticePattern(state), bpmBand),
  };
}

/** BPM を 1 上げる。選んでいる練習パターンの上限では上げない */
export function increaseMenuBpm(state: MenuState): MenuState {
  return {
    ...state,
    bpm: increaseBpm(getSelectedPracticePattern(state), state.bpm),
  };
}

/** BPM を 1 下げる。下限では下げない */
export function decreaseMenuBpm(state: MenuState): MenuState {
  return { ...state, bpm: decreaseBpm(state.bpm) };
}

/** 左右の割り当てを入れ替える */
export function swapMenuPadAssignment(state: MenuState): MenuState {
  return { ...state, padAssignment: swapPadAssignment(state.padAssignment) };
}

/** メニューに表示する、1 つの手の欄 */
export type HandView = {
  /** その手が担当するパート */
  readonly part: Part;
  /** その手のドロップダウンの選択肢。担当するパートの譜面 */
  readonly charts: readonly Chart[];
  readonly selectedChart: Chart;
};

/** メニューに表示する内容 */
export type MenuView = {
  readonly practicePattern: PracticePattern;
  /** 左手と右手の欄 */
  readonly hands: Readonly<Record<PadPosition, HandView>>;
  /** 現在の BPM が属する BPM 帯 */
  readonly bpmBand: BpmBand;
  /** 選んでいる練習パターンで選べる BPM 帯 */
  readonly selectableBpmBands: readonly BpmBand[];
  /** 選んでいる練習パターンと BPM 帯のハイスコア。記録が無いとき null */
  readonly highScore: HighScoreRecord | null;
};

function createHandView(
  state: MenuState,
  practicePattern: PracticePattern,
  position: PadPosition,
): HandView {
  const part = getPartAtPosition(state.padAssignment, position);
  return part === 'evenPart'
    ? {
        part,
        charts: EVEN_CHARTS,
        selectedChart: practicePattern.evenChart,
      }
    : {
        part,
        charts: TRIPLET_CHARTS,
        selectedChart: practicePattern.tripletChart,
      };
}

/** メニューの状態とハイスコアから、メニューに表示する内容を作る */
export function createMenuView(
  state: MenuState,
  highScores: HighScores,
): MenuView {
  const practicePattern = getSelectedPracticePattern(state);
  const bpmBand = findBpmBand(state.bpm);
  const [leftPosition, rightPosition] = PAD_POSITIONS;
  return {
    practicePattern,
    hands: {
      [leftPosition]: createHandView(state, practicePattern, leftPosition),
      [rightPosition]: createHandView(state, practicePattern, rightPosition),
    },
    bpmBand,
    selectableBpmBands: listSelectableBpmBands(practicePattern),
    highScore: findHighScore(highScores, practicePattern.id, bpmBand),
  };
}

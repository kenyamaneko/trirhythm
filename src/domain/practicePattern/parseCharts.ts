import { MAX_BPM, MIN_BPM } from '../bpm/bpm';
import {
  BEATS_PER_BAR,
  Chart,
  MAX_TRIPLET_ORDER,
  MIN_TRIPLET_ORDER,
  Note,
  PARTS,
  Part,
  TICKS_PER_BEAT,
} from './chart';

function assertRecord(
  value: unknown,
  path: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${path} がオブジェクトではありません`);
  }
}

function readInteger(
  record: Record<string, unknown>,
  key: string,
  min: number,
  max: number,
  path: string,
): number {
  const value = record[key];
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < min ||
    value > max
  ) {
    throw new Error(
      `${path}.${key} が ${min} 以上 ${max} 以下の整数ではありません`,
    );
  }
  return value;
}

function readString(
  record: Record<string, unknown>,
  key: string,
  path: string,
): string {
  const value = record[key];
  if (typeof value !== 'string' || value === '') {
    throw new Error(`${path}.${key} が空でない文字列ではありません`);
  }
  return value;
}

function readPart(record: Record<string, unknown>, path: string): Part {
  const value = record.part;
  const part = PARTS.find(candidate => candidate === value);
  if (part === undefined) {
    throw new Error(`${path}.part が ${PARTS.join('・')} のどれでもありません`);
  }
  return part;
}

function readTripletOrder(
  record: Record<string, unknown>,
  part: Part,
  path: string,
): number | null {
  if (part === 'evenPart') {
    if (record.tripletOrder !== null) {
      throw new Error(
        `${path}.tripletOrder がイーブン側なのに null ではありません`,
      );
    }
    return null;
  }
  return readInteger(
    record,
    'tripletOrder',
    MIN_TRIPLET_ORDER,
    MAX_TRIPLET_ORDER,
    path,
  );
}

function readNote(value: unknown, part: Part, path: string): Note {
  assertRecord(value, path);
  if (typeof value.isRest !== 'boolean') {
    throw new Error(`${path}.isRest が真偽値ではありません`);
  }
  return {
    beat: readInteger(value, 'beat', 0, BEATS_PER_BAR - 1, path),
    tickInBeat: readInteger(value, 'tickInBeat', 0, TICKS_PER_BEAT - 1, path),
    part,
    tripletOrder: readTripletOrder(value, part, path),
    isRest: value.isRest,
  };
}

function readChart(value: unknown, path: string): Chart {
  assertRecord(value, path);
  const notes = value.notes;
  if (!Array.isArray(notes) || notes.length === 0) {
    throw new Error(`${path}.notes が空でない配列ではありません`);
  }
  const part = readPart(value, path);
  return {
    id: readString(value, 'id', path),
    name: readString(value, 'name', path),
    part,
    maxBpm: readInteger(value, 'maxBpm', MIN_BPM, MAX_BPM, path),
    notes: notes.map((note, index) =>
      readNote(note, part, `${path}.notes[${index}]`),
    ),
  };
}

/**
 * 譜面の JSON を、型の付いた譜面の一覧に変換する
 * @param json 譜面の配列を JSON として読み込んだ値
 * @returns 譜面の一覧。JSON の並び順のまま
 * @throws 形式や値が不正なとき、または識別子が重複するとき
 */
export function parseCharts(json: unknown): readonly Chart[] {
  if (!Array.isArray(json) || json.length === 0) {
    throw new Error('譜面が空でない配列ではありません');
  }
  const charts = json.map((value, index) =>
    readChart(value, `charts[${index}]`),
  );
  const ids = new Set(charts.map(chart => chart.id));
  if (ids.size !== charts.length) {
    throw new Error('譜面の識別子が重複しています');
  }
  return charts;
}

import { expect } from '@jest/globals';
import { mkdirSync, writeFileSync } from 'fs';
import path from 'path';
import { CASE_ITEMS_DIRECTORY, composeCaseKey } from '../../jest/caseItems';

/** テストの種別 */
export type CaseKind =
  | '単体テスト'
  | '部品間結合テスト'
  | 'インフラ結合テスト'
  | 'E2Eテスト';

/** ケースが正常系か異常系か */
export type CaseOutcome = '正常系' | '異常系';

/** ケースに付ける観点 */
export type Viewpoint =
  | '境界値'
  | '同値分割'
  | 'エッジケース'
  | '件数・有無'
  | '外部依存の失敗'
  | '回復確認';

/** ケースの 1 ステップ。前提が無いとき、または直前のステップの結果の状態が前提のときは Given を省略する */
export type SpecStep = {
  Given?: string;
  When: readonly [string, ...string[]];
  Then: string;
};

/** ケースの項目。ステップを複数にするのは、シナリオテストと、異常からの回復の確認だけ */
export type SpecFields = {
  種別: CaseKind;
  正常異常: CaseOutcome;
  観点?: readonly Viewpoint[];
  steps: readonly [SpecStep, ...SpecStep[]];
};

const STEP_SEPARATOR = '→';
const CLAUSE_SEPARATOR = '、';
const LAST_OPERATION_SUFFIX = 'と';
const NON_FILE_NAME_CHARACTERS = /[^A-Za-z0-9]+/g;

// 同じテストファイルのケースをまとめて 1 つのファイルに書くため、ファイルの中身はケースが増えるたびに書き直す。
const recordedItems: Record<string, SpecFields> = {};

function composeStepName(step: SpecStep): string {
  const operations = step.When.map((operation, index) =>
    index === step.When.length - 1
      ? `${operation}${LAST_OPERATION_SUFFIX}`
      : operation,
  );
  return [step.Given, ...operations, step.Then]
    .filter(Boolean)
    .join(CLAUSE_SEPARATOR);
}

/**
 * ケースの項目から、テスト名を組み立てる
 * @param fields ケースの項目
 * @returns Given・When・Then を読点でつないだ文。ステップが複数のときは「→」でつなぐ
 */
export function composeCaseName(fields: SpecFields): string {
  return fields.steps.map(composeStepName).join(STEP_SEPARATOR);
}

function recordCaseItems(
  testPath: string,
  caseName: string,
  fields: SpecFields,
): void {
  const key = composeCaseKey(testPath, caseName);
  const recorded = recordedItems[key];
  if (
    recorded !== undefined &&
    JSON.stringify(recorded) !== JSON.stringify(fields)
  ) {
    throw new Error(
      `同じテストファイルに、名前が同じで項目が違うケースがあります。ステップの文を区別できる内容にしてください: ${caseName}`,
    );
  }
  recordedItems[key] = fields;
  mkdirSync(CASE_ITEMS_DIRECTORY, { recursive: true });
  const fileName = `${testPath.replace(NON_FILE_NAME_CHARACTERS, '_')}.json`;
  writeFileSync(
    path.join(CASE_ITEMS_DIRECTORY, fileName),
    JSON.stringify(recordedItems),
  );
}

/**
 * ケースを 1 件登録する。テスト名を項目から組み立て、項目をテスト結果の JUnit に載せる。
 * @param fields 種別・正常異常・ステップ。観点は任意
 * @param body 検証の本体。複数ステップのときは、ステップごとの確認をこの中で順に行う
 */
export function defineCase(
  fields: SpecFields,
  body: () => void | Promise<void>,
): void {
  const caseName = composeCaseName(fields);
  const { testPath } = expect.getState();
  if (testPath === undefined) {
    throw new Error(
      'テストファイルのパスを取得できないため、ケースの項目を記録できない',
    );
  }
  // テストを実行せずにケースを集めるときも項目を結果に載せるため、テストの実行時でなく定義時に記録する
  recordCaseItems(testPath, caseName, fields);
  it(caseName, async () => {
    await body();
  });
}

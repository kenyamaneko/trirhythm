const fs = require('fs');
const path = require('path');

const CASE_ITEMS_DIRECTORY = path.join(process.cwd(), 'test-results', 'case-items');

/**
 * ケースの項目を、テストファイルとテスト名から引くためのキーを組み立てる
 * @param {string} testPath テストファイルの絶対パス
 * @param {string} caseName テストを束ねる名前を含まないテスト名
 * @returns {string} ケースの項目のキー
 */
function composeCaseKey(testPath, caseName) {
  return JSON.stringify([testPath, caseName]);
}

/**
 * defineCase が書き出したケースの項目を、すべてのテストファイル分まとめて読む
 * @returns composeCaseKey が組み立てるキーを持つ、ケースの項目
 */
function readCaseItems() {
  if (!fs.existsSync(CASE_ITEMS_DIRECTORY)) {
    return {};
  }
  return fs
    .readdirSync(CASE_ITEMS_DIRECTORY)
    .map((fileName) => JSON.parse(fs.readFileSync(path.join(CASE_ITEMS_DIRECTORY, fileName), 'utf8')))
    .reduce((merged, items) => ({ ...merged, ...items }), {});
}

module.exports = { CASE_ITEMS_DIRECTORY, composeCaseKey, readCaseItems };

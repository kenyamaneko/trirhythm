const fs = require('fs');
const path = require('path');
const { CASE_ITEMS_DIRECTORY, composeCaseKey, readCaseItems } = require('./caseItems');

const OUTPUT_DIRECTORY = path.join(process.cwd(), 'test-results');
const DEFAULT_OUTPUT_NAME = 'junit.xml';
const OUTPUT_NAME_VARIABLE = 'CASE_JUNIT_OUTPUT_NAME';
const NAME_SEPARATOR = ' › ';
const MILLISECONDS_PER_SECOND = 1000;
const XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
// eslint-disable-next-line no-control-regex
const XML_INVALID_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

function escapeXml(value) {
  return String(value)
    .replace(XML_INVALID_CHARACTERS, '')
    .replace(/[&<>"]/g, (character) => XML_ESCAPES[character]);
}

function toProperty(name, value) {
  return `<property name="${escapeXml(name)}" value="${escapeXml(value)}"/>`;
}

function toProperties(items) {
  const steps = items.steps.flatMap((step) => [
    ...(step.Given === undefined ? [] : [toProperty('Given', step.Given)]),
    ...step.When.map((operation) => toProperty('When', operation)),
    toProperty('Then', step.Then),
  ]);
  const viewpoints = (items.観点 ?? []).map((viewpoint) => toProperty('観点', viewpoint));
  return [toProperty('種別', items.種別), toProperty('正常異常', items.正常異常), ...viewpoints, ...steps];
}

function toTestCase(testResult, assertion, items, rootDir) {
  const name = [...assertion.ancestorTitles, assertion.title].join(NAME_SEPARATOR);
  const className = path.relative(rootDir, testResult.testFilePath);
  const time = (assertion.duration ?? 0) / MILLISECONDS_PER_SECOND;
  const properties = items === undefined ? [] : toProperties(items);
  const children = [
    ...(properties.length === 0 ? [] : [`<properties>${properties.join('')}</properties>`]),
    ...(assertion.status === 'failed'
      ? [`<failure>${escapeXml(assertion.failureMessages.join('\n'))}</failure>`]
      : []),
    ...(assertion.status === 'pending' || assertion.status === 'todo' ? ['<skipped/>'] : []),
  ];
  return `<testcase classname="${escapeXml(className)}" name="${escapeXml(name)}" time="${time}">${children.join('')}</testcase>`;
}

/**
 * Jest のテスト結果を、defineCase が書き出したケースの項目つきの JUnit XML にするレポーター。
 * 項目は、同じ名前のプロパティを載せた順に繰り返して出力する。
 */
class CaseJunitReporter {
  constructor(globalConfig) {
    this.rootDir = globalConfig.rootDir;
  }

  onRunStart() {
    fs.rmSync(CASE_ITEMS_DIRECTORY, { recursive: true, force: true });
  }

  onRunComplete(_contexts, results) {
    const caseItems = readCaseItems();
    const testCases = results.testResults.flatMap((testResult) =>
      testResult.testResults.map((assertion) => {
        const items = caseItems[composeCaseKey(testResult.testFilePath, assertion.title)];
        return toTestCase(testResult, assertion, items, this.rootDir);
      })
    );
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<testsuites name="jest tests" tests="${results.numTotalTests}" failures="${results.numFailedTests}">`,
      `<testsuite name="jest tests" tests="${results.numTotalTests}" failures="${results.numFailedTests}">`,
      ...testCases,
      '</testsuite>',
      '</testsuites>',
    ].join('\n');
    fs.mkdirSync(OUTPUT_DIRECTORY, { recursive: true });
    fs.writeFileSync(path.join(OUTPUT_DIRECTORY, process.env[OUTPUT_NAME_VARIABLE] ?? DEFAULT_OUTPUT_NAME), xml);
  }
}

module.exports = CaseJunitReporter;

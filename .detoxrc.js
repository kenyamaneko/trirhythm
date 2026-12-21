// 端末の識別子とセッションのポートは、scripts/withE2eDevice.cjs が実行のたびに用意し、環境変数で渡す。
// ポートは、プロダクトのポート番号の範囲 (12000–12099) の中から選ぶ。

// 端末は、ここに名前を足すと configurations に増える。名前は `detox test -c <名前>` で選ぶ。
const E2E_TESTS = ['e2e/scenario.test.ts', 'e2e/recovery.test.ts'];
const IOS_SIMULATORS = {
  'iphone-17e': { tests: E2E_TESTS },
};
const ANDROID_EMULATORS = {
  'pixel-10a': { tests: E2E_TESTS },
};

function session() {
  const port = process.env.E2E_SESSION_PORT;
  return {
    autoStart: true,
    server: `ws://localhost:${port}`,
    sessionId: `trirhythm-${port}`,
  };
}

const iosConfigurations = Object.fromEntries(
  Object.entries(IOS_SIMULATORS).map(([name, { tests }]) => [
    `ios.${name}`,
    {
      device: `simulator.${name}`,
      app: 'ios.release',
      session: session(),
      testRunner: { args: { _: tests } },
    },
  ]),
);

const androidConfigurations = Object.fromEntries(
  Object.entries(ANDROID_EMULATORS).map(([name, { tests }]) => [
    `android.${name}`,
    {
      device: `emulator.${name}`,
      app: 'android.e2e',
      session: session(),
      testRunner: { args: { _: tests } },
    },
  ]),
);

const iosDevices = Object.fromEntries(
  Object.keys(IOS_SIMULATORS).map(name => [
    `simulator.${name}`,
    { type: 'ios.simulator', device: { id: process.env.E2E_IOS_UDID } },
  ]),
);

const androidDevices = Object.fromEntries(
  Object.keys(ANDROID_EMULATORS).map(name => [
    `emulator.${name}`,
    {
      type: 'android.attached',
      device: { adbName: process.env.E2E_ANDROID_ADB_NAME },
    },
  ]),
);

/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: {
    args: {
      $0: 'jest',
      config: 'e2e/jest.config.js',
    },
    jest: {
      setupTimeout: 180000,
    },
  },
  apps: {
    'ios.release': {
      type: 'ios.app',
      binaryPath:
        'ios/build/Build/Products/Release-iphonesimulator/Trirhythm.app',
      build:
        'xcodebuild -workspace ios/Trirhythm.xcworkspace -scheme Trirhythm -configuration Release -sdk iphonesimulator -destination "generic/platform=iOS Simulator" -derivedDataPath ios/build',
    },
    'android.e2e': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/e2e/app-e2e.apk',
      testBinaryPath:
        'android/app/build/outputs/apk/androidTest/e2e/app-e2e-androidTest.apk',
      build:
        'cd android && ./gradlew assembleE2e assembleE2eAndroidTest -DtestBuildType=e2e',
    },
  },
  devices: { ...iosDevices, ...androidDevices },
  configurations: { ...iosConfigurations, ...androidConfigurations },
};

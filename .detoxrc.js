// ポート番号は、プロダクトのポート番号の範囲 (12000–12099) の中から選ぶ。Metro (既定 12000) とは別の番号にする。
const IOS_SESSION_PORT = 12010;
const ANDROID_SESSION_PORT = 12020;

// 端末は、ここに名前を足すと configurations に増える。名前は `detox test -c <名前>` で選ぶ。
// tests は、その端末で動かすテストのファイル。画面の大きさごとのケースは、Given の機種でだけ動かす。
const FUNCTIONAL_TESTS = [
  'e2e/highScore.test.ts',
  'e2e/timingCorrection.test.ts',
];
const IOS_SIMULATORS = {
  'iphone-17e': {
    type: 'iPhone 17e',
    tests: [...FUNCTIONAL_TESTS, 'e2e/screenLayout/iosIphone17e.test.ts'],
  },
  'iphone-se-3rd': {
    type: 'iPhone SE (3rd generation)',
    tests: ['e2e/screenLayout/iosIphoneSe3rd.test.ts'],
  },
  'iphone-17-pro-max': {
    type: 'iPhone 17 Pro Max',
    tests: ['e2e/screenLayout/iosIphone17ProMax.test.ts'],
  },
};
const ANDROID_EMULATORS = {
  'pixel-10a': {
    avdName: 'Urahack_Pixel10a_API_36',
    tests: [...FUNCTIONAL_TESTS, 'e2e/screenLayout/androidPixel10a.test.ts'],
  },
  'pixel-2': {
    avdName: 'Urahack_Pixel2_API_36',
    tests: ['e2e/screenLayout/androidPixel2.test.ts'],
  },
  'pixel-10-pro-xl': {
    avdName: 'Urahack_Pixel10ProXL_API_36',
    tests: ['e2e/screenLayout/androidPixel10ProXl.test.ts'],
  },
};

function session(port) {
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
      session: session(IOS_SESSION_PORT),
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
      session: session(ANDROID_SESSION_PORT),
      testRunner: { args: { _: tests } },
    },
  ]),
);

const iosDevices = Object.fromEntries(
  Object.entries(IOS_SIMULATORS).map(([name, { type }]) => [
    `simulator.${name}`,
    { type: 'ios.simulator', device: { type } },
  ]),
);

const androidDevices = Object.fromEntries(
  Object.entries(ANDROID_EMULATORS).map(([name, { avdName }]) => [
    `emulator.${name}`,
    { type: 'android.emulator', device: { avdName } },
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

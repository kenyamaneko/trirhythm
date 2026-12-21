// Detox のテストが使うシミュレーター・エミュレーターを、実行ごとに用意し、コマンドを実行して、自分が用意したものだけを後片付けする。
// 使い方: node scripts/withE2eDevice.cjs ios <共有のシミュレーターの名前> -- <コマンド>
//         node scripts/withE2eDevice.cjs android <仮想デバイスの名前> -- <コマンド>
// コマンドには、環境変数 E2E_IOS_UDID または E2E_ANDROID_ADB_NAME と、Detox のセッションのポート E2E_SESSION_PORT を渡す。
const { spawn, spawnSync } = require('node:child_process');
const { createServer } = require('node:net');

// iOS と Android を並列に実行しても、同じポートを選ばないよう、プロダクトのポート番号の範囲 (12000-12099) を分ける。
const SESSION_PORT_RANGES = { ios: [12010, 12049], android: [12050, 12089] };
const LOCAL_HOSTS = ['127.0.0.1', '::1', '0.0.0.0', '::'];
const FIRST_EMULATOR_CONSOLE_PORT = 5554;
const LAST_EMULATOR_CONSOLE_PORT = 5584;
const EMULATOR_LISTEN_TIMEOUT_MS = 60000;
const BOOT_TIMEOUT_MS = 300000;
const POLL_INTERVAL_MS = 1000;

// 用意の途中で中断されても、用意した分を後片付けできるよう、用意した端末の後片付けを控えておく。
const pendingCleanups = [];
let runningChild = null;

function deferCleanup(cleanup) {
  let isDone = false;
  const cleanupOnce = () => {
    if (isDone) return;
    isDone = true;
    cleanup();
  };
  pendingCleanups.push(cleanupOnce);
  return cleanupOnce;
}

function stop() {
  runningChild?.kill('SIGTERM');
  pendingCleanups.forEach(cleanup => cleanup());
  process.exit(1);
}

function sleep(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}

function runOrFail(command, args) {
  const result = run(command, args);
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(' ')} が失敗した: ${result.stderr.trim()}`,
    );
  }
  return result.stdout.trim();
}

function isFreeOnHost(port, host) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', error =>
      error.code === 'EADDRINUSE' ? resolve(false) : reject(error),
    );
    server.listen({ port, host, exclusive: true }, () =>
      server.close(() => resolve(true)),
    );
  });
}

async function isFree(port) {
  for (const host of LOCAL_HOSTS) {
    if (!(await isFreeOnHost(port, host))) return false;
  }
  return true;
}

async function selectSessionPort(platform) {
  const [first, last] = SESSION_PORT_RANGES[platform];
  for (let port = first; port <= last; port += 1) {
    if (await isFree(port)) return port;
  }
  throw new Error(
    'Detox のセッションに使える、空いているポートが無い。使っていないテストを止めてから、もう一度実行する',
  );
}

function prepareIosSimulator(baseName) {
  const cloneName = `trirhythm-e2e-${process.pid}`;
  const udid = runOrFail('xcrun', ['simctl', 'clone', baseName, cloneName]);
  const cleanup = deferCleanup(() => {
    run('xcrun', ['simctl', 'shutdown', udid]);
    run('xcrun', ['simctl', 'delete', udid]);
  });
  try {
    runOrFail('xcrun', ['simctl', 'boot', udid]);
    runOrFail('xcrun', ['simctl', 'bootstatus', udid]);
  } catch (error) {
    cleanup();
    throw error;
  }
  return { env: { E2E_IOS_UDID: udid }, cleanup };
}

function isListening(port) {
  // コンソールのポートと次の番号 (adb 用) の、どちらかを待ち受けているプロセスがあれば、使われているとみなす。
  const result = run('lsof', [
    '-nP',
    `-iTCP:${port}`,
    `-iTCP:${port + 1}`,
    '-sTCP:LISTEN',
  ]);
  return result.stdout.trim() !== '';
}

function selectEmulatorConsolePort() {
  for (
    let port = FIRST_EMULATOR_CONSOLE_PORT;
    port <= LAST_EMULATOR_CONSOLE_PORT;
    port += 2
  ) {
    if (!isListening(port)) return port;
  }
  throw new Error(
    'エミュレーターに使える、空いているコンソールのポートが無い。使っていないエミュレーターを止めてから、もう一度実行する',
  );
}

async function waitUntil(description, timeoutMs, predicate) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await predicate()) return;
    await sleep(POLL_INTERVAL_MS);
  }
  throw new Error(
    `${description}が、${timeoutMs / 1000} 秒以内に終わらなかった`,
  );
}

async function prepareAndroidEmulator(avdName) {
  const port = selectEmulatorConsolePort();
  const adbName = `emulator-${port}`;
  // 同じ仮想デバイスを複数の作業が同時に起動できるよう、-read-only を付ける。
  const emulator = spawn(
    'emulator',
    [
      '-avd',
      avdName,
      '-port',
      String(port),
      '-read-only',
      '-no-snapshot-save',
      '-no-audio',
      '-no-boot-anim',
    ],
    { stdio: 'ignore' },
  );
  let exited = false;
  emulator.once('exit', () => {
    exited = true;
  });
  const cleanup = deferCleanup(() => {
    if (!exited) emulator.kill('SIGTERM');
  });
  try {
    // 起動した emulator が終了しておらず、コンソールのポートを待ち受けているのがそのプロセスであることを確かめる。
    await waitUntil('エミュレーターの起動', EMULATOR_LISTEN_TIMEOUT_MS, () => {
      if (exited)
        throw new Error('起動した emulator のプロセスが、接続の前に終了した');
      return (
        run('lsof', [
          '-nP',
          '-t',
          `-iTCP:${port}`,
          '-sTCP:LISTEN',
        ]).stdout.trim() === String(emulator.pid)
      );
    });
    runOrFail('adb', ['-s', adbName, 'wait-for-device']);
    await waitUntil('エミュレーターの OS の起動', BOOT_TIMEOUT_MS, () => {
      if (exited)
        throw new Error(
          '起動した emulator のプロセスが、OS の起動の途中で終了した',
        );
      return (
        run('adb', [
          '-s',
          adbName,
          'shell',
          'getprop',
          'sys.boot_completed',
        ]).stdout.trim() === '1'
      );
    });
  } catch (error) {
    cleanup();
    throw error;
  }
  return { env: { E2E_ANDROID_ADB_NAME: adbName }, cleanup };
}

function runCommand(command, env) {
  return new Promise(resolve => {
    const child = spawn(command[0], command.slice(1), {
      stdio: 'inherit',
      env: { ...process.env, ...env },
    });
    runningChild = child;
    child.once('exit', (code, signal) => resolve(code ?? (signal ? 1 : 0)));
    child.once('error', error => {
      console.error(error.message);
      resolve(1);
    });
  });
}

async function main() {
  const [platform, deviceName, separator, ...command] = process.argv.slice(2);
  if (
    !(platform in SESSION_PORT_RANGES) ||
    !deviceName ||
    separator !== '--' ||
    command.length === 0
  ) {
    throw new Error(
      '使い方: node scripts/withE2eDevice.cjs <ios|android> <端末の名前> -- <コマンド>',
    );
  }
  // 中断されても、自分が用意したものだけを後片付けする。
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  const sessionPort = await selectSessionPort(platform);
  const device =
    platform === 'ios'
      ? prepareIosSimulator(deviceName)
      : await prepareAndroidEmulator(deviceName);
  try {
    process.exitCode = await runCommand(command, {
      ...device.env,
      E2E_SESSION_PORT: String(sessionPort),
    });
  } finally {
    device.cleanup();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

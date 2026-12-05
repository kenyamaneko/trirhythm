const { writeFileSync } = require("node:fs");
const { createServer } = require("node:net");

const FIRST_METRO_PORT = 12000;
const METRO_PORT_COUNT = 100;
const LOCAL_HOSTS = ["127.0.0.1", "::1", "0.0.0.0", "::"];

function isFreeOnHost(port, host) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", (error) => (error.code === "EADDRINUSE" ? resolve(false) : reject(error)));
    server.listen({ port, host, exclusive: true }, () => server.close(() => resolve(true)));
  });
}

async function isFree(port) {
  for (const host of LOCAL_HOSTS) {
    if (!(await isFreeOnHost(port, host))) return false;
  }
  return true;
}

async function selectMetroPort() {
  for (let index = 0; index < METRO_PORT_COUNT; index += 1) {
    const port = FIRST_METRO_PORT + index;
    if (await isFree(port)) return port;
  }
  throw new Error("空いているポートが無い。使っていない Metro を止めてから、もう一度実行する");
}

async function main() {
  const outputPath = process.argv[2];
  if (!outputPath) throw new Error("選んだポートを書き出すファイルを引数で指定する");
  const line = `METRO_PORT=${await selectMetroPort()}`;
  writeFileSync(outputPath, `${line}\n`);
  console.log(line);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

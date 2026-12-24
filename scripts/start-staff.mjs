import { spawn } from 'node:child_process';
import { request } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.PORT ?? 4200);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}

const url = `http://localhost:${port}/staff/login`;
const angularCli = fileURLToPath(
  new URL('../node_modules/@angular/cli/bin/ng.js', import.meta.url),
);
const server = spawn(
  process.execPath,
  [angularCli, 'serve', '--configuration=staff', '--no-open'],
  { stdio: ['inherit', 'pipe', 'pipe'] },
);

let serverExited = false;
server.stdout.pipe(process.stdout);
server.stderr.pipe(process.stderr);
server.on('error', (error) => {
  console.error(`Unable to start the Angular dev server: ${error.message}`);
  serverExited = true;
  process.exitCode = 1;
});
server.on('exit', (code) => {
  serverExited = true;
  process.exitCode = code ?? 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal));
}

function isStaffLoginAvailable() {
  return new Promise((resolve, reject) => {
    const probe = request(url, (response) => {
      response.resume();
      resolve(response.statusCode === 200);
    });
    probe.on('error', (error) => {
      if (error.code === 'ECONNREFUSED' || error.code === 'ECONNRESET') {
        resolve(false);
      } else {
        reject(error);
      }
    });
    probe.setTimeout(1000, () => probe.destroy());
    probe.end();
  });
}

let browserOpened = false;
await delay(1000);
for (let attempt = 0; attempt < 120; attempt += 1) {
  if (serverExited) {
    throw new Error('The Angular dev server exited before becoming ready.');
  }

  if (await isStaffLoginAvailable()) {
    console.log(`Opening ${url} in your default browser.`);
    const command =
      process.platform === 'win32'
        ? ['cmd.exe', ['/c', 'start', '', url]]
        : process.platform === 'darwin'
          ? ['open', [url]]
          : ['xdg-open', [url]];
    const browser = spawn(command[0], command[1], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    browser.on('error', (error) => {
      console.error(`Open ${url} in a browser: ${error.message}`);
    });
    browser.unref();
    browserOpened = true;
    break;
  }

  await delay(500);
}

if (!browserOpened) {
  server.kill();
  throw new Error(`Timed out waiting for the Staff Login page at ${url}.`);
}

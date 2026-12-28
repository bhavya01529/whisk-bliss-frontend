import { createServer, request } from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const staffPort = 61684;

function getStaffLoginStatus(port) {
  return new Promise((resolve) => {
    const probe = request(`http://127.0.0.1:${port}/staff/login`, (response) => {
      response.resume();
      resolve(response.statusCode ?? 0);
    });
    probe.on('error', () => resolve(null));
    probe.setTimeout(1000, () => {
      probe.destroy();
      resolve(null);
    });
    probe.end();
  });
}

function canBind(port) {
  return new Promise((resolve) => {
    const probeServer = createServer();
    probeServer.once('error', () => resolve(false));
    probeServer.listen(port, '127.0.0.1', () => {
      probeServer.close(() => resolve(true));
    });
  });
}

function openStaffLogin(port) {
  const url = `http://localhost:${port}/staff/login`;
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
}

async function findPort() {
  const status = await getStaffLoginStatus(staffPort);
  if (status === 200) return { port: staffPort, alreadyRunning: true };
  if (status !== null) {
    throw new Error(`Port ${staffPort} is responding, but it is not the Staff Portal. Inspect its PID before stopping anything.`);
  }
  if (await canBind(staffPort)) return { port: staffPort, alreadyRunning: false };
  throw new Error(`Port ${staffPort} is in use by another application. Inspect its PID before stopping anything.`);
}

const { port, alreadyRunning } = await findPort();
if (alreadyRunning) {
  console.log(`Staff Login is already running on port ${port}.`);
  openStaffLogin(port);
} else {
  const angularCli = fileURLToPath(
    new URL('../node_modules/@angular/cli/bin/ng.js', import.meta.url),
  );
  const server = spawn(
    process.execPath,
    [angularCli, 'serve', '--configuration=staff', '--no-open', `--port=${port}`],
    {
      stdio: ['inherit', 'pipe', 'pipe'],
      env: { ...process.env, PORT: String(port) },
    },
  );

  let ready = false;
  let stdoutBuffer = '';
  server.stdout.on('data', (chunk) => {
    process.stdout.write(chunk);
    stdoutBuffer = (stdoutBuffer + chunk.toString()).slice(-4096);
    if (!ready && stdoutBuffer.includes(`http://localhost:${port}/`)) {
      ready = true;
      openStaffLogin(port);
    }
  });
  server.stderr.pipe(process.stderr);
  server.on('error', (error) => {
    console.error(`Unable to start the Angular dev server: ${error.message}`);
    process.exitCode = 1;
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => server.kill(signal));
  }

  await new Promise((resolve, reject) => {
    server.once('exit', (code) => {
      if (!ready) reject(new Error(`The Angular dev server exited before becoming ready on port ${port} (exit code ${code}).`));
    });
    const checkReady = () => {
      if (ready) resolve();
      else setTimeout(checkReady, 100);
    };
    checkReady();
  });
}

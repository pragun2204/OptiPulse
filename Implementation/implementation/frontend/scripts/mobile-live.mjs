import { spawn } from 'node:child_process';
import http from 'node:http';
import process from 'node:process';

const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? 'npm.cmd' : 'npm';
const children = [];

const stopChildren = () => {
  for (const child of children) {
    if (!child.killed) child.kill(isWindows ? undefined : 'SIGTERM');
  }
};

const run = (command, args) => {
  const child = spawn(command, args, {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: isWindows,
  });
  children.push(child);
  return child;
};

const waitForServer = () => new Promise((resolve, reject) => {
  let attempts = 0;
  const timer = setInterval(() => {
    attempts += 1;
    const request = http.get('http://127.0.0.1:3000', (response) => {
      response.resume();
      if (response.statusCode && response.statusCode < 500) {
        clearInterval(timer);
        resolve();
      }
    });

    request.setTimeout(2000, () => request.destroy());
    request.on('error', () => {
      if (attempts >= 30) {
        clearInterval(timer);
        reject(new Error('Vite did not start on http://127.0.0.1:3000'));
      }
    });
  }, 500);
});

let viteStartedByUs = false;

try {
  await new Promise((resolve) => {
    const request = http.get('http://127.0.0.1:3000', (response) => {
      response.resume();
      resolve(response.statusCode && response.statusCode < 500);
    });
    request.setTimeout(1500, () => request.destroy());
    request.on('error', () => resolve(false));
  }).then((serverAvailable) => {
    if (!serverAvailable) {
      console.log('Starting Vite live-reload server...');
      viteStartedByUs = true;
      run(npmCommand, ['run', 'dev']);
    } else {
      console.log('Using the existing Vite server on port 3000.');
    }
  });
  await waitForServer();
  console.log('Vite is ready. Launching the Android app...');

  const extraArguments = process.argv.slice(2);
  const deployment = run(npmCommand, [
    'exec', '--', 'cap', 'run', 'android', '-l',
    '--host', '127.0.0.1', '--port', '3000',
    '--forwardPorts', '3000:3000',
    ...extraArguments,
  ]);

  deployment.on('exit', (code) => {
    stopChildren();
    process.exitCode = code ?? 1;
  });
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  stopChildren();
  process.exitCode = 1;
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    stopChildren();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  });
}

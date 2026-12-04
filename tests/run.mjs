import { spawn } from 'node:child_process';
import { build, preview } from 'vite';

function runSuite(name, url) {
  return new Promise((resolve, reject) => {
    const processName = process.env.PYTHON || 'python3';
    const suite = spawn(processName, [`tests/${name}.py`, '--url', url], { stdio: 'inherit' });
    suite.once('error', reject);
    suite.once('exit', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${name} exited with ${signal ?? code}`));
    });
  });
}

await build({ logLevel: 'warn' });
const server = await preview({
  logLevel: 'warn',
  preview: { host: '127.0.0.1', port: 4327, open: false },
});

try {
  const { port } = server.httpServer.address();
  const url = `http://127.0.0.1:${port}/`;
  await runSuite('submission', url);
  await runSuite('accessibility', url);
} finally {
  await server.close();
}

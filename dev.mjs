import { spawn } from 'node:child_process';

const commands = [
  'npm --prefix SwiftParcel/backend run dev',
  'npm --prefix SwiftParcel/frontend run dev',
];

const children = commands.map((cmd) =>
  spawn(cmd, {
    stdio: 'inherit',
    shell: true,
  })
);

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

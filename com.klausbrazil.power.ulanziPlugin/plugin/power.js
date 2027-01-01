import { spawn } from 'node:child_process';
import path from 'node:path';
import { ROOT, log } from './store.js';

const COMMANDS = {
  sleep: [path.join(ROOT, 'helper', 'SleepNow.exe'), []],
  lock: ['rundll32.exe', ['user32.dll,LockWorkStation']],
  restart: ['shutdown.exe', ['/r', '/t', '0']],
  shutdown: ['shutdown.exe', ['/s', '/t', '0']],
};

export function runPower(name) {
  const [command, args] = COMMANDS[name];
  log('running', name);
  if (process.env.ULANZI_POWER_DRY_RUN) return;
  const child = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true });
  child.on('error', err => log('could not run', name, String(err)));
  child.unref();
}

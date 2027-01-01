import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const name = path.basename(ROOT).replace(/\.ulanziPlugin$/, '');
const base = process.env.APPDATA || ROOT;

export const DATA_DIR = path.join(base, 'klausbrazil-ulanzi', name);

const LOG_FILE = path.join(DATA_DIR, 'plugin.log');
const MAX_LOG_BYTES = 512 * 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });

export function log(...args) {
  const text = args.map(arg => (typeof arg === 'string' ? arg : JSON.stringify(arg))).join(' ');
  try {
    if (fs.existsSync(LOG_FILE) && fs.statSync(LOG_FILE).size > MAX_LOG_BYTES) fs.writeFileSync(LOG_FILE, '');
    fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${text}\n`);
  } catch {}
}

export function readData(file, fallback) {
  try {
    return { ...fallback, ...JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8')) };
  } catch {
    return { ...fallback };
  }
}

export function writeData(file, value) {
  try {
    fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(value, null, 2));
  } catch (err) {
    log('could not save', file, String(err));
  }
}

process.on('unhandledRejection', reason => log('unhandledRejection', String(reason?.stack || reason)));
process.on('uncaughtException', err => log('uncaughtException', String(err?.stack || err)));

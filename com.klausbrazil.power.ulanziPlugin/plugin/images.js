import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './store.js';

const images = new Map();

export function keyImage(name) {
  if (!images.has(name)) {
    const file = path.join(ROOT, 'assets', 'keys', `${name}.png`);
    images.set(name, `data:image/png;base64,${fs.readFileSync(file, 'base64')}`);
  }
  return images.get(name);
}

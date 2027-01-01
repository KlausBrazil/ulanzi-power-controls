import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './store.js';

function load(language) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, `${language}.json`), 'utf8')).Localization;
  } catch {
    return null;
  }
}

const requested = (process.argv[4] || 'en').replace('-', '_');
const fallback = requested.startsWith('pt') ? 'pt_BR' : 'en';
const strings = { ...load('en'), ...(load(requested) || load(fallback)) };

export function t(key, values = {}) {
  return (strings[key] || key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

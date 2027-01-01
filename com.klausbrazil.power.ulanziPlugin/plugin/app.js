import { UlanziDeck } from './deck.js';
import { keyImage } from './images.js';
import { runPower } from './power.js';
import { log, readData, writeData } from './store.js';

const PLUGIN = 'com.klausbrazil.ulanzideck.power';
const ACTIONS = new Set(['sleep', 'lock', 'restart', 'shutdown'].map(name => `${PLUGIN}.${name}`));
const WITH_COUNTDOWN = new Set(['restart', 'shutdown']);
const HOLD_OPTIONS = [500, 1000, 1500, 2000, 3000];
const COUNTDOWN_SECONDS = 5;
const DOUBLE_TAP_MS = 3000;
const HINT_MS = 1200;
const HOLD_STEPS = 8;
const MIN_FRAME_MS = 100;

const config = readData('config.json', { holdMs: 1000 });
if (!HOLD_OPTIONS.includes(config.holdMs)) config.holdMs = 1000;

const deck = new UlanziDeck();
const keys = new Map();

const actionName = uuid => uuid.split('.').pop();

function keyFor(context) {
  if (!keys.has(context)) keys.set(context, { hasKeyEvents: false, lastTap: 0 });
  return keys.get(context);
}

function showIdle(context) {
  clearTimeout(keyFor(context).hintTimer);
  deck.showState(context, 0);
}

function showKey(context, image, duration) {
  const key = keyFor(context);
  clearTimeout(key.hintTimer);
  deck.showImage(context, keyImage(image));
  if (duration) key.hintTimer = setTimeout(() => showIdle(context), duration);
}

function stopHold(key) {
  clearTimeout(key.holdTimer);
  clearInterval(key.holdFrames);
  key.holdTimer = null;
}

function startHold(event) {
  const { context, uuid } = event;
  const key = keyFor(context);
  const name = actionName(uuid);
  const startedAt = Date.now();
  let step = 0;
  stopHold(key);
  showKey(context, `${name}-0`);
  key.holdFrames = setInterval(() => {
    const next = Math.min(HOLD_STEPS - 1, Math.floor(((Date.now() - startedAt) / config.holdMs) * HOLD_STEPS));
    if (next === step) return;
    step = next;
    showKey(context, `${name}-${step}`);
  }, Math.max(MIN_FRAME_MS, config.holdMs / HOLD_STEPS));
  key.holdTimer = setTimeout(() => {
    stopHold(key);
    confirm(event);
  }, config.holdMs);
}

function cancelCountdown(context) {
  const key = keyFor(context);
  if (!key.countdown) return false;
  clearInterval(key.countdown);
  key.countdown = null;
  log('countdown cancelled');
  showKey(context, 'cancelled', HINT_MS);
  return true;
}

function confirm({ context, uuid }) {
  const key = keyFor(context);
  const name = actionName(uuid);
  if (!WITH_COUNTDOWN.has(name)) {
    showKey(context, `${name}-${HOLD_STEPS}`, 4000);
    setTimeout(() => runPower(name), 400);
    return;
  }
  let remaining = COUNTDOWN_SECONDS;
  showKey(context, `${name}-count-${remaining}`);
  key.countdown = setInterval(() => {
    remaining -= 1;
    if (remaining > 0) {
      showKey(context, `${name}-count-${remaining}`);
      return;
    }
    clearInterval(key.countdown);
    key.countdown = null;
    showKey(context, `${name}-${HOLD_STEPS}`, 4000);
    runPower(name);
  }, 1000);
}

deck.on('add', ({ context, uuid }) => {
  if (!ACTIONS.has(uuid)) return;
  keyFor(context);
  deck.showState(context, 0);
  updateInspector(context);
});

deck.on('keydown', event => {
  if (!ACTIONS.has(event.uuid) || actionName(event.uuid) === 'lock') return;
  const key = keyFor(event.context);
  key.hasKeyEvents = true;
  stopHold(key);
  if (!cancelCountdown(event.context)) startHold(event);
});

deck.on('keyup', ({ context, uuid }) => {
  const key = keys.get(context);
  if (!ACTIONS.has(uuid) || !key?.holdTimer) return;
  stopHold(key);
  showKey(context, `${actionName(uuid)}-0`, HINT_MS);
});

deck.on('run', event => {
  if (!ACTIONS.has(event.uuid)) return;
  if (actionName(event.uuid) === 'lock') {
    confirm(event);
    return;
  }
  const key = keyFor(event.context);
  if (key.hasKeyEvents || cancelCountdown(event.context)) return;
  if (Date.now() - key.lastTap <= DOUBLE_TAP_MS) {
    key.lastTap = 0;
    confirm(event);
  } else {
    key.lastTap = Date.now();
    showKey(event.context, `${actionName(event.uuid)}-${HOLD_STEPS / 2}`, DOUBLE_TAP_MS);
  }
});

deck.on('setactive', ({ context, active }) => {
  const key = keys.get(context);
  if (key && active && !key.countdown) deck.showState(context, 0);
});

deck.on('clear', ({ param }) => {
  for (const { context } of param || []) {
    const key = keys.get(context);
    if (!key) continue;
    stopHold(key);
    clearTimeout(key.hintTimer);
    clearInterval(key.countdown);
    keys.delete(context);
  }
});

function updateInspector(context) {
  deck.sendToInspector(context, { type: 'settings', holdMs: config.holdMs });
}

deck.on('paramfromapp', ({ context }) => {
  if (keys.has(context)) updateInspector(context);
});

deck.on('sendToPlugin', ({ context, payload = {} }) => {
  if (payload.action === 'get') updateInspector(context);
  if (payload.action === 'setHold' && HOLD_OPTIONS.includes(Number(payload.value))) {
    config.holdMs = Number(payload.value);
    writeData('config.json', config);
    for (const target of keys.keys()) updateInspector(target);
  }
});

log('starting');
deck.connect(PLUGIN);

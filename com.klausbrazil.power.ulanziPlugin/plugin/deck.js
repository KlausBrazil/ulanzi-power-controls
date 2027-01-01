import { EventEmitter } from 'node:events';
import WebSocket from 'ws';
import { log } from './store.js';

const LONG_PRESS_MS = 600;

export class UlanziDeck extends EventEmitter {
  constructor() {
    super();
    this.presses = new Map();
  }

  connect(uuid) {
    const [address = '127.0.0.1', port = 3906] = process.argv.slice(2);
    this.uuid = uuid;
    this.ws = new WebSocket(`ws://${address}:${port}`);

    this.ws.on('open', () => {
      log('connected to Ulanzi Studio', `${address}:${port}`);
      this.ws.send(JSON.stringify({ code: 0, cmd: 'connected', uuid }));
    });
    this.ws.on('close', () => {
      log('Ulanzi Studio closed the connection');
      process.exit(0);
    });
    this.ws.on('error', err => log('websocket error', String(err)));
    this.ws.on('message', raw => this.receive(raw));
  }

  receive(raw) {
    let data;
    try { data = JSON.parse(raw.toString()); } catch { return; }
    if (!data) return;

    const isKeyEvent = data.cmd === 'keydown' || data.cmd === 'keyup';
    if (!isKeyEvent && typeof data.code !== 'undefined' && data.cmdType !== 'REQUEST') return;

    this.send(data.cmd, { code: 0, ...data });

    if (data.cmd === 'clear') {
      for (const item of data.param || []) {
        item.context = this.encodeContext(item);
        this.releasePress(item.context);
      }
    } else {
      data.context = this.encodeContext(data);
    }
    this.emit(data.cmd, data);
  }

  encodeContext({ uuid, key, actionid }) {
    return `${uuid}___${key}___${actionid}`;
  }

  decodeContext(context) {
    const [uuid, key, actionid] = context.split('___');
    return { uuid, key, actionid };
  }

  position(context) {
    const match = /^(\d+)_(\d+)$/.exec(this.decodeContext(context).key || '');
    return match ? { col: Number(match[1]), row: Number(match[2]) } : { col: null, row: null };
  }

  send(cmd, params) {
    if (this.ws?.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ cmd, uuid: this.uuid, ...params }));
  }

  showState(context, state, text = '') {
    const item = { ...this.decodeContext(context), type: 0, state, textData: text, showtext: !!text };
    this.send('state', { param: { statelist: [item] } });
  }

  showImage(context, data, text = '') {
    const item = { ...this.decodeContext(context), type: 1, data, textData: text, showtext: !!text };
    this.send('state', { param: { statelist: [item] } });
  }

  sendToInspector(context, payload) {
    this.send('sendToPropertyInspector', { ...this.decodeContext(context), payload });
  }

  toast(msg) {
    this.send('toast', { msg });
  }

  releasePress(context) {
    clearTimeout(this.presses.get(context)?.timer);
    this.presses.delete(context);
  }

  onPress({ tap, hold }) {
    this.on('keydown', event => {
      this.releasePress(event.context);
      const press = { held: false };
      press.timer = setTimeout(() => {
        press.held = true;
        hold(event);
      }, LONG_PRESS_MS);
      this.presses.set(event.context, press);
    });
    this.on('keyup', event => clearTimeout(this.presses.get(event.context)?.timer));
    this.on('run', event => {
      const held = this.presses.get(event.context)?.held;
      this.releasePress(event.context);
      if (!held) tap(event);
    });
  }
}

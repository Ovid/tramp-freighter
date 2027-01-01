import '@testing-library/jest-dom/vitest';

import { CATALOG_LOADERS } from '@i18n/catalog-loaders.js';
import { LOCALES, setLocale } from '@i18n/index.js';

import { FakeAudioContext } from './fake-audio-context.js';

// Keeps what it is given, so a test can load what it saved
class LocalStorageMock {
  constructor() {
    this.store = {};
  }

  getItem(key) {
    return this.store[key] || null;
  }

  setItem(key, value) {
    this.store[key] = String(value);
  }

  removeItem(key) {
    delete this.store[key];
  }

  clear() {
    this.store = {};
  }
}

global.localStorage = new LocalStorageMock();

// Loaded here first, because setLocale gives up on a slow load, as a busy
// machine's can be
await Promise.all(Object.values(CATALOG_LOADERS).map((load) => load()));
// All languages load, so a test can switch without waiting
for (const code of Object.keys(LOCALES)) await setLocale(code);
// Tests query English text, but the loop leaves its last language active
setLocale('en');
// Last, because switching writes the stored language
global.localStorage.clear();
beforeEach(() => {
  setLocale('en');
  global.localStorage.clear();
});

// Not restoreAllMocks, which would also undo spies and mock behaviour a file
// sets up once, outside beforeEach
afterEach(() => {
  vi.clearAllMocks();
});

// Unexpected warnings and errors fail the test. A test that expects one mocks
// the console method, which replaces this wrapper; clearAllMocks keeps mock
// implementations, so afterEach puts the wrappers back.
const unexpectedConsole = [];
const wrappers = {};
for (const method of ['warn', 'error']) {
  const original = console[method];
  wrappers[method] = (...args) => {
    unexpectedConsole.push(`console.${method}: ${args.map(String).join(' ')}`);
    original(...args);
  };
  console[method] = wrappers[method];
}
// Output from module load or beforeAll lands before the first test.
const failOnUnexpectedConsole = () => {
  if (unexpectedConsole.length > 0) {
    const lines = unexpectedConsole.splice(0);
    throw new Error(`Unmocked console output:\n${lines.join('\n')}`);
  }
};
beforeEach(failOnUnexpectedConsole);
afterEach(() => {
  Object.assign(console, wrappers);
  failOnUnexpectedConsole();
});
// Vitest 1 runs same-level hooks in parallel, so this catches an afterAll
// inside a describe but not one at the top of a test file.
afterAll(failOnUnexpectedConsole);

// A game saves a moment after it changes. A save still waiting when its file
// ends could run once jsdom has taken localStorage away, and print an error.
const startTimer = globalThis.setTimeout;
const timers = new Set();
globalThis.setTimeout = (...args) => {
  const timer = startTimer(...args);
  timers.add(timer);
  return timer;
};
afterAll(() => timers.forEach((timer) => clearTimeout(timer)));

// jsdom has no matchMedia, which useMobileLayout reads
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
}

// jsdom has no Web Audio, and the game warns when sound fails
if (typeof window !== 'undefined' && !window.AudioContext) {
  window.AudioContext = FakeAudioContext;
}

// jsdom has no canvas context, which texture code draws on
class CanvasRenderingContext2DMock {
  constructor() {
    this.fillStyle = '';
    this.strokeStyle = '';
    this.shadowColor = '';
    this.shadowBlur = 0;
    this.lineWidth = 1;
    this.lineCap = 'butt';
    this.font = '';
    this.textAlign = 'start';
    this.textBaseline = 'alphabetic';
  }

  createRadialGradient() {
    return {
      addColorStop: () => {},
    };
  }

  fillRect() {}
  clearRect() {}
  fillText() {}
  strokeText() {}
  beginPath() {}
  closePath() {}
  moveTo() {}
  lineTo() {}
  arc() {}
  stroke() {}
  fill() {}
  measureText(text) {
    return { width: text.length * 10 };
  }
}

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function (contextType) {
    if (contextType === '2d') {
      return new CanvasRenderingContext2DMock();
    }
    return null;
  };
}

// Test setup file for Vitest
// This file runs before all tests

// Import testing library matchers
import '@testing-library/jest-dom/vitest';

import { LOCALES, setLocale } from '@i18n/index.js';

// Create a proper localStorage mock that actually stores data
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

// Every test starts in English, so existing English text queries hold. The
// switch writes the stored language, so it goes first and the clear removes it.
// The first switch runs before the test file loads: the game's first language
// follows the OS, and a test file can call t() at load time.
// Every language is loaded before that, so a test can switch without waiting.
// One at a time: a switch asked for during another cancels it.
for (const code of Object.keys(LOCALES)) await setLocale(code);
setLocale('en');
global.localStorage.clear();
beforeEach(() => {
  setLocale('en');
  global.localStorage.clear();
});

// Safety net: clear mock call history after each test
// Uses clearAllMocks (not restoreAllMocks) to avoid undoing module-level vi.mock() calls
afterEach(() => {
  vi.clearAllMocks();
});

// Unexpected warnings and errors fail the test, so test output stays clean.
// A test that expects one mocks it (vi.spyOn(console, 'error')
// .mockImplementation(...)), which replaces this wrapper for that test.
// clearAllMocks keeps mock implementations, so afterEach puts the wrappers
// back; otherwise one test's mock would silence every later test in the file.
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

// Mock window.matchMedia for components using useMobileLayout
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
}

// Mock canvas for tests that create textures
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

// Override HTMLCanvasElement.prototype.getContext
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function (contextType) {
    if (contextType === '2d') {
      return new CanvasRenderingContext2DMock();
    }
    return null;
  };
}

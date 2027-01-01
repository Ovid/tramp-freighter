import { describe, it, expect, afterAll } from 'vitest';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let fired = false;

describe('leftover timers in tests/setup.js', () => {
  it('leaves one running when the last test ends', () => {
    setTimeout(() => (fired = true), 50);
    expect(fired).toBe(false);
  });
});

// Outside the describe, or it would run before the setup file's own afterAll
afterAll(async () => {
  await wait(100);
  expect(fired).toBe(false);
});

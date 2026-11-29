import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

const CONFIG = 'tests/fixtures/console-net/vitest.config.js';
const runFixture = (name) =>
  spawnSync('npx', ['vitest', 'run', '-c', CONFIG, name], {
    encoding: 'utf8',
  }).status;

describe('console safety net outside a test', () => {
  it('fails on output from beforeAll', () => {
    expect(runFixture('before-all')).not.toBe(0);
  });
  it('fails on output from afterAll', () => {
    expect(runFixture('after-all')).not.toBe(0);
  });
});

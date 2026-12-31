import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

const CONFIG = 'tests/fixtures/console-net/vitest.config.js';
// It starts a second Vitest, which is slow while the whole suite runs
const TIMEOUT_MS = 60000;

describe('console safety net outside a test', () => {
  it(
    'fails on output from beforeAll and afterAll, and only then',
    () => {
      const { status, stdout, stderr } = spawnSync(
        'npx',
        ['vitest', 'run', '-c', CONFIG],
        { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } }
      );

      expect(status).toBe(1);
      for (const printed of [
        'console.warn: outside any test',
        'console.error: after the last test',
      ]) {
        expect(stderr).toContain(`Unmocked console output:\n${printed}`);
      }
      // The file that prints nothing passes, so the run itself works
      expect(stdout).toMatch(/Test Files\s+2 failed \| 1 passed \(3\)/);
    },
    TIMEOUT_MS
  );
});

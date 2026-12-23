import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Each manager's contract lives in its own file, so changing what one
// manager may do is a one-file change.
// [\s*]* lets a reference wrap across JSDoc lines, whose `*` prefixes it skips.
const CROSS_FILE =
  /import\([\s*]*['"][^'"]+['"][\s*]*\)[\s*]*\.[\s*]*[A-Z]\w*Capabilities\b|@import\s*\{[^}]*\b[A-Z]\w*Capabilities\b/;
const TYPEDEF = /@typedef \{Object\} (\w+Capabilities)\b/g;
const MANAGERS_DIR = join('src', 'game', 'state', 'managers');
const MANAGER_COUNT = 27;

function srcFiles() {
  return readdirSync('src', { recursive: true })
    .map(String)
    .filter((f) => /\.(jsx?|d\.ts)$/.test(f))
    .map((f) => join('src', f));
}

const read = (f) => readFileSync(f, 'utf-8');

describe('capabilities typedefs live with their managers', () => {
  it('no src file names a *Capabilities type from another file', () => {
    const offenders = srcFiles().filter((f) => CROSS_FILE.test(read(f)));
    expect(offenders).toEqual([]);
  });

  it('does not flag a function whose name ends in Capabilities', () => {
    expect(
      CROSS_FILE.test(
        "import('@game/utils/ship-capabilities.js').computeShipCapabilities"
      )
    ).toBe(false);
  });

  it.each([
    ["@import { TimeCapabilities } from '@game/state/managers/time.js'"],
    ["import(\n  '@game/state/managers/time.js'\n).TimeCapabilities"],
  ])('flags %j', (text) => {
    expect(CROSS_FILE.test(text)).toBe(true);
  });

  it('declares each *Capabilities typedef once, in a manager file', () => {
    const found = srcFiles().flatMap((f) =>
      [...read(f).matchAll(TYPEDEF)].map((m) => ({ file: f, name: m[1] }))
    );
    expect(found.filter((d) => !d.file.startsWith(MANAGERS_DIR))).toEqual([]);
    const names = found.map((d) => d.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toHaveLength(MANAGER_COUNT);
  });
});

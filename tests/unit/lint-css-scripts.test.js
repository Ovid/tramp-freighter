import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const tempDirs = [];

function cssDir(css) {
  const dir = mkdtempSync(join(tmpdir(), 'lint-css-'));
  tempDirs.push(dir);
  writeFileSync(join(dir, 'sample.css'), css);
  return dir;
}

function runScript(script, args, cwd = process.cwd()) {
  return spawnSync('bash', [resolve(`scripts/${script}`), ...args], {
    cwd,
    encoding: 'utf-8',
  });
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true });
});

describe('lint-css-z-index.sh', () => {
  it('flags a raw value even when a comment on the line names a variable', () => {
    const dir = cssDir('.a { z-index: 500; /* see var(--z-modal) */ }\n');
    expect(runScript('lint-css-z-index.sh', [dir]).status).toBe(1);
  });

  it.each([
    ['a raw fallback', '.a { z-index: var(--z-modal, 5000); }'],
    ['a second rule on the line', '.a{z-index:var(--z-hud)} .b{z-index:500}'],
    ['an undefined variable', '.a { z-index: var(--z-typo); }'],
    ['a space before the colon', '.a { z-index : 500; }'],
    ['an upper-case property', '.a { Z-INDEX: 500; }'],
  ])('flags %s', (_label, css) => {
    expect(runScript('lint-css-z-index.sh', [cssDir(css)]).status).toBe(1);
  });

  it.each([
    ['a defined variable', '.a { z-index: var(--z-hud); }'],
    ['calc above a variable', '.a { z-index: calc(var(--z-modal) + 1); }'],
    ['auto', '.a { z-index: auto; }'],
    ['-1', '.a { z-index: -1; }'],
    ['1 !important', '.a { z-index: 1 !important; }'],
    ['0 with no semicolon', '.a { z-index: 0 }'],
  ])('allows %s', (_label, css) => {
    expect(runScript('lint-css-z-index.sh', [cssDir(css)]).status).toBe(0);
  });

  it('scans the repo even when run from another directory', () => {
    const dir = cssDir('.a { z-index: 500; }');
    expect(runScript('lint-css-z-index.sh', [], dir).status).toBe(0);
    expect(runScript('lint-css-z-index.sh', ['no-such-dir'], dir).status).toBe(
      2
    );
  });
});

describe('lint-css-font-sizes.sh', () => {
  it('flags a small pixel font-size in the directories it is given', () => {
    const dir = cssDir('.a { font-size: 12px; }\n');
    expect(runScript('lint-css-font-sizes.sh', [dir]).status).toBe(1);
  });

  it('fails instead of passing when a directory is missing', () => {
    const dir = cssDir('');
    expect(
      runScript('lint-css-font-sizes.sh', ['no-such-dir'], dir).status
    ).toBe(2);
  });
});

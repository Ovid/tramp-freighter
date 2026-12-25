import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { codeMap } from '../../scripts/code-map-plugin.js';

let root;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'code-map-plugin-'));
  mkdirSync(join(root, 'src'));
  writeFileSync(
    join(root, 'src/a.js'),
    "export { default } from 'virtual:code-map';"
  );
});

afterEach(() => {
  rmSync(root, { recursive: true });
});

function writeCoverage() {
  mkdirSync(join(root, 'coverage'));
  writeFileSync(
    join(root, 'coverage/coverage-final.json'),
    JSON.stringify({ [join(root, 'src/a.js')]: { s: { 0: 1 } } })
  );
}

/** Builds the small project for real, and reads the map it was given. */
async function builtMap(env) {
  const { output } = await build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [codeMap({ root, env })],
    build: {
      write: false,
      minify: false,
      rollupOptions: {
        input: join(root, 'src/a.js'),
        preserveEntrySignatures: 'strict',
      },
    },
  });
  const url = `data:text/javascript,${encodeURIComponent(output[0].code)}`;
  return (await import(/* @vite-ignore */ url)).default;
}

describe('virtual:code-map', () => {
  it('ignores a coverage report left by an earlier run', async () => {
    writeCoverage();
    const map = await builtMap({});
    expect(map.files[0].path).toBe('src/a.js');
    expect(map.files[0].coverage).toBe(null);
  });

  it('reads the report when the build says it is fresh', async () => {
    writeCoverage();
    const map = await builtMap({ CODE_MAP_COVERAGE: '1' });
    expect(map.files[0].coverage).toBe(100);
  });

  it('fails the build when the report it was promised is missing', async () => {
    await expect(builtMap({ CODE_MAP_COVERAGE: '1' })).rejects.toThrow(
      /coverage-final\.json/
    );
  });

  it('links to main in a folder without git', async () => {
    const map = await builtMap({});
    expect(map.links.built).toContain('/blob/main/');
  });
});

describe('make dev', () => {
  /** What `make dev` would run in the small project */
  const devCommand = () =>
    execFileSync('make', ['-n', '-f', resolve('Makefile'), 'dev'], {
      cwd: root,
      encoding: 'utf8',
    });

  it('shows the figures of a report when there is one', () => {
    writeCoverage();
    expect(devCommand()).toMatch(/^CODE_MAP_COVERAGE=1 npm run dev/m);
  });

  it('still starts without a report', () => {
    expect(devCommand()).toMatch(/^\s*npm run dev/m);
  });
});

import { existsSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { aliases } from '../../shared-config.js';

// ponytail: counts parens without skipping strings; a ( or ) inside a
// string in a scene mock would cut the call short
export function callText(text, index) {
  let depth = 0;
  for (let i = text.indexOf('(', index); i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    if (text[i] === ')') depth -= 1;
    if (depth === 0) return text.slice(index, i + 1);
  }
  return text.slice(index);
}

export const spreadsOriginal = (call) =>
  /^vi\.(?:mock|doMock)\(\s*(['"])[^'"]+\1\s*,\s*async\s*\(\s*(\w+)\s*\)\s*=>[\s\S]*\.\.\.\(\s*await\s+\2\s*\(\s*\)\s*\)/.test(
    call
  );

const EXTENSIONS = ['', '.js', '.jsx'];

// Vite matches a string alias only when the import equals it or continues
// with a slash, so '@' does not swallow '@game/...' or '@testing-library/...'
function basePath(target, fromFile) {
  if (target.startsWith('.') || target.startsWith('/'))
    return resolve(dirname(fromFile), target);
  const alias = aliases.find(
    ({ find }) => target === find || target.startsWith(`${find}/`)
  );
  return alias ? alias.replacement + target.slice(alias.find.length) : null;
}

export function resolveTarget(target, fromFile) {
  const base = basePath(target, fromFile);
  if (base === null) return { kind: 'package' };
  const file = EXTENSIONS.map((ext) => base + ext).find(
    (f) => existsSync(f) && statSync(f).isFile()
  );
  if (!file) return { kind: 'missing' };
  const path = relative(process.cwd(), file);
  return path.startsWith('src/')
    ? { kind: 'internal', path }
    : { kind: 'other' };
}

// ponytail: a // inside a string blanks the rest of its line; fine while no
// mock call shares a line with a URL
const withoutComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, ' '));

/** Every vi.mock / vi.doMock call: `target` is its path, `index` where it starts */
export function mockCalls(text) {
  return [
    ...withoutComments(text).matchAll(
      /\bvi\.(?:mock|doMock)\(\s*(?:(['"])([^'"\n]+)\1)?/g
    ),
  ].map((m) => ({ target: m[2] ?? null, index: m.index }));
}

describe('mockCalls', () => {
  it('returns the path of a vi.mock and a vi.doMock', () => {
    const text = [
      "vi.mock('../../src/a.js', () => ({}));",
      "vi.doMock('@game/b', () => ({}));",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual([
      '../../src/a.js',
      '@game/b',
    ]);
  });

  it('gives null for a path that is not a string literal', () => {
    const text = [
      'vi.mock(path, () => ({}));',
      'vi.mock(`../../src/${name}`);',
      "vi.mock(import('../../src/a.js'), () => ({}));",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual([null, null, null]);
  });

  it('ignores mocks inside comments', () => {
    const text = [
      '// avoids undoing module-level vi.mock() calls',
      '/* vi.mock(x) */',
      "vi.mock('three');",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual(['three']);
  });
});

const FROM = 'tests/unit/x.test.js';

describe('resolveTarget', () => {
  it('resolves a relative path, adding .js', () => {
    expect(resolveTarget('../../src/game/engine/scene', FROM)).toEqual({
      kind: 'internal',
      path: 'src/game/engine/scene.js',
    });
  });

  it('resolves an alias through the Vite alias map, adding .jsx', () => {
    expect(resolveTarget('@features/danger/CombatPanel', FROM)).toEqual({
      kind: 'internal',
      path: 'src/features/danger/CombatPanel.jsx',
    });
  });

  it('resolves the bare @ alias', () => {
    expect(resolveTarget('@/game/constants', FROM)).toEqual({
      kind: 'internal',
      path: 'src/game/constants.js',
    });
  });

  it('skips packages, scoped or not', () => {
    expect(resolveTarget('three', FROM)).toEqual({ kind: 'package' });
    expect(resolveTarget('node:child_process', FROM)).toEqual({
      kind: 'package',
    });
    expect(resolveTarget('@testing-library/react', FROM)).toEqual({
      kind: 'package',
    });
  });

  it('reports a path that resolves to no file', () => {
    expect(resolveTarget('../../src/no-such-module', FROM)).toEqual({
      kind: 'missing',
    });
  });

  it('leaves a file outside src alone', () => {
    expect(resolveTarget('../test-utils', FROM)).toEqual({ kind: 'other' });
  });
});

describe('spreadsOriginal', () => {
  const scene = "'../../src/game/engine/scene'";

  it('accepts a factory that spreads its importOriginal', () => {
    const text = `vi.mock(${scene}, async (importOriginal) => ({
  ...(await importOriginal()),
  initScene: vi.fn(),
}));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(true);
  });

  it('rejects a factory that does not spread the real module', () => {
    const text = `vi.mock(${scene}, () => ({ initScene: vi.fn() }));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(false);
  });

  it('rejects a scene mock with no factory', () => {
    expect(spreadsOriginal(callText(`vi.mock(${scene});`, 0))).toBe(false);
  });

  it('rejects a spread of something other than its own parameter', () => {
    const text = `vi.mock(${scene}, async (orig) => ({
  ...(await importOriginal()),
}));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(false);
  });
});

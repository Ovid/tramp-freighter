import { describe, expect, it } from 'vitest';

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

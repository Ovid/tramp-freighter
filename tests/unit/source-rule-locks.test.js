import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Locks for written rules ESLint can't see: comments, JSDoc types and
 * property-test tags. Each scanner is a pure function of a file's text that
 * returns the 1-based lines that break the rule.
 */

function filesUnder(dirs, exts) {
  return dirs
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f)))
    )
    .filter((f) => exts.some((ext) => f.endsWith(ext)));
}

const lineAt = (text, index) => text.slice(0, index).split('\n').length;

// ponytail: a // or /** inside a string literal counts as a comment; fine
// while no string in the scanned tree holds a rule-breaking phrase. This
// file's own inline cases do, so the repository scans leave it out.
function comments(text) {
  return [...text.matchAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g)].map((m) => ({
    text: m[0],
    line: lineAt(text, m.index),
  }));
}

/** eslint-disable comments that name react-hooks/ or no rule at all */
export function hookSuppressions(text) {
  return comments(text)
    .map((c) => ({
      ...c,
      m: c.text.match(/eslint-disable(?:-next-line|-line)?\b([^]*)/),
    }))
    .filter(({ m }) => m)
    .filter(({ m }) => {
      const rules = m[1]
        .split('--')[0]
        .replace(/\*\/\s*$/, '')
        .trim();
      return rules === '' || rules.includes('react-hooks/');
    })
    .map(({ line }) => line);
}

/** Comments that mention a task number */
export function taskNumbers(text) {
  return comments(text)
    .filter((c) => /\btask\s*#?\d+/i.test(c.text))
    .map((c) => c.line);
}

/** Runs a scanner over files and returns "file:line" for every hit */
function scan(files, scanner) {
  return files.flatMap((f) =>
    scanner(readFileSync(f, 'utf8')).map((line) => `${f}:${line}`)
  );
}

describe('hookSuppressions', () => {
  it('flags a bare disable and a react-hooks disable', () => {
    const text = [
      '// eslint-disable-next-line',
      '// eslint-disable-next-line react-hooks/exhaustive-deps',
      '/* eslint-disable */',
      '// eslint-disable-next-line jsx-a11y/no-autofocus',
      '// eslint-disable-next-line no-magic-numbers -- textbook curve',
    ].join('\n');
    expect(hookSuppressions(text)).toEqual([1, 2, 3]);
  });
});

describe('taskNumbers', () => {
  it('flags "task 3" and "Task #12" in comments only', () => {
    const text = [
      '// see task 3',
      '/**',
      ' * Feature: x, Task #12',
      ' */',
      "const s = 'task 4';",
      '// tasks are fun',
    ].join('\n');
    // A hit is reported at the line its comment starts on
    expect(taskNumbers(text)).toEqual([1, 2]);
  });
});

describe('source rule locks', () => {
  it('no eslint-disable names react-hooks/ or no rule', () => {
    expect(
      scan(filesUnder(['src'], ['.js', '.jsx']), hookSuppressions)
    ).toEqual([]);
  });

  it('no comment mentions a task number', () => {
    // This file's inline cases hold task numbers in strings, which the
    // comment scan can't tell from comments
    const files = filesUnder(
      ['src', 'tests', 'css'],
      ['.js', '.jsx', '.css', '.ts']
    ).filter((f) => !f.endsWith('source-rule-locks.test.js'));
    expect(scan(files, taskNumbers)).toEqual([]);
  });
});

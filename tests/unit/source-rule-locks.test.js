import { existsSync, readdirSync, readFileSync } from 'node:fs';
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
    .filter((c) => /\btasks?\s*[#:-]?\s*\d+/i.test(c.text))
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

  it.each(['// Tasks 3-5', '// tasks 4 and 5', '// see task-3', '// Task: 7'])(
    'flags %s',
    (text) => {
      expect(taskNumbers(text)).toEqual([1]);
    }
  );
});

const JSDOC_TYPE_TAG =
  /@(?:type|param|arg|argument|returns?|typedef|callback|property|prop|satisfies|template|extends|augments|implements|this|enum)\s*\{/g;

/** The text inside each JSDoc tag's {…}, braces balanced, with its line */
function jsdocTypes(text) {
  const found = [];
  for (const c of comments(text).filter((c) => c.text.startsWith('/**'))) {
    for (const m of c.text.matchAll(JSDOC_TYPE_TAG)) {
      let depth = 1;
      let i = m.index + m[0].length;
      const start = i;
      while (i < c.text.length && depth > 0) {
        if (c.text[i] === '{') depth++;
        if (c.text[i] === '}') depth--;
        i++;
      }
      found.push({
        // A type spread over lines carries each line's leading " * "
        type: c.text.slice(start, i - 1).replace(/\n\s*\*/g, '\n'),
        line: c.line + c.text.slice(0, m.index).split('\n').length - 1,
      });
    }
  }
  return found;
}

/** JSDoc types that are or contain any, or the any-like {*} and {?} */
export function jsdocAny(text) {
  return jsdocTypes(text)
    .filter(({ type }) => {
      const bare = type.replace(/'[^']*'|"[^"]*"/g, '');
      return /\bany\b/.test(bare) || bare.includes('*') || bare.trim() === '?';
    })
    .map(({ line }) => line);
}

/** `any` in a .d.ts file, outside comments and string literals */
export function dtsAny(text) {
  const code = text.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'[^'\n]*'|"[^"\n]*"|`[^`]*`/g,
    (c) => c.replace(/[^\n]/g, ' ')
  );
  return code.split('\n').flatMap((l, i) => (/\bany\b/.test(l) ? [i + 1] : []));
}

describe('jsdocAny', () => {
  it('flags any, {*} and {?}, not the string literal', () => {
    const text = [
      '/** @type {any} */',
      "/** @property {'any'|'core'} target */",
      '/** @param {Array<*>} xs */',
      '/** @returns {?} */',
      '/** @param {?string} s */',
      '/**',
      ' * @typedef {{',
      ' *   a: any,',
      ' * }} T',
      ' */',
    ].join('\n');
    expect(jsdocAny(text)).toEqual([1, 3, 4, 7]);
  });

  it.each([
    'extends',
    'augments',
    'implements',
    'this',
    'enum',
    'arg',
    'argument',
    'callback',
  ])('reads @%s as a type tag', (tag) => {
    expect(jsdocAny(`/** @${tag} {Foo<any>} */`)).toEqual([1]);
  });
});

describe('dtsAny', () => {
  it('flags : any and any[] outside comments', () => {
    const text = [
      'type A = (...args: any[]) => any;',
      '/**',
      ' * Save data as read from storage: any field may be missing',
      ' */',
      'type B = unknown;',
    ].join('\n');
    expect(dtsAny(text)).toEqual([1]);
  });

  it.each([
    'type R = Record<string, any>;',
    'type F = () => any;',
    'type U = string | any;',
    'type X = any;',
    'type T = [any, number];',
  ])('flags %s', (line) => {
    expect(dtsAny(line)).toEqual([1]);
  });

  it("ignores 'any' in a string literal type", () => {
    expect(dtsAny("type Target = 'any' | \"any\" | 'core';")).toEqual([]);
  });
});

/** GitHub's heading anchor: lowercased, punctuation dropped, spaces to hyphens */
export function slugify(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** A markdown file's lines with those inside ``` or ~~~ fences blanked */
function proseLines(markdown) {
  let inFence = false;
  return markdown.split('\n').map((l) => {
    if (/^\s*(?:```|~~~)/.test(l)) {
      inFence = !inFence;
      return '';
    }
    return inFence ? '' : l;
  });
}

const readOrNull = (path) =>
  existsSync(path) ? readFileSync(path, 'utf8') : null;

/** Acceptance criteria under "### Requirement <n>" in a requirements.md */
function criteriaCount(requirements, n) {
  const section = proseLines(requirements)
    .join('\n')
    .split(/^### /m)
    .find((s) => new RegExp(`^Requirement ${n}\\b`).test(s));
  return section ? (section.match(/^\d+\. /gm) ?? []).length : 0;
}

/** "4.1-4.3, 5.2" as ["4.1", "4.2", "4.3", "5.2"] */
function requirementIds(list) {
  return list.split(/,\s*/).flatMap((id) => {
    const r = id.match(/^(\d+)\.(\d+)-\1\.(\d+)$/);
    if (!r) return [id];
    const ids = [];
    for (let y = Number(r[2]); y <= Number(r[3]); y++) ids.push(`${r[1]}.${y}`);
    return ids;
  });
}

const sameSet = (a, b) =>
  new Set(a).size === new Set(b).size && a.every((x) => b.includes(x));

/**
 * How design.md defines Property <n>: each definition's title, and the
 * requirements on the first Validates line below it (null when there is
 * none before the next property). Its # heading is the definition when it
 * has one; summaries and Testing Strategy bullets repeat the title in looser
 * wording, so they count only for a spec with no heading, such as
 * react-migration's bare "Property N: Title" lines.
 */
function propertyDefs(design, n) {
  const headings = [];
  const others = [];
  let current = null;
  for (const raw of proseLines(design)) {
    const isHeading = /^#{1,6} /.test(raw);
    const line = raw.replace(/^(?:#{1,6}|-|\d+\.)\s+/, '');
    const def =
      line.match(/^\*\*Property (\d+): (.+?)\*\*/) ??
      line.match(/^Property (\d+): (.+)$/);
    if (def) {
      current = null;
      if (def[1] !== String(n)) continue;
      current = { title: def[2].trim(), validates: null };
      (isHeading ? headings : others).push(current);
      continue;
    }
    const v = line
      .replace(/\*\*/g, '')
      .match(/^Validates: Requirements? (.+)$/);
    if (v && current && !current.validates) {
      current.validates = requirementIds(v[1].trim());
    }
  }
  return headings.length > 0 ? headings : others;
}

/**
 * Checks a property-test file's tags. Returns the problems, each a line
 * number and message; a file with no resolving tag gets a problem at line 0.
 *
 * @param {string} text
 * @param {(path: string) => string|null} read
 */
export function tagProblems(text, read = readOrNull) {
  const problems = [];
  let folder = null;
  // What the Feature lines since the last Validates line list; null when one
  // of them has no list to compare against
  let listed = [];
  let resolved = 0;
  text.split('\n').forEach((raw, i) => {
    const line = raw
      .replace(/\*\*/g, '')
      .replace(/^\s*(?:\/\/|\*)?\s*/, '')
      .trim();
    const n = i + 1;

    if (/^Feature:/.test(line)) {
      const m = line.match(
        /^Feature:\s*([a-z0-9-]+),\s*Property (\d+):\s*(.+)$/
      );
      if (!m)
        return problems.push({
          line: n,
          message: 'Feature tag not in spec form',
        });
      const design = read(`docs/specs/${m[1]}/design.md`);
      if (design === null)
        return problems.push({ line: n, message: `no docs/specs/${m[1]}` });
      const def = propertyDefs(design, m[2]).find((d) => d.title === m[3]);
      if (!def) {
        return problems.push({
          line: n,
          message: `design.md has no "Property ${m[2]}: ${m[3]}"`,
        });
      }
      if (folder !== m[1]) listed = [];
      listed = listed && def.validates ? [...listed, ...def.validates] : null;
      folder = m[1];
      return;
    }

    const v = line.match(/^Validates:\s*(.+)$/);
    if (!v) return;
    const req = v[1].match(/^Requirements ((?:\d+\.\d+)(?:,\s*\d+\.\d+)*)$/);
    if (req) {
      if (!folder)
        return problems.push({
          line: n,
          message: 'Requirements with no Feature line above',
        });
      const requirements = read(`docs/specs/${folder}/requirements.md`) ?? '';
      for (const id of req[1].split(/,\s*/)) {
        const [x, y] = id.split('.').map(Number);
        if (criteriaCount(requirements, x) < y) {
          problems.push({
            line: n,
            message: `no requirement ${id} in ${folder}`,
          });
        }
      }
      if (listed && !sameSet(req[1].split(/,\s*/), listed)) {
        problems.push({
          line: n,
          message: `design.md lists Requirements ${[...new Set(listed)].join(', ')}`,
        });
      }
      listed = [];
      resolved += 1;
      return;
    }
    const plan = v[1].match(
      /^(docs\/(?:plans|superpowers\/specs)\/[^#\s]+\.md)#([\w-]+)$/
    );
    if (!plan)
      return problems.push({
        line: n,
        message: 'Validates tag in neither form',
      });
    const doc = read(plan[1]);
    const slugs = proseLines(doc ?? '')
      .filter((l) => /^#{1,6} /.test(l))
      .map((l) => slugify(l.replace(/^#+ /, '')));
    if (!slugs.includes(plan[2]))
      return problems.push({
        line: n,
        message: `no heading #${plan[2]} in ${plan[1]}`,
      });
    resolved += 1;
  });
  if (resolved === 0) problems.push({ line: 0, message: 'no resolving tag' });
  return problems;
}

describe('tagProblems', () => {
  const files = {
    // The lowercase bullet mirrors a Testing Strategy list: a tag must match
    // the heading, not any line that happens to contain its text
    'docs/specs/feat/design.md':
      '### Property 3: Save/Load State\n\n**Validates: Requirements 2.2**\n\n' +
      '- Property 3: Save/load state (arbitrary saves)\n',
    'docs/specs/bare/design.md':
      'Property 1: Round trip\n\n1. **Property 2: Bold list** - summary\n',
    'docs/specs/feat/requirements.md': '### Requirement 2\n\n1. a\n2. b\n',
    'docs/superpowers/specs/s.md': '## The rule\n',
    'docs/plans/p.md':
      '# Plan\n## The Rule: Markup\n```bash\n# not a heading\n```\n',
  };
  const read = (p) => files[p] ?? null;

  it('accepts the spec form', () => {
    const text =
      ' * Feature: feat, Property 3: Save/Load State\n * Validates: Requirements 2.2\n';
    expect(tagProblems(text, read)).toEqual([]);
  });

  it('accepts a bare or bold definition when the spec has no heading', () => {
    const text =
      ' * Feature: bare, Property 1: Round trip\n' +
      ' * Feature: bare, Property 2: Bold list\n' +
      ' * Validates: Requirements 2.2\n';
    expect(
      tagProblems(text, (p) =>
        p.endsWith('requirements.md')
          ? files['docs/specs/feat/requirements.md']
          : read(p)
      )
    ).toEqual([]);
  });

  it('accepts the plan form', () => {
    expect(
      tagProblems('// Validates: docs/plans/p.md#the-rule-markup\n', read)
    ).toEqual([]);
  });

  it.each([
    [
      'wrong case',
      ' * Feature: feat, Property 3: Save/load state\n * Validates: Requirements 2.1\n',
    ],
    [
      'shortened title',
      ' * Feature: feat, Property 3: Save\n * Validates: Requirements 2.1\n',
    ],
    [
      'requirements the property does not list',
      ' * Feature: feat, Property 3: Save/Load State\n * Validates: Requirements 2.1\n',
    ],
    [
      'missing criterion',
      ' * Feature: feat, Property 3: Save/Load State\n * Validates: Requirements 2.3\n',
    ],
    ['unknown heading', '// Validates: docs/plans/p.md#nope\n'],
    [
      'a # line inside a code fence',
      '// Validates: docs/plans/p.md#not-a-heading\n',
    ],
    ['free-form feature', '// Feature: fuel units. Property: whole fuel\n'],
    ['no tag', 'describe("x", () => {});\n'],
  ])('rejects %s', (_name, text) => {
    expect(tagProblems(text, read)).not.toEqual([]);
  });

  it('matches GitHub slugs', () => {
    expect(slugify('Rules: Markup & `fence`')).toBe('rules-markup--fence');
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

  it('no type is any', () => {
    const hits = [
      ...scan(filesUnder(['src'], ['.js', '.jsx']), jsdocAny),
      ...scan(filesUnder(['src'], ['.d.ts']), dtsAny),
    ];
    expect(hits).toEqual([]);
  });

  it('every property test carries a tag that resolves', () => {
    const problems = filesUnder(['tests/property'], ['.js', '.jsx']).flatMap(
      (f) =>
        tagProblems(readFileSync(f, 'utf8')).map(
          (p) => `${f}:${p.line} ${p.message}`
        )
    );
    expect(problems).toEqual([]);
  });
});

/** Lines that hard-code the old interface green, a hover shade of it, or a font family */
export function hardCodedTheme(text) {
  return text
    .split('\n')
    .flatMap((l, i) =>
      /#00ff88|#00cc6a|#00dd77|#00cc66|#00ffaa|#33ffaa|0x00ff88|rgba?\(0, ?255, ?136|Courier New/i.test(
        l
      )
        ? [i + 1]
        : []
    );
}

describe('theme tokens', () => {
  it('flags the green in hex and rgba form, and the font', () => {
    expect(
      hardCodedTheme(
        'a\ncolor: #00FF88;\nb: rgba(0, 255, 136, 0.3);\nfont: "Courier New";'
      )
    ).toEqual([2, 3, 4]);
  });

  // The palette is split by meaning (chrome, success, star map), so a
  // literal anywhere else can't follow a theme change.
  it('colours and fonts come from variables.css or render-config.js', () => {
    const files = filesUnder(['src', 'css'], ['.css', '.js', '.jsx']).filter(
      (f) =>
        f !== join('css', 'variables.css') &&
        f !== join('src', 'game', 'render-config.js')
    );
    expect(scan(files, hardCodedTheme)).toEqual([]);
  });
});

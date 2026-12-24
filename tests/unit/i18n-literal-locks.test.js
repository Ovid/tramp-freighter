import { describe, expect, it } from 'vitest';

import { eslint, hits, LOCK_RULES } from '../i18n-literal-hits.js';

describe('no English shown to the player outside the catalogs', () => {
  it('finds none in src', async () => {
    expect(await hits()).toEqual({});
  }, 120_000);
});

describe('the selectors', () => {
  // Fixture cases: each must be caught, or must not
  const lint = (code, filePath = 'src/features/x/X.jsx') =>
    eslint
      .lintText(code, { filePath })
      .then(
        ([r]) => r.messages.filter((m) => LOCK_RULES.has(m.ruleId ?? '')).length
      );

  it.each([
    ['JSX text', 'const a = <p>New Game</p>;'],
    ['a visible attribute', 'const a = <b aria-label="Settings" />;'],
    ['a component prop', 'const a = <M confirmText="OK" />;'],
    ['a template sentence', 'const a = (n) => `Sell at ${n}/unit`;'],
    ['a capitalised word', "const a = 'Starmap';"],
    ['a quoted one-word line', 'const a = \'"Goodbye."\';'],
    ['a contraction', 'const a = "I\'m listening.";'],
    ['a name with a number', "const a = 'Wolf 359';"],
    ['a sentence fragment', 'const a = (n) => "Passenger: " + n;'],
    ['glue in a template', 'const a = (l, v) => `${l}: ${v}`;'],
    ['a join', "const a = (x) => x.join(', ');"],
    ['quote marks around inserted text', 'const a = (x) => <p>“{x}”</p>;'],
    ['a bare percent', 'const a = (v) => <span>{v}%</span>;'],
    ['a percent in a template', 'const a = (v) => `+${v}%`;'],
    ['a browser-locale number', 'const a = (n) => n.toLocaleString();'],
    ['a fixed-language list', "const a = new Intl.ListFormat('en');"],
    ['an undefined locale', 'const a = (n) => n.toLocaleString(undefined);'],
    [
      'an undefined locale with options',
      'const a = new Intl.NumberFormat(undefined, {});',
    ],
    [
      'text inside a key case',
      "switch (e.key) {\n  case 'Enter':\n    say('Docking now');\n}",
    ],
    ['an aria value text', 'const a = <i aria-valuetext="Off" />;'],
    ['an exported sentence', "export const A = 'Hello there';"],
    ['an exported function', "export function f() {\n  return 'Sold out';\n}"],
    ['a slash between values', 'const a = (f, c) => <p>{f} / {c}</p>;'],
    ['a slash in a template', 'const a = (f, c) => `${f}/${c}`;'],
    ['a slash in a join', "const a = (x) => x.join(' / ');"],
    ['a slash added between values', "const a = (f, c) => f + ' / ' + c;"],
    ['glue added between values', "const a = (l, v) => l + ': ' + v;"],
    ['a percent added to a value', "const a = (v) => v + '%';"],
  ])('catches %s', async (_name, code) => {
    expect(await lint(code)).toBeGreaterThan(0);
  });

  it.each([
    ['an id', "const a = 'cargo_run';"],
    ['a class name', 'const a = <p className="menu btn" />;'],
    ['an error', "throw new Error('No such star');"],
    ['a key', "const a = t('title.newGame');"],
    ['a key built from an id', 'const a = (id) => `star.${id}`;'],
    ['a constant', "const a = 'ORBIT';"],
    ['a colour', "const a = '#ff0000';"],
    ['a CSS variable', "const a = 'var(--color-success)';"],
    ['a font stack', 'const a = { fontFamily: "Menlo, monospace" };'],
    ['the active language', 'const a = new Intl.ListFormat(getLocale());'],
    ['a key name', "const a = (e) => e.key === 'Escape';"],
    ['a key case', "switch (e.key) {\n  case 'ArrowUp':\n    break;\n}"],
    [
      'a DOM query',
      "const a = () => document.querySelector('[data-panel] h2');",
    ],
    ['a log line', 'const a = (x) => this.warn(`Unknown upgrade: ${x}`);'],
    [
      'a silent aria attribute',
      'const a = <div aria-modal="true" aria-labelledby="x-title" />;',
    ],
    [
      'a canvas font',
      "const a = (c, f) => { c.font = `${f}px 'Courier New'`; };",
    ],
    [
      'SVG paint and path data',
      'const a = <svg fill="none" stroke="currentColor"><path d="M2 12h20" /></svg>;',
    ],
    ['a re-export', "export { a } from './Panel.jsx';"],
    ['an import', "import a from './Panel.jsx';"],
    ['a dynamic import', "const a = () => import('./locales/es/index.js');"],
    ['a file pattern', "const a = import.meta.glob('/src/**/*.{js,jsx}');"],
    ['a CSS width', 'const a = (p) => <i style={{ width: `${p}%` }} />;'],
    ['an asset path', "const a = { art: 'keyart/epilogue_good' };"],
    ['an asset path in a template', 'const a = (id) => `npc/${id}`;'],
    ['line breaks before inserted text', 'const a = (l) => `\\n\\n${l}`;'],
    [
      'a DOM id built in a template',
      'const a = (p) => <h3 id={`${p}-heading`} />;',
    ],
    ['a key joined from ids', 'const modalKey = (a, b) => `${a}:${b}`;'],
    ['ids joined into a key', "const ids = (x) => x.join(',');"],
    ['a join inside an error', "throw new Error(`Bad: ${['a'].join(', ')}`);"],
    [
      'a reputation change reason',
      "const a = (g) => g.modifyRepRaw('x', 1, 'loan default');",
    ],
    [
      'a guarded check label',
      "const a = (g) => g.guarded('Dock event check failed:', f);",
    ],
    ['a symbol description', "const a = Symbol('not seen');"],
    [
      'a media query',
      "const a = () => useMediaQuery('(prefers-reduced-motion: reduce)');",
    ],
    [
      'a DOM selector constant',
      "const FOCUSABLE_SELECTOR = 'button:not([disabled]), [href]';",
    ],
    ['a spectral class', "const a = { type: 'M3.5' };"],
    ['generated personal names', "const a = { FIRST_NAMES: ['Ava', 'Ben'] };"],
    ['the default ship name', "const a = { DEFAULT_NAME: 'Serendipity' };"],
    [
      'a writer note on how an NPC speaks',
      "const a = { speechStyle: { quirk: 'Talks in short bursts' } };",
    ],
  ])('ignores %s', async (_name, code) => {
    expect(await lint(code)).toBe(0);
  });

  it('counts a visible attribute once', async () => {
    expect(await lint('const a = <b aria-label="Settings" />;')).toBe(1);
  });
});

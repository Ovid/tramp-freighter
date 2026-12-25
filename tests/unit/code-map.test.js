import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { buildCodeMap } from '../../scripts/code-map.js';
import { REGION_PREFIXES, regionOf } from '../../scripts/code-map-regions.js';

const roots = [];

/** Writes a small project to a temporary folder and maps it. */
function mapOf(sources, options = {}) {
  const root = mkdtempSync(join(tmpdir(), 'code-map-'));
  roots.push(root);
  for (const [path, text] of Object.entries(sources)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  const { coverage, ...rest } = options;
  return buildCodeMap({
    root,
    coverage: coverage ? coverage(root) : null,
    commit: null,
    ...rest,
  });
}

const fileIn = (map, path) => map.files.find((f) => f.path === path);

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true });
});

describe('code map links', () => {
  const usesOf = (statement, extra = {}) =>
    fileIn(
      mapOf({
        'src/game/a.js': statement,
        'src/game/b.js': '',
        'src/game/kit/index.js': '',
        'src/components/View.jsx': '',
        ...extra,
      }),
      'src/game/a.js'
    ).uses;

  it.each([
    ['a relative path', "import { b } from './b.js';", 'src/game/b.js'],
    ['an alias', "import '@game/b.js';", 'src/game/b.js'],
    ['the root alias', "import '@/game/b.js';", 'src/game/b.js'],
    ['no extension', "import '@components/View';", 'src/components/View.jsx'],
    ['a folder', "import './kit';", 'src/game/kit/index.js'],
    ['a re-export', "export { b } from './b.js';", 'src/game/b.js'],
    ['a dynamic import', "const f = () => import('./b.js');", 'src/game/b.js'],
  ])('follows %s', (_name, statement, expected) => {
    expect(usesOf(statement)).toEqual([expected]);
  });

  it.each([
    ['a JSDoc type', "/** @type {import('./b.js').B} */\nconst x = 1;"],
    ['a computed path', "const f = (n) => import('./' + n);"],
    ['a template path', 'const f = (n) => import(`./${n}.js`);'],
    ['a package', "import 'react';"],
    ['a stylesheet', "import './a.css';"],
    ['commented-out code', "// import './b.js';"],
  ])('ignores %s', (_name, statement) => {
    expect(usesOf(statement, { 'src/game/a.css': '' })).toEqual([]);
  });

  it('lists each link once, and from both ends', () => {
    const map = mapOf({
      'src/game/a.js': "import './b.js';\nexport { b } from './b.js';",
      'src/game/b.js': '',
    });
    expect(fileIn(map, 'src/game/a.js').uses).toEqual(['src/game/b.js']);
    expect(fileIn(map, 'src/game/b.js').usedBy).toEqual(['src/game/a.js']);
  });

  it('maps code only: no styles, type declarations, or translations', () => {
    const map = mapOf({
      'src/game/a.js': "import '@i18n/locales/en/index.js';",
      'src/game/a.css': '',
      'src/game/a.d.ts': '',
      'src/i18n/locales/en/index.js': '',
    });
    expect(map.files.map((f) => f.path)).toEqual(['src/game/a.js']);
    expect(fileIn(map, 'src/game/a.js').uses).toEqual([]);
  });

  it('counts lines as wc does', () => {
    const map = mapOf({ 'src/a.js': 'one\ntwo\n', 'src/b.js': 'one\ntwo' });
    expect(map.files.map((f) => f.lines)).toEqual([2, 2]);
  });
});

describe('code map tests', () => {
  it('lists the test files that import a file themselves', () => {
    const map = mapOf({
      'src/game/a.js': '',
      'src/game/b.js': "import './a.js';",
      'tests/helper.js': "import '../src/game/a.js';",
      'tests/unit/static.test.js': "import '@game/a.js';",
      'tests/unit/awaited.test.jsx':
        "it('x', async () => { await import('../../src/game/a.js'); });",
      'tests/unit/indirect.test.js': "import '../helper.js';",
    });
    expect(fileIn(map, 'src/game/a.js').tests).toEqual([
      'tests/unit/awaited.test.jsx',
      'tests/unit/static.test.js',
    ]);
    expect(fileIn(map, 'src/game/b.js').tests).toEqual([]);
    expect(map.totals).toMatchObject({ files: 2, testFiles: 3, untested: 1 });
  });
});

describe('code map overviews', () => {
  const overviewOf = (text) => mapOf({ 'src/a.js': text }).files[0].overview;

  it('shows the opening comment without its markup', () => {
    expect(
      overviewOf('/** @fileoverview Decides who pays. */\nexport const a = 1;')
    ).toBe('Decides who pays.');
  });

  it('joins wrapped lines and keeps paragraphs, lists, and samples', () => {
    expect(
      overviewOf(
        [
          '/**',
          ' * @fileoverview Decides who',
          ' * pays.',
          ' *',
          ' * Usage:',
          ' *   <Pay>',
          ' * - once',
          ' * - twice, and',
          ' *   again',
          ' */',
        ].join('\n')
      )
    ).toBe(
      'Decides who pays.\n\nUsage:\n  <Pay>\n- once\n- twice, and\n  again'
    );
  });

  it('drops requirement lines and other tags, but not an alias path', () => {
    expect(
      overviewOf(
        [
          '/**',
          ' * @fileoverview Pays. The rules are in',
          ' * @game/engine/.',
          ' *',
          ' * React Migration Spec: Requirements 7.1, 7.2',
          ' *',
          ' * Architecture: react-migration',
          ' * Validates: Requirements 15.5',
          ' * @module pay',
          ' */',
        ].join('\n')
      )
    ).toBe('Pays. The rules are in @game/engine/.');
  });

  it('never shows a comment about a function', () => {
    expect(overviewOf('/** Adds two numbers. */\nfunction add() {}')).toBe('');
    expect(overviewOf("import './b.js';\n/** @fileoverview Too late. */")).toBe(
      ''
    );
  });
});

/** A coverage report in Istanbul's format: path to statement hit counts. */
const report = (hits) => (root) =>
  Object.fromEntries(
    Object.entries(hits).map(([path, counts]) => [
      join(root, path),
      { path: join(root, path), s: { ...counts } },
    ])
  );

describe('code map coverage', () => {
  const sources = { 'src/a.js': '', 'src/b.js': '', 'src/main.jsx': '' };

  it('leaves every figure empty without a report', () => {
    const map = mapOf(sources);
    expect(map.files.map((f) => f.coverage)).toEqual([null, null, null]);
    expect(map.totals.coverage).toBe(null);
    expect(map.totals.unmeasured).toBe(3);
  });

  it('counts statements over the measured files only', () => {
    const map = mapOf(sources, {
      coverage: report({ 'src/a.js': [1, 5, 0], 'src/b.js': [0] }),
    });
    expect(map.files.map((f) => f.coverage)).toEqual([66, 0, null]);
    expect(map.totals.coverage).toBe(50);
    expect(map.totals.unmeasured).toBe(1);
  });

  it('never rounds up to full coverage', () => {
    const map = mapOf(sources, {
      coverage: report({ 'src/a.js': [...Array(299).fill(1), 0] }),
    });
    expect(map.files[0].coverage).toBe(99);
    expect(map.totals.coverage).toBe(99);
  });

  it('does not call a file with nothing to run fully covered', () => {
    const map = mapOf(sources, { coverage: report({ 'src/a.js': [] }) });
    expect(map.files[0].coverage).toBe(null);
    expect(map.totals.coverage).toBe(null);
  });
});

describe('code map names and addresses', () => {
  const sources = {
    'src/game/constants/danger.js': '',
    'src/game/managers/danger.js': '',
    'src/game/trade.js': '',
    'paad/adrs/0002-second.md': '# ADR 0002: Trade is fair\n\nText',
    'paad/adrs/0001-first.md': '# ADR 0001: Saves are small\n',
  };
  const REPO = 'https://github.com/Ovid/tramp-freighter/blob';

  it('adds the folder only to a name that is used twice', () => {
    expect(mapOf(sources).files.map((f) => f.label)).toEqual([
      'danger.js (constants)',
      'danger.js (managers)',
      'trade.js',
    ]);
  });

  it('points to the built commit, and to main for the lists of issues', () => {
    const map = mapOf(sources, { commit: 'abc123' });
    expect(map.adrs).toEqual([
      {
        title: 'Saves are small',
        url: `${REPO}/abc123/paad/adrs/0001-first.md`,
      },
      {
        title: 'Trade is fair',
        url: `${REPO}/abc123/paad/adrs/0002-second.md`,
      },
    ]);
    expect(map.links).toEqual({
      built: `${REPO}/abc123/`,
      backlog: `${REPO}/main/docs/backlog.md`,
      reviewBacklog: `${REPO}/main/paad/code-reviews/backlog.md`,
    });
  });

  it('points everything to main when there is no commit', () => {
    const map = mapOf(sources);
    expect(map.links.built).toBe(`${REPO}/main/`);
    expect(map.adrs[0].url).toContain('/blob/main/');
  });
});

describe('code map regions', () => {
  it('lets the longest prefix win', () => {
    expect(regionOf('src/game/state/managers/base-manager.js')).toBe('state');
    expect(regionOf('src/game/state/managers/combat.js')).toBe('encounters');
  });

  it.each([
    ['src/game/utils/encounter-costs.js', 'encounters'],
    ['src/game/state/managers/npc-favors.js', 'people'],
    ['src/game/state/managers/tanaka.js', 'people'],
  ])('puts %s with the files it works with', (path, region) => {
    expect(regionOf(path)).toBe(region);
  });

  it('groups the files, largest first', () => {
    const map = mapOf({
      'src/features/hud/Small.jsx': 'one',
      'src/features/hud/Big.jsx': 'one\ntwo',
      'src/sound/index.js': '',
    });
    expect(map.regions).toEqual([
      { id: 'language', files: ['src/sound/index.js'] },
      {
        id: 'screens',
        files: ['src/features/hud/Big.jsx', 'src/features/hud/Small.jsx'],
      },
    ]);
  });
});

describe("the code map of this project's own code", () => {
  const map = buildCodeMap({
    root: process.cwd(),
    coverage: null,
    commit: null,
  });

  it('puts every file in one region, and every region has files', () => {
    const placed = map.regions.flatMap((r) => r.files);
    expect(placed.toSorted()).toEqual(map.files.map((f) => f.path));
    expect(map.regions.map((r) => r.id)).toEqual([
      'encounters',
      'people',
      'travel',
      'trade',
      'language',
      'state',
      'rules',
      'screens',
    ]);
  });

  it('has no region row left over from a file that is gone', () => {
    const stale = REGION_PREFIXES.filter(
      ([prefix]) => !map.files.some((f) => f.path.startsWith(prefix))
    );
    expect(stale).toEqual([]);
  });

  it('has a region row for every top-level folder, not only the catch-all', () => {
    const folders = new Set(
      map.files.flatMap((f) => f.path.match(/^src\/[^/]+\//) ?? [])
    );
    const rows = new Set(REGION_PREFIXES.map(([prefix]) => prefix));
    expect(folders.size).toBeGreaterThan(0);
    expect([...folders].filter((folder) => !rows.has(folder))).toEqual([]);
  });

  it('gives every file a name of its own', () => {
    const labels = map.files.map((f) => f.label);
    expect(labels.filter((l, i) => labels.indexOf(l) !== i)).toEqual([]);
    expect(labels).toContain('danger.js (constants)');
    expect(labels).toContain('danger.js (managers)');
  });

  it('has a clean overview for every file', () => {
    const unclean = map.files.filter(
      ({ overview }) =>
        !overview || /Requirements? \d|^@\w+(\s|$)|^\s*\*/m.test(overview)
    );
    expect(unclean.map((f) => f.path)).toEqual([]);
  });

  it('has a title for every design decision', () => {
    expect(map.adrs.length).toBeGreaterThan(0);
    expect(map.adrs.filter((a) => !a.title || /^#|ADR/.test(a.title))).toEqual(
      []
    );
  });
});

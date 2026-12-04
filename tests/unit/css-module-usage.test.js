import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Classes reached only through a dynamic lookup (styles[expr]). Key: module
// path; value: the kebab-case class names that lookup can produce.
/** @type {Record<string, string[]>} */
const DYNAMIC = {
  'src/features/danger/CombatPanel.module.css': [
    'moderate',
    'good',
    'fair',
    'poor',
    'critical',
    'upgrade',
    'quirk',
    'bonus',
    'penalty',
  ],
  'src/features/danger/DangerWarningDialog.module.css': [
    'safe',
    'contested',
    'dangerous',
    'minimal',
    'low',
    'moderate',
    'high',
  ],
  'src/features/danger/MechanicalFailurePanel.module.css': [
    'minor',
    'moderate',
    'serious',
    'critical',
    'emergency',
    'good',
    'fair',
    'poor',
  ],
  'src/features/danger/OutcomePanel.module.css': [
    'very-good',
    'good',
    'neutral',
    'bad',
    'very-bad',
    'trusted',
    'friendly',
    'warm',
    'cold',
    'hostile',
  ],
  'src/features/danger/NegotiationPanel.module.css': [
    'very-good',
    'good',
    'neutral',
    'bad',
    'very-bad',
    'trusted',
    'friendly',
    'warm',
    'cold',
    'hostile',
    'bonus',
    'penalty',
  ],
  'src/features/danger/PirateEncounterPanel.module.css': [
    'weak',
    'moderate',
    'strong',
    'dangerous',
    'good',
    'fair',
    'poor',
    'critical',
  ],
};

const ALIASES = [
  ['@components/', 'src/components/'],
  ['@features/', 'src/features/'],
  ['@/', 'src/'],
];

const files = readdirSync('src', { recursive: true }).map((f) =>
  join('src', String(f))
);
const modules = files.filter((f) => f.endsWith('.module.css'));
const sources = files.filter((f) => /\.jsx?$/.test(f));

/** @param {string} name */
const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** @param {string} from @param {string} spec */
export function resolveSpec(from, spec) {
  for (const [alias, target] of ALIASES)
    if (spec.startsWith(alias)) return join(target, spec.slice(alias.length));
  return join(dirname(from), spec);
}

/** @param {string} css */
export function classesIn(css) {
  const out = new Set();
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, prelude] of text.matchAll(/([^{};]+)\{/g)) {
    if (prelude.trim().startsWith('@')) continue;
    const local = prelude.replace(/:global\([^)]*\)/g, '');
    for (const [, c] of local.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) out.add(c);
  }
  return out;
}

// module path -> camelCase keys some importer or composes: uses
/** @type {Map<string, Set<string>>} */
const used = new Map(modules.map((m) => [m, new Set()]));
// module path -> [{ file, key }] for every styles.key in an importer
/** @type {Map<string, {file: string, key: string}[]>} */
const references = new Map(modules.map((m) => [m, []]));

for (const file of sources) {
  const src = readFileSync(file, 'utf8');
  for (const [, name, spec] of src.matchAll(
    /import\s+(\w+)\s+from\s+['"]([^'"]+\.module\.css)['"]/g
  )) {
    const mod = resolveSpec(file, spec);
    for (const [, key] of src.matchAll(
      new RegExp(`\\b${name}\\.([A-Za-z_$][\\w$]*)`, 'g')
    )) {
      used.get(mod)?.add(key);
      references.get(mod)?.push({ file, key });
    }
  }
}
for (const mod of modules) {
  const css = readFileSync(mod, 'utf8');
  for (const [, names, spec] of css.matchAll(
    /composes:\s*([^;]+?)\s+from\s+['"]([^'"]+)['"]/g
  ))
    for (const n of names.split(/\s+/))
      used.get(resolveSpec(mod, spec))?.add(camel(n));
  for (const [, names] of css.matchAll(/composes:\s*([^;'"]+?)\s*;/g))
    if (!/\sfrom\s/.test(names))
      for (const n of names.split(/\s+/)) used.get(mod)?.add(camel(n));
}

describe('guard helpers', () => {
  it('reads class names from selectors, not declarations', () => {
    expect([
      ...classesIn('.a-b > .c:hover { width: 0.5em; } @media (x) { .d {} }'),
    ]).toEqual(['a-b', 'c', 'd']);
  });
  it('resolves aliases and relative paths', () => {
    expect(
      resolveSpec('src/features/x/X.jsx', '@components/styles/p.module.css')
    ).toBe('src/components/styles/p.module.css');
    expect(
      resolveSpec(
        'src/features/x/X.module.css',
        '../../components/styles/p.module.css'
      )
    ).toBe('src/components/styles/p.module.css');
  });
});

describe.each(modules)('%s', (mod) => {
  const classes = new Set([...classesIn(readFileSync(mod, 'utf8'))].map(camel));

  it('defines every class its importers use', () => {
    const missing = (references.get(mod) ?? []).filter(
      ({ key }) => !classes.has(key)
    );
    expect(missing).toEqual([]);
  });

  it('has no class nobody uses', () => {
    const dynamic = new Set((DYNAMIC[mod] ?? []).map(camel));
    const unused = [...classes].filter(
      (c) => !used.get(mod)?.has(c) && !dynamic.has(c)
    );
    expect(unused).toEqual([]);
  });
});

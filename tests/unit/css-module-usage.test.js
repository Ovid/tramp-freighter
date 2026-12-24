import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Classes reached only through a dynamic lookup (styles[expr]). Key: module
// path; value: the kebab-case class names that lookup can produce.
/** @type {Record<string, string[]>} */
const DYNAMIC = {
  'src/features/danger/CombatPanel.module.css': [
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
  'src/features/achievements/AchievementsList.module.css': [
    'badge-tier-0',
    'badge-tier-1',
    'badge-tier-2',
    'badge-tier-3',
    'badge-tier-4',
  ],
  'src/features/achievements/AchievementToast.module.css': [
    'badge-tier-0',
    'badge-tier-1',
    'badge-tier-2',
    'badge-tier-3',
    'badge-tier-4',
  ],
  'src/features/hud/MobileHUD.module.css': ['good', 'fair', 'poor', 'critical'],
  'src/components/styles/condition-bar.module.css': [
    'good',
    'fair',
    'poor',
    'critical',
  ],
  'src/features/station/StationPeople.module.css': [
    'tier-hostile',
    'tier-cold',
    'tier-neutral',
    'tier-warm',
    'tier-friendly',
    'tier-trusted',
    'tier-family',
  ],
  'src/components/NotificationContainer.module.css': [
    'notification-info',
    'notification-success',
    'notification-error',
  ],
  'src/features/dev-admin/DevAdminPanel.module.css': [
    'zone-safe',
    'zone-contested',
    'zone-dangerous',
  ],
  'src/features/navigation/SystemPanel.module.css': [
    'danger-safe',
    'danger-contested',
    'danger-dangerous',
  ],
  'src/features/dialogue/DialoguePanel.module.css': [
    'tier-hostile',
    'tier-cold',
    'tier-neutral',
    'tier-warm',
    'tier-friendly',
    'tier-trusted',
    'tier-family',
  ],
  'src/features/trade/TradePanel.module.css': [
    'positive',
    'negative',
    'neutral',
  ],
  'src/features/missions/MissionBoardPanel.module.css': [
    'feasibility-tight',
    'feasibility-impossible',
  ],
  'src/features/info-broker/InfoBrokerPanel.module.css': [
    'stale',
    'very-stale',
  ],
  'src/features/danger/DistressCallPanel.module.css': [
    'abundant',
    'adequate',
    'limited',
    'critical',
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
  'src/features/danger/InspectionPanel.module.css': [
    'routine',
    'thorough',
    'trusted',
    'friendly',
    'warm',
    'neutral',
    'cold',
    'hostile',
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

/**
 * Returns each component, with its file, that `file` passes its module `name`
 * to as `styles={name}`, so the keys it reads count as that module's usage.
 *
 * @param {string} file
 * @param {string} src - The text of `file`
 * @param {string} name - What `file` imports the module as
 */
export function componentsGivenStyles(file, src, name) {
  /** @type {Map<string, {file: string, comp: string}>} */
  const out = new Map();
  for (const [, comp] of src.matchAll(
    // `=>` is allowed so an arrow-function prop before styles= still counts
    new RegExp(`<(\\w+)\\b(?:[^<>]|=>)*?\\bstyles=\\{${name}\\}`, 'g')
  )) {
    const spec = src.match(
      new RegExp(
        `import\\s*\\{[^}]*\\b${comp}\\b[^}]*\\}\\s*from\\s*['"]([^'"]+)['"]`
      )
    )?.[1];
    // Not a named import: look in this file, where stylesKeysIn throws if
    // the component isn't defined, rather than skipping it
    out.set(comp, { file: spec ? resolveSpec(file, spec) : file, comp });
  }
  return [...out.values()];
}

/**
 * Returns the `styles.key` names that component `comp` reads in `src`, its
 * file. Throws if `src` doesn't define `comp`. Reads up to the first unindented
 * closing brace, as Prettier formats.
 *
 * @param {string} src
 * @param {string} comp
 */
export function stylesKeysIn(src, comp) {
  const body = src.match(
    new RegExp(`(?:function ${comp}\\b|const ${comp}\\s*=)[\\s\\S]*?\\n}`)
  )?.[0];
  // Reading nothing would silently skip the "defines every class" check
  if (!body) throw new Error(`Can't find component ${comp}`);
  return [...body.matchAll(/\bstyles\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
}

/**
 * Returns the class names `css` styles, leaving out those in `:global()`.
 *
 * @param {string} css
 */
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
    for (const { file: compFile, comp } of componentsGivenStyles(
      file,
      src,
      name
    )) {
      for (const key of stylesKeysIn(readFileSync(compFile, 'utf8'), comp)) {
        used.get(mod)?.add(key);
        references.get(mod)?.push({ file: compFile, key });
      }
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
  it('finds the components a file hands its module to', () => {
    const src = `import { OutcomeLine } from './OptionCard.jsx';
      <OutcomeLine styles={styles} kind={styles.success} label="A">x</OutcomeLine>
      <Other styles={panelStyles} />`;
    expect(
      componentsGivenStyles('src/features/danger/X.jsx', src, 'styles')
    ).toEqual([
      { file: 'src/features/danger/OptionCard.jsx', comp: 'OutcomeLine' },
    ]);
  });
  it('finds a hand-off after an arrow-function attribute', () => {
    const src = `import { OutcomeLine } from './OptionCard.jsx';
      <OutcomeLine onClick={() => go()} styles={styles} />`;
    expect(
      componentsGivenStyles('src/features/danger/X.jsx', src, 'styles')
    ).toEqual([
      { file: 'src/features/danger/OptionCard.jsx', comp: 'OutcomeLine' },
    ]);
  });
  it('looks for a component it cannot see imported in the same file', () => {
    const src = `<Row styles={styles} />`;
    expect(
      componentsGivenStyles('src/features/danger/X.jsx', src, 'styles')
    ).toEqual([{ file: 'src/features/danger/X.jsx', comp: 'Row' }]);
  });
  it('reads the styles keys of an arrow-function component', () => {
    const src = `export const A = ({ styles }) => {
  return <div className={styles.a} />;
};
`;
    expect(stylesKeysIn(src, 'A')).toEqual(['a']);
  });
  it('fails when it cannot find the component it was handed', () => {
    expect(() => stylesKeysIn('const x = 1;\n', 'A')).toThrow(/A/);
  });
  it("reads only the named component's styles keys", () => {
    const src = `export function A({ styles }) {
  return <div className={styles.a} />;
}

export function B({ styles }) {
  return <div className={styles.b} />;
}
`;
    expect(stylesKeysIn(src, 'A')).toEqual(['a']);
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

// A DYNAMIC entry only exempts a class from the unused check, so a renamed
// class or module would leave styles[expr] returning undefined unnoticed
it('lists only modules and classes that exist', () => {
  const missing = Object.entries(DYNAMIC).flatMap(([mod, names]) => {
    if (!modules.includes(mod)) return [mod];
    const classes = classesIn(readFileSync(mod, 'utf8'));
    return names.filter((n) => !classes.has(n)).map((n) => `${mod}: ${n}`);
  });
  expect(missing).toEqual([]);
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

  // camelCase exports put .fade-out and @keyframes fadeOut under one key, and
  // the keyframe wins: styles.fadeOut then names a class no rule matches.
  it('has no keyframes that share a key with a class', () => {
    const keyframes = [
      ...readFileSync(mod, 'utf8').matchAll(/@keyframes\s+([\w-]+)/g),
    ].map((m) => camel(m[1]));
    expect(keyframes.filter((k) => classes.has(k))).toEqual([]);
  });
});

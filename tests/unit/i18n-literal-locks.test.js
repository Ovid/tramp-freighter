import { describe, expect, it } from 'vitest';

import { eslint, hits, LOCK_RULES } from '../i18n-literal-hits.js';

/**
 * Files not yet converted, with how many literals each still shows.
 * Shrink-only: lower a count as you convert, delete the entry at zero,
 * never add one.
 */
const LEGACY = {
  'src/features/endgame/Epilogue.jsx': 1,
  'src/features/missions/MissionCompleteNotifier.jsx': 2,
  'src/features/narrative/NarrativeEventPanel.jsx': 1,
  'src/features/navigation/CameraControls.jsx': 1,
  'src/features/navigation/SystemPanel.jsx': 11,
  'src/features/title-screen/TitleScreen.jsx': 1,
  'src/game/constants.js': 104,
  'src/game/data/cole-missions.js': 1,
  'src/game/data/epilogue-data.js': 5,
  'src/game/data/narrative-events.js': 25,
  'src/game/data/news-snippets.js': 1,
  'src/game/data/npc-data.js': 142,
  'src/game/data/star-data.js': 205,
  'src/game/game-dialogue.js': 3,
  'src/game/state/game-coordinator.js': 9,
  'src/game/state/managers/encounter-trigger.js': 6,
  'src/game/state/managers/npc.js': 2,
  'src/game/state/managers/ship.js': 1,
  'src/game/state/managers/trading.js': 1,
  'src/game/utils/danger-utils.js': 1,
  'src/game/utils/dev-mode.js': 1,
  'src/hooks/useFocusTrap.js': 1,
  'src/hooks/useMediaQuery.js': 1,
  'src/i18n/index.js': 4,
};

describe('no English shown to the player outside the catalogs', () => {
  it('matches LEGACY exactly', async () => {
    const counts = await hits();
    expect(counts).toEqual(LEGACY);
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
    [
      'text inside a key case',
      "switch (e.key) {\n  case 'Enter':\n    say('Docking now');\n}",
    ],
    ['an aria value text', 'const a = <i aria-valuetext="Off" />;'],
    ['an exported sentence', "export const A = 'Hello there';"],
    ['an exported function', "export function f() {\n  return 'Sold out';\n}"],
    ['a slash between values', 'const a = (f, c) => <p>{f} / {c}</p>;'],
    ['a slash in a template', 'const a = (f, c) => `${f}/${c}`;'],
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
    ['a re-export', "export { a } from './Panel.jsx';"],
    ['an import', "import a from './Panel.jsx';"],
    ['a CSS width', 'const a = (p) => <i style={{ width: `${p}%` }} />;'],
  ])('ignores %s', async (_name, code) => {
    expect(await lint(code)).toBe(0);
  });

  it('counts a visible attribute once', async () => {
    expect(await lint('const a = <b aria-label="Settings" />;')).toBe(1);
  });
});

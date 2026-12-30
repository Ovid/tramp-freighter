import { describe, it, expect } from 'vitest';
import { ESLint } from 'eslint';

// Runs the real lint config. A narrower `files` block replaces a wider
// block's rule options instead of merging, so a new block can switch a lock
// off with no error anywhere; these cases fail when that happens.
const eslint = new ESLint({ cwd: process.cwd() });

// Filtered by rule, so an unrelated error (no-undef on a snippet) can't
// make a must-fail case pass
async function ruleErrors(filePath, code, ruleId) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((m) => m.ruleId === ruleId);
}

function importErrors(filePath, source) {
  return ruleErrors(
    filePath,
    `import x from '${source}';\nx();\n`,
    'no-restricted-imports'
  );
}

const SYNTAX = 'no-restricted-syntax';
const PROPERTIES = 'no-restricted-properties';

/** Each lock: the rule it uses, then [path, code] pairs that must fail and must pass. */
const LOCKS = [
  {
    name: 'getState() in UI',
    rule: SYNTAX,
    fail: [
      'src/features/x/X.jsx',
      'src/components/X.jsx',
      'src/hooks/useX.js',
      'src/context/X.jsx',
      'src/App.jsx',
      'src/main.jsx',
    ].map((p) => [p, 'game.getState();\n']),
    pass: [['src/hooks/useGameEvent.js', 'game.getState();\n']],
  },
  {
    // The live state root and the managers' capabilities are writable, so
    // UI reaches neither; a game check returns nothing
    name: 'coordinator internals in UI',
    rule: SYNTAX,
    fail: [
      'src/features/x/X.jsx',
      'src/features/dev-admin/X.jsx',
      'src/components/X.jsx',
      'src/hooks/useX.js',
      // Exempt from the getState() lock only, so the hook gets its own block
      'src/hooks/useGameEvent.js',
      'src/context/X.jsx',
      'src/App.jsx',
      'src/main.jsx',
    ].flatMap((p) =>
      [
        'game.requireState();\n',
        'game.state.player.credits = 1;\n',
        'game.shipManager.getOwnState();\n',
        'useGame().npcManager.getNPCState(1);\n',
        'props.game.stateManager.getStatsSnapshot();\n',
        'x.capabilities.getOwnState();\n',
      ].map((code) => [p, code])
    ),
    pass: [
      ['src/features/x/X.jsx', 'game.assertGameLoaded();\n'],
      ['src/components/X.jsx', 'this.state.hasError;\n'],
      [
        'src/features/x/X.jsx',
        'animationSystem.inputLockManager.isInputLocked();\n',
      ],
    ],
  },
  {
    name: 'saveGame() in managers',
    rule: SYNTAX,
    fail: [['src/game/state/managers/x.js', 'this.capabilities.saveGame();\n']],
    pass: [['src/game/state/managers/save-load.js', 'this.saveGame();\n']],
  },
  {
    name: 'Math.random',
    rule: PROPERTIES,
    fail: [
      ['src/game/x.js', 'Math.random();\n'],
      ['src/features/x/X.jsx', 'Math.random();\n'],
    ],
    pass: [['src/game/engine/scene.js', 'Math.random();\n']],
  },
  {
    name: 'Date.now',
    rule: PROPERTIES,
    fail: [['src/game/x.js', 'Date.now();\n']],
    pass: [['src/game/utils/clock.js', 'Date.now();\n']],
  },
  {
    name: 'numeric declarators',
    rule: SYNTAX,
    fail: [
      ['src/game/x.js', 'export const X = 7;\n'],
      ['src/game/x.js', 'export const X = -5;\n'],
    ],
    pass: [
      ['src/game/constants/economy.js', 'export const X = 7;\n'],
      ['src/sound/recipes.js', 'export const X = 7;\n'],
    ],
  },
  {
    name: '100 as a bound',
    rule: SYNTAX,
    fail: [
      ['src/game/x.js', 'export const f = (x) => Math.min(100, x);\n'],
      ['src/game/x.js', 'export const f = (x) => x > 100;\n'],
      ['src/features/x.jsx', 'export const f = (x = 100) => x;\n'],
      ['src/game/x.js', 'export const f = (x) => x === 100;\n'],
      ['src/game/x.js', 'export const f = (x) => x !== 100;\n'],
      ['src/game/x.js', 'export const f = (x) => x ?? 100;\n'],
      ['src/game/x.js', 'export const f = (x) => x || 100;\n'],
    ],
    pass: [['src/game/x.js', 'export const f = (x) => (x * 100) / 100;\n']],
  },
  {
    name: 'numRuns below 100',
    rule: SYNTAX,
    fail: [
      ['tests/property/x.property.test.js', 'fc.assert(p, { numRuns: 10 });\n'],
    ],
    pass: [
      [
        'tests/property/x.property.test.js',
        'fc.assert(p, { numRuns: 100 });\n',
      ],
    ],
  },
  {
    name: 'dynamic ../ import',
    rule: SYNTAX,
    fail: [['src/x.js', "import('../x.js');\n"]],
    pass: [['src/x.js', "import('@game/x.js');\n"]],
  },
  {
    name: 'game state copied into useState',
    rule: SYNTAX,
    fail: [
      ['src/features/x/X.jsx', 'useState(game.hasSavedGame());\n'],
      ['src/features/x/X.jsx', 'useState(() => game.hasSavedGame());\n'],
      ['src/hooks/useX.js', 'useState(useGameEvent(EVENT_NAMES.X));\n'],
      ['src/hooks/useGameEvent.js', 'useState(useGameEvent(EVENT_NAMES.X));\n'],
      ['src/features/x/X.jsx', 'useState(useInGameEvent(EVENT_NAMES.X));\n'],
      ['src/App.jsx', 'useState(game.getShip().name);\n'],
    ],
    pass: [
      ['src/features/x/X.jsx', 'useState(false);\n'],
      ['src/features/x/X.jsx', 'useState(() => ({ a: 1 }));\n'],
    ],
  },
  {
    name: 'event-name literals',
    rule: SYNTAX,
    fail: [
      ['src/game/x.js', "game.emit('x');\n"],
      ['src/game/x.js', 'game.emit(`x`);\n'],
      ['src/game/x.js', "game.subscribe('x', f);\n"],
      ['src/game/x.js', "game.unsubscribe('x', f);\n"],
      ['src/features/x/X.jsx', "useGameEvent('x');\n"],
      ['src/features/x/X.jsx', "useGameEvents(['x']);\n"],
      ['src/features/x/X.jsx', 'useGameEvents([EVENT_NAMES.A, `x`]);\n'],
      // The config-module/data block replaces SRC_SYNTAX, so it lists the
      // lock itself; this case catches it dropping out
      ['src/game/data/x.js', "game.emit('x');\n"],
    ],
    pass: [
      ['src/game/x.js', 'game.emit(EVENT_NAMES.X);\n'],
      ['src/features/x/X.jsx', 'useGameEvent(EVENT_NAMES.X);\n'],
      ['src/features/x/X.jsx', 'useGameEvents([EVENT_NAMES.X]);\n'],
    ],
  },
  {
    name: 'implicit coercion',
    rule: 'no-implicit-coercion',
    fail: [['src/game/x.js', 'export const f = (x) => !!x;\n']],
    pass: [['src/game/x.js', 'export const f = (x) => Boolean(x);\n']],
  },
  {
    name: 'shadowed names',
    rule: 'no-shadow',
    fail: [['src/game/x.js', 'const a = 0;\nexport const f = (a) => a;\n']],
    pass: [['src/game/x.js', 'const a = 0;\nexport const f = (b) => a + b;\n']],
  },
  {
    name: 'toFixed in display code',
    rule: SYNTAX,
    fail: [
      ['src/features/x/X.jsx', 'n.toFixed(1);\n'],
      ['src/components/X.jsx', 'n.toFixed(1);\n'],
      ['src/hooks/useGameEvent.js', 'n.toFixed(1);\n'],
    ],
    pass: [['src/features/dev-admin/X.jsx', 'n.toFixed(1);\n']],
  },
  {
    name: 'bare t in a component',
    rule: 'no-restricted-imports',
    fail: [
      [
        'src/features/x/X.jsx',
        "import { t } from '@i18n/index.js';\nt('a');\n",
      ],
      ['src/components/X.jsx', "import { t } from '@i18n';\nt('a');\n"],
      [
        'src/components/X.jsx',
        "import { t } from '@/i18n/index.js';\nt('a');\n",
      ],
      ['src/App.jsx', "import { t } from './i18n/index.js';\nt('a');\n"],
      ['src/i18n/x.jsx', "import { t } from '@i18n/index.js';\nt('a');\n"],
      ['src/i18n/x.jsx', "import { t } from './index.js';\nt('a');\n"],
    ],
    pass: [
      [
        'src/features/x/X.jsx',
        "import { LOCALES } from '@i18n/index.js';\nLOCALES;\n",
      ],
      ['src/game/x.js', "import { t } from '@i18n/index.js';\nt('a');\n"],
    ],
  },
  {
    name: 't() at module scope',
    rule: SYNTAX,
    fail: [
      ['src/game/data/x.js', "const X = { a: t('a') };\nX;\n"],
      ['src/game/x.js', "export const X = t('a');\n"],
      ['src/features/x/X.jsx', "export const X = t('a');\n"],
    ],
    pass: [
      ['src/game/data/x.js', "export const f = () => t('a');\n"],
      ['src/game/x.js', "export function f() {\n  return t('a');\n}\n"],
    ],
  },
  {
    name: '@fileoverview opens every source file',
    rule: 'local/fileoverview',
    fail: [
      ['src/x.js', 'export default 1;\n'],
      ['src/x.js', '/** Adds a and b. */\nexport const f = 1;\n'],
      ['src/x.js', '/** @fileoverview */\nexport default 1;\n'],
      ['src/x.js', '/**\n * @fileoverview\n */\nexport default 1;\n'],
      ['src/x.js', "import 'y';\n/** @fileoverview Late. */\n"],
      ['src/x.js', '/* @fileoverview Not JSDoc. */\n'],
      ['src/features/x/X.jsx', 'export default 1;\n'],
      ['src/i18n/locales/en/x.js', 'export default {};\n'],
      ['vite.config.js', 'export default 1;\n'],
      ['eslint.config.mjs', 'export default 1;\n'],
      ['src/game/x.d.ts', 'declare const X: string;\n'],
      ['src/features/x/X.module.css', '.a {\n  color: red;\n}\n'],
      ['css/x.css', '/* A comment. */\n'],
      ['scripts/x.sh', '#!/usr/bin/env bash\n# Does x.\n'],
      ['index.html', '<!doctype html>\n<html></html>\n'],
      // Another language's comment is not a comment here
      ['css/x.css', '# @fileoverview X.\n.a {\n}\n'],
      ['css/x.css', '<!-- @fileoverview X. -->\n.a {\n}\n'],
      ['index.html', '# @fileoverview X.\n<!doctype html>\n'],
      ['scripts/x.sh', '#!/usr/bin/env bash\n/** @fileoverview X. */\n'],
      ['scripts/x.sh', '#!/usr/bin/env bash\n#\n@fileoverview X.\n'],
    ],
    pass: [
      ['src/x.js', '/** @fileoverview Adds. */\nexport default 1;\n'],
      ['src/x.jsx', '/**\n * @fileoverview Adds.\n * More.\n */\n'],
      [
        'src/game/x.d.ts',
        '/** @fileoverview X. */\ndeclare const X: string;\n',
      ],
      ['src/x.module.css', '/** @fileoverview X. */\n.a {\n}\n'],
      ['scripts/x.sh', '#!/usr/bin/env bash\n# @fileoverview Does x.\n'],
      ['index.html', '<!doctype html>\n<!-- @fileoverview The page. -->\n'],
      ['tests/unit/x.test.js', 'export default 1;\n'],
    ],
  },
];

describe('syntax and property locks', () => {
  describe.each(LOCKS)('$name', ({ rule, fail, pass }) => {
    it.each(fail)('fails at %s: %s', async (filePath, code) => {
      expect(await ruleErrors(filePath, code, rule)).not.toEqual([]);
    });
    if (pass.length > 0) {
      it.each(pass)('passes at %s: %s', async (filePath, code) => {
        expect(await ruleErrors(filePath, code, rule)).toEqual([]);
      });
    }
  });
});

describe('layer import locks', () => {
  it.each([
    ['src/features/x/X.jsx', '@game/data/star-data.js'],
    ['src/features/x/X.jsx', '@/game/data/star-data.js'],
    ['src/features/x/X.jsx', '@/game/game-npcs'],
    ['src/features/x/X.jsx', '@game/data/npc-data.js'],
    ['src/components/X.jsx', '@/game/data/npc-data'],
    ['src/components/X.jsx', '@/game/data/star-data'],
    ['src/hooks/useX.js', '@/game/game-npcs.js'],
    ['src/context/XContext.jsx', '@game/data/star-data'],
    ['src/App.jsx', './game/data/star-data.js'],
    ['src/App.jsx', './game/game-npcs'],
    ['src/hooks/useX.js', '@features/x/y'],
    ['src/hooks/useX.js', '@/features/x/y'],
    ['src/hooks/useX.jsx', '@features/x/y'],
    ['src/game/x.js', '@components/ui-config.js'],
    ['src/game/x.js', '@/components/ui-config.js'],
    ['src/game/x.js', '@/hooks/useX'],
    ['src/game/x.js', '@/context/GameContext'],
    ['src/game/x.js', '@/features/x/y'],
    ['src/game/state/x.js', '@game/render-config.js'],
    ['src/game/state/x.js', '@/game/render-config'],
    ['src/i18n/x.js', '@components/ui-config.js'],
    ['src/i18n/x.jsx', '@/hooks/useX'],
    ['src/i18n/x.js', '@game/constants/game.js'],
  ])('%s may not import %s', async (filePath, source) => {
    expect(await importErrors(filePath, source)).not.toEqual([]);
  });

  it.each([
    ['src/features/x/X.jsx', '@hooks/useStarData'],
    ['src/hooks/useX.js', '@components/ui-config.js'],
    ['src/game/x.js', '@game/render-config.js'],
    ['src/main.jsx', './game/data/star-data'],
    ['src/i18n/x.js', '@/download.js'],
  ])('%s may import %s', async (filePath, source) => {
    expect(await importErrors(filePath, source)).toEqual([]);
  });
});

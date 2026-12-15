import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

// Not text: ids and keys (cargo_run, title.newGame), CONSTANTS, colours and
// strings with no letters. Anything else with a letter is text until
// NOT_DISPLAY says otherwise: the lock fails closed, so a shape nobody
// predicted ("Goodbye.", "Wolf 359", "Passenger: ") is still caught.
const NOT_TEXT =
  '/^([a-z][A-Za-z0-9_.-]*|[A-Z0-9_]+|#[0-9a-fA-F]+|rgba?[(].*|[^A-Za-z]*)$/';
// Punctuation joining pieces of text; it differs per language
// (French ' :' and '45 %', German „…“, Chinese '：' '、', Arabic '،')
const GLUE = '/^[\\s:;,·|"“”«»%→−()+-]*[:;,·"“”«»%→][\\s:;,·|"“”«»%→−()+-]*$/';
// Formats in the browser's language or a fixed one, not the game's
const LOCALE_BOUND = [
  "CallExpression[callee.property.name='toLocaleString'][arguments.length=0]",
  "CallExpression[callee.property.name='toLocaleString'][arguments.0.type='Literal']",
  "NewExpression[callee.object.name='Intl'][arguments.length=0]",
  "NewExpression[callee.object.name='Intl'][arguments.0.type='Literal']",
];
// Text for developers or the browser, not players: errors, logs, keys, DOM
// queries, key names compared with event.key, canvas fonts, CSS
const NOT_SHOWN =
  ':not(:matches(' +
  [
    'ThrowStatement',
    'NewExpression[callee.name=/Error$/]',
    'CallExpression[callee.name=/^(devLog|devWarn|devError|t|keyOf)$/]',
    'CallExpression[callee.object.name="console"]',
    'CallExpression[callee.property.name=/^(log|warn|error|info|debug|querySelector|querySelectorAll|closest|matches|matchMedia)$/]',
    'CallExpression[callee.property.name="includes"][arguments.0.property.name="key"]',
    'BinaryExpression[left.property.name="key"]',
    'AssignmentExpression[left.property.name="font"]',
    'Property[key.name="transform"]',
    'ImportDeclaration',
    'JSXAttribute[name.name="style"]',
  ].join(', ') +
  ') *)' +
  ':not(SwitchStatement[discriminant.property.name="key"] > SwitchCase > Literal)' +
  // Only an export's module path: an exported declaration's own text counts
  ':not(:matches(ExportAllDeclaration, ExportNamedDeclaration) > Literal)';
// Attributes a player never sees or hears
const SILENT_ATTR =
  '/^(className|type|role|href|id|htmlFor|name|src|key|autoComplete|inputMode|lang|rel|target|method|variant|size|tone|position|tabIndex|tabindex|loading|decoding|data-.*|aria-(?!label$|valuetext$|description$|roledescription$|placeholder$).*)$/';

const SELECTORS = [
  // An attribute's own string goes through the JSXAttribute selector only,
  // so SILENT_ATTR holds and a visible attribute counts once
  `Literal[value=/[A-Za-z]/]:not([value=${NOT_TEXT}]):not(JSXAttribute > Literal)${NOT_SHOWN}`,
  `TemplateElement[value.raw=/[A-Za-z]/]:not([value.raw=${NOT_TEXT}])${NOT_SHOWN}`,
  'JSXText[value=/[A-Za-z]/]',
  `JSXAttribute[name.name!=${SILENT_ATTR}] > Literal[value=/[A-Za-z]/]`,
  `TemplateLiteral[expressions.length>0] > TemplateElement[value.raw=${GLUE}]${NOT_SHOWN}`,
  `CallExpression[callee.property.name='join'] > Literal[value=${GLUE}]`,
  `JSXText[value=${GLUE}]`,
  ...LOCALE_BOUND,
];

// A selector regex ends at its first '/', so '/' as glue ('{fuel} / {capacity}')
// needs a rule of its own
const SLASH_GLUE = /^[\s/:;,·|%→−()+-]*\/[\s/:;,·|%→−()+-]*$/;
const isDevText = (node) =>
  node.type === 'ThrowStatement' ||
  (node.type === 'NewExpression' && /Error$/.test(node.callee.name ?? '')) ||
  (node.type === 'CallExpression' &&
    (/^(devLog|t|keyOf)$/.test(node.callee.name ?? '') ||
      node.callee.object?.name === 'console')) ||
  (node.type === 'JSXAttribute' && node.name.name === 'style') ||
  node.type === 'ImportDeclaration';
const slashGlue = {
  create(context) {
    const check = (node, text) => {
      if (!SLASH_GLUE.test(text)) return;
      if (context.sourceCode.getAncestors(node).some(isDevText)) return;
      context.report({ node, message: 'English shown to the player' });
    };
    return {
      JSXText: (node) => check(node, node.value),
      TemplateElement(node) {
        if (node.parent.expressions.length > 0) check(node, node.value.raw);
      },
    };
  },
};

const eslint = new ESLint({
  cwd: process.cwd(),
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['src/**/*.js', 'src/**/*.jsx'],
      ignores: [
        'src/i18n/locales/**',
        'src/features/dev-admin/**',
        // Validator reasons go to the console; the title screen shows a
        // translated message instead
        'src/game/state/state-validators.js',
      ],
      // An eslint-disable comment cannot switch the lock off
      linterOptions: {
        noInlineConfig: true,
        reportUnusedDisableDirectives: 'off',
      },
      languageOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
      plugins: { i18n: { rules: { 'slash-glue': slashGlue } } },
      rules: {
        'i18n/slash-glue': 'error',
        'no-restricted-syntax': [
          'error',
          ...SELECTORS.map((selector) => ({
            selector,
            message: 'English shown to the player',
          })),
        ],
      },
    },
  ],
});

/**
 * Files not yet converted, with how many literals each still shows.
 * Shrink-only: lower a count as you convert, delete the entry at zero,
 * never add one.
 */
const LEGACY = {
  'src/App.jsx': 14,
  'src/components/CustomSelect.jsx': 3,
  'src/components/ErrorBoundary.jsx': 5,
  'src/components/Modal.jsx': 3,
  'src/components/NotificationContainer.jsx': 1,
  'src/context/GameContext.jsx': 1,
  'src/features/achievements/AchievementToast.jsx': 1,
  'src/features/achievements/AchievementsList.jsx': 9,
  'src/features/achievements/AchievementsModal.jsx': 1,
  'src/features/achievements/StatsSection.jsx': 21,
  'src/features/cargo-storage/CargoStoragePicker.jsx': 23,
  'src/features/cargo/CargoManifestPanel.jsx': 34,
  'src/features/cargo/cargoUtils.js': 6,
  'src/features/danger/CombatPanel.jsx': 72,
  'src/features/danger/ConditionStatus.jsx': 1,
  'src/features/danger/DangerWarningDialog.jsx': 38,
  'src/features/danger/DistressCallPanel.jsx': 84,
  'src/features/danger/InspectionPanel.jsx': 65,
  'src/features/danger/MechanicalFailurePanel.jsx': 80,
  'src/features/danger/NegotiationPanel.jsx': 70,
  'src/features/danger/OutcomePanel.jsx': 42,
  'src/features/danger/PirateEncounterPanel.jsx': 53,
  'src/features/danger/dangerDisplayUtils.js': 14,
  'src/features/danger/inspectionUtils.js': 1,
  'src/features/dialogue/DialoguePanel.jsx': 11,
  'src/features/endgame/EndCredits.jsx': 9,
  'src/features/endgame/Epilogue.jsx': 13,
  'src/features/endgame/PavonisRun.jsx': 15,
  'src/features/endgame/PostCreditsStation.jsx': 5,
  'src/features/endgame/credits-data.js': 55,
  'src/features/finance/FinancePanel.jsx': 42,
  'src/features/hud/ActiveMissions.jsx': 24,
  'src/features/hud/DateDisplay.jsx': 1,
  'src/features/hud/LocationDisplay.jsx': 3,
  'src/features/hud/MobileHUD.jsx': 7,
  'src/features/hud/QuickAccessButtons.jsx': 3,
  'src/features/hud/ResourceBar.jsx': 2,
  'src/features/hud/RumorAlert.jsx': 1,
  'src/features/hud/ShipStatus.jsx': 16,
  'src/features/info-broker/InfoBrokerPanel.jsx': 25,
  'src/features/info-broker/infoBrokerUtils.js': 15,
  'src/features/instructions/InstructionsModal.jsx': 44,
  'src/features/missions/MissionBoardPanel.jsx': 23,
  'src/features/missions/MissionCompleteNotifier.jsx': 20,
  'src/features/missions/missionRouteUtils.js': 5,
  'src/features/narrative/NarrativeEventPanel.jsx': 2,
  'src/features/narrative/narrativeUtils.js': 2,
  'src/features/navigation/CameraControls.jsx': 18,
  'src/features/navigation/MobileCameraToolbar.jsx': 9,
  'src/features/navigation/RotationSpeedSlider.jsx': 3,
  'src/features/navigation/StarMapCanvas.jsx': 1,
  'src/features/navigation/SystemPanel.jsx': 48,
  'src/features/refuel/RefuelPanel.jsx': 18,
  'src/features/repair/RepairPanel.jsx': 74,
  'src/features/repair/repairUtils.js': 3,
  'src/features/ship-status/ShipStatusPanel.jsx': 12,
  'src/features/station/StationMenu.jsx': 23,
  'src/features/station/StationPeople.jsx': 1,
  'src/features/station/arrivalUtils.js': 8,
  'src/features/title-screen/ShipNamingDialog.jsx': 6,
  'src/features/title-screen/TitleScreen.jsx': 1,
  'src/features/trade/TradePanel.jsx': 48,
  'src/features/trade/tradeUtils.js': 11,
  'src/features/upgrades/UpgradesPanel.jsx': 19,
  'src/game/constants.js': 137,
  'src/game/data/achievements-data.js': 71,
  'src/game/data/cole-missions.js': 18,
  'src/game/data/dialogue/captain-vasquez.js': 123,
  'src/game/data/dialogue/danger-facts.js': 1,
  'src/game/data/dialogue/dr-sarah-kim.js': 53,
  'src/game/data/dialogue/faction-karma-conditions.js': 16,
  'src/game/data/dialogue/father-okonkwo.js': 24,
  'src/game/data/dialogue/lucky-liu.js': 60,
  'src/game/data/dialogue/marcus-cole.js': 75,
  'src/game/data/dialogue/rusty-rodriguez.js': 61,
  'src/game/data/dialogue/station-master-kowalski.js': 56,
  'src/game/data/dialogue/storage-dialogue.js': 3,
  'src/game/data/dialogue/tanaka-dialogue.js': 123,
  'src/game/data/dialogue/wei-chen.js': 66,
  'src/game/data/dialogue/whisper.js': 77,
  'src/game/data/dialogue/yumi-tanaka.js': 32,
  'src/game/data/dialogue/zara-osman.js': 62,
  'src/game/data/economic-events.js': 6,
  'src/game/data/epilogue-data.js': 14,
  'src/game/data/narrative-events.js': 133,
  'src/game/data/news-snippets.js': 35,
  'src/game/data/npc-data.js': 142,
  'src/game/data/quest-definitions.js': 6,
  'src/game/data/star-data.js': 205,
  'src/game/game-dialogue.js': 5,
  'src/game/game-information-broker.js': 12,
  'src/game/game-navigation.js': 11,
  'src/game/game-trading.js': 4,
  'src/game/mission-generator.js': 10,
  'src/game/state/game-coordinator.js': 9,
  'src/game/state/managers/combat.js': 17,
  'src/game/state/managers/danger.js': 4,
  'src/game/state/managers/debt.js': 9,
  'src/game/state/managers/distress.js': 10,
  'src/game/state/managers/encounter-trigger.js': 6,
  'src/game/state/managers/info-broker.js': 3,
  'src/game/state/managers/initialization.js': 1,
  'src/game/state/managers/inspection.js': 10,
  'src/game/state/managers/mechanical-failure.js': 11,
  'src/game/state/managers/mission.js': 18,
  'src/game/state/managers/navigation.js': 2,
  'src/game/state/managers/negotiation.js': 20,
  'src/game/state/managers/npc.js': 35,
  'src/game/state/managers/outcome.js': 4,
  'src/game/state/managers/quest-manager.js': 26,
  'src/game/state/managers/refuel.js': 4,
  'src/game/state/managers/repair.js': 29,
  'src/game/state/managers/save-load.js': 4,
  'src/game/state/managers/ship.js': 24,
  'src/game/state/managers/trading.js': 11,
  'src/game/utils/danger-utils.js': 1,
  'src/game/utils/dev-mode.js': 1,
  'src/game/utils/ship-effects.js': 22,
  'src/game/utils/star-systems.js': 11,
  'src/game/utils/string-utils.js': 7,
  'src/game/utils/wormhole-graph.js': 2,
  'src/hooks/encounter-outcome-display.js': 6,
  'src/hooks/useEncounterOrchestration.js': 1,
  'src/hooks/useFocusTrap.js': 1,
  'src/hooks/useMediaQuery.js': 1,
  'src/i18n/index.js': 4,
  'src/main.jsx': 3,
  'src/view-modes.js': 1,
};

/** Strings that read as words but are never shown, with why */
const NOT_DISPLAY = new Set([
  // Asset paths, media queries, MIME types and canvas contexts
  '.webp`',
  '(max-width:',
  "'text/html'",
  "getContext('2d')",
  // Names an animation phase in a console error
  "phase = 'ship travel'",
]);

const LOCK_RULES = new Set(['no-restricted-syntax', 'i18n/slash-glue']);

async function hits() {
  const results = await eslint.lintFiles(['src']);
  /** @type {Record<string, number>} */
  const counts = {};
  for (const result of results) {
    const lines = (result.source ?? '').split('\n');
    const n = result.messages.filter((m) => {
      if (!LOCK_RULES.has(m.ruleId ?? '')) return false;
      const line = lines[m.line - 1] ?? '';
      return ![...NOT_DISPLAY].some((s) => line.includes(s));
    }).length;
    if (n > 0) counts[result.filePath.slice(process.cwd().length + 1)] = n;
  }
  return counts;
}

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

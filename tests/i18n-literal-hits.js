import { pathToFileURL } from 'node:url';

import { ESLint } from 'eslint';

/*
 * The literal lock: an ESLint config that finds English shown to the
 * player, and a per-file count of its hits. tests/unit/i18n-literal-locks
 * fails on any hit. To see where:
 * node tests/i18n-literal-hits.js --detail [path...]
 */

// Not text: ids, keys and asset paths (cargo_run, title.newGame,
// keyart/epilogue_good), CONSTANTS and codes (M3.5), colours, and strings
// with no letters. '/' is spelt \u002F: a selector regex ends at a '/'.
// Anything else with a letter is text until NOT_DISPLAY says otherwise: the
// lock fails closed, so an unforeseen shape ("Goodbye.", "Wolf 359",
// "Passenger: ") is still caught.
const NOT_TEXT =
  '/^([a-z][A-Za-z0-9_.\\u002F-]*|[A-Z0-9_]+([.][0-9]+)?|#[0-9a-fA-F]+|rgba?[(].*|var[(]--.*|[^A-Za-z]*)$/';
// Punctuation joining pieces of text; it differs per language
// (French spaces, German low quotes, Chinese full-width marks, Arabic comma)
const GLUE = '/^[\\s:;,·|"“”«»%→−()+-]*[:;,·"“”«»%→][\\s:;,·|"“”«»%→−()+-]*$/';
// Formats in the browser's language or a fixed one, not the game's
const LOCALE_BOUND = [
  "CallExpression[callee.property.name='toLocaleString'][arguments.length=0]",
  "CallExpression[callee.property.name='toLocaleString'][arguments.0.type='Literal']",
  "NewExpression[callee.object.name='Intl'][arguments.length=0]",
  "NewExpression[callee.object.name='Intl'][arguments.0.type='Literal']",
  // The type check matters: a call such as getLocale() has no name, which
  // esquery reads as 'undefined' too
  "CallExpression[callee.property.name='toLocaleString'][arguments.0.type='Identifier'][arguments.0.name='undefined']",
  "NewExpression[callee.object.name='Intl'][arguments.0.type='Identifier'][arguments.0.name='undefined']",
];
// Attributes a player never sees or hears
const SILENT_ATTR =
  '/^(className|type|role|href|id|htmlFor|name|src|key|autoComplete|inputMode|lang|dir|rel|target|method|variant|size|tone|position|tabIndex|tabindex|loading|decoding|fill|stroke|d|data-.*|aria-(?!label$|valuetext$|description$|roledescription$|placeholder$).*)$/';
// Text for developers or the browser, not players: errors, logs, keys, DOM
// queries, key names compared with event.key, canvas fonts, CSS
const NOT_SHOWN =
  ':not(:matches(' +
  [
    'ThrowStatement',
    'NewExpression[callee.name=/Error$/]',
    'CallExpression[callee.name=/^(devLog|devWarn|devError|t|keyOf|Symbol|useMediaQuery)$/]',
    // Reputation reasons, claim keys, and guard labels are logged or stored,
    // never shown
    'CallExpression[callee.property.name=/^(modifyRep|modifyRepRaw|modifyFactionRep|claimNPCRepGain|guarded)$/]',
    // The ship's default name is the same in every language, and is saved
    'Property[key.name="DEFAULT_NAME"]',
    // Notes for writers on how an NPC talks; nothing displays them
    'Property[key.name="speechStyle"]',
    // Keys, id lists and DOM selectors built from pieces
    'VariableDeclarator[id.name=/(^ids?|Key|Ids?|SELECTOR)$/]',
    `JSXAttribute[name.name=${SILENT_ATTR}]`,
    'CallExpression[callee.object.name="console"]',
    'CallExpression[callee.property.name=/^(log|warn|error|info|debug|querySelector|querySelectorAll|closest|matches|matchMedia)$/]',
    'CallExpression[callee.property.name="includes"][arguments.0.property.name="key"]',
    'BinaryExpression[left.property.name="key"]',
    'AssignmentExpression[left.property.name="font"]',
    'Property[key.name=/^fontFamily/]',
    'Property[key.name="transform"]',
    // Source code for the graphics card
    'Property[key.name=/^(vertexShader|fragmentShader)$/]',
    'ImportDeclaration',
    'ImportExpression',
    // import.meta.glob takes file patterns
    'CallExpression[callee.property.name="glob"]',
    'JSXAttribute[name.name="style"]',
  ].join(', ') +
  ') *)' +
  ':not(SwitchStatement[discriminant.property.name="key"] > SwitchCase > Literal)' +
  // Only an export's module path: an exported declaration's own text counts
  ':not(:matches(ExportAllDeclaration, ExportNamedDeclaration) > Literal)';

const SELECTORS = [
  // An attribute's own string goes through the JSXAttribute selector only,
  // so SILENT_ATTR holds and a visible attribute counts once
  `Literal[value=/[A-Za-z]/]:not([value=${NOT_TEXT}]):not(JSXAttribute > Literal)${NOT_SHOWN}`,
  // Cooked, so an escape such as \n is not a letter
  `TemplateElement[value.cooked=/[A-Za-z]/]:not([value.cooked=${NOT_TEXT}])${NOT_SHOWN}`,
  'JSXText[value=/[A-Za-z]/]',
  `JSXAttribute[name.name!=${SILENT_ATTR}] > Literal[value=/[A-Za-z]/]`,
  `TemplateLiteral[expressions.length>0] > TemplateElement[value.raw=${GLUE}]${NOT_SHOWN}`,
  `CallExpression[callee.property.name='join'] > Literal[value=${GLUE}]${NOT_SHOWN}`,
  `BinaryExpression[operator='+'] > Literal[value=${GLUE}]${NOT_SHOWN}`,
  `JSXText[value=${GLUE}]`,
  ...LOCALE_BOUND,
];

// GLUE leaves out '/', which a selector regex can only spell as \u002F, so '/'
// as glue ('{fuel} / {capacity}') has a rule of its own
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
    const checkLiteral = (node) => check(node, String(node.value));
    return {
      JSXText: (node) => check(node, node.value),
      TemplateElement(node) {
        if (node.parent.expressions.length > 0) check(node, node.value.raw);
      },
      "CallExpression[callee.property.name='join'] > Literal": checkLiteral,
      "BinaryExpression[operator='+'] > Literal": checkLiteral,
    };
  },
};

export const eslint = new ESLint({
  cwd: process.cwd(),
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['src/**/*.js', 'src/**/*.jsx'],
      ignores: [
        'src/i18n/locales/**',
        'src/features/dev-admin/**',
        // Language names are endonyms, the same in every language
        'src/i18n/index.js',
        // Pieces of source code for the graphics card, and nothing a player
        // reads
        'src/features/station-3d/glsl.js',
        'src/features/station-3d/station-materials.js',
        // Validator reasons go to the console; the title screen shows a
        // translated message instead
        'src/game/state/cargo-stack-check.js',
        'src/game/state/save-migrations.js',
        'src/game/state/save-structure.js',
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
 * Source text that reads as words but is never shown, with why. An entry excuses
 * every hit on a line that contains it, so keep each one specific.
 */
const NOT_DISPLAY = new Set([
  // Asset paths, media queries, MIME types and canvas contexts
  '.webp`',
  '.bin`',
  '(max-width:',
  '(max-height:',
  "'text/html'",
  "getContext('2d')",
  // A CSS variable set from code
  "'--tutorial-height'",
  // Fetched to detect dev mode
  '`.dev?t=',
  // A CSS value set from code
  'touchAction = ',
  // A WebGL extension
  "extensions.has('KHR_parallel_shader_compile')",
  // Names an animation phase in a console error
  "phase = 'ship travel'",
]);

export const LOCK_RULES = new Set(['no-restricted-syntax', 'i18n/slash-glue']);

/**
 * Lock hits per file
 *
 * @param {string[]} [paths] - Files or directories to lint; all of src by default
 * @param {boolean} [detail] - Also log each hit's place and source line to the
 *   console
 */
export async function hits(paths = ['src'], detail = false) {
  const results = await eslint.lintFiles(paths);
  /** @type {Record<string, number>} */
  const counts = {};
  for (const result of results) {
    const lines = (result.source ?? '').split('\n');
    const found = result.messages.filter((m) => {
      if (!LOCK_RULES.has(m.ruleId ?? '')) return false;
      const line = lines[m.line - 1] ?? '';
      return ![...NOT_DISPLAY].some((s) => line.includes(s));
    });
    const file = result.filePath.slice(process.cwd().length + 1);
    if (found.length > 0) counts[file] = found.length;
    if (detail) {
      for (const m of found) {
        console.log(
          `${file}:${m.line}:${m.column} ${(lines[m.line - 1] ?? '').trim()}`
        );
      }
    }
  }
  return counts;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const detail = args.includes('--detail');
  const paths = args.filter((a) => a !== '--detail');
  const counts = await hits(paths.length ? paths : undefined, detail);
  for (const file of Object.keys(counts).sort()) {
    console.log(`  '${file}': ${counts[file]},`);
  }
}

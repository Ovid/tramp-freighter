/**
 * @fileoverview ESLint configuration: the project's own rules as well as the
 * shared presets. tests/unit/lint-locks.test.js checks that the locks it lists
 * still fire.
 */
import js from '@eslint/js';
import globals from 'globals';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import eslintConfigPrettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

// Each selector list is shared, because a narrower block's rule options
// replace a wider block's options instead of merging with them.
const GET_STATE_IN_UI = {
  selector:
    "CallExpression[callee.property.name='getState'][arguments.length=0]",
  message:
    'UI reads game state through useGameEvent or a one-shot getter, never getState().',
};
// requireState(), the state field, the managers and their capabilities all
// reach writable state; the receivers are the names UI gives the coordinator
const COORDINATOR_INTERNALS_IN_UI = {
  selector: [
    "CallExpression[callee.property.name='requireState']",
    "MemberExpression:matches([object.name='game'], [object.callee.name='useGame'], [object.property.name='game'])[property.name=/^(state|[A-Za-z]+Manager)$/]",
    "MemberExpression[property.name='capabilities']",
  ].join(', '),
  message:
    'UI reaches game state through getters, events and actions, never the state root, a manager or its capabilities. Check for a game with assertGameLoaded().',
};
const STATE_COPY_IN_UI = {
  selector:
    "CallExpression[callee.name='useState'] :matches(MemberExpression[object.name='game'], CallExpression[callee.name=/^use(In)?GameEvent$/])",
  message:
    'Never copy game state into useState. Read the getter during render; re-render on its event with useGameEvent/useGameEvents.',
};
const SAVE_GAME_IN_MANAGER = {
  selector: "CallExpression[callee.property.name='saveGame']",
  message:
    'Managers call this.capabilities.markDirty(); SaveLoadManager debounces the write.',
};
const SMALL_NUM_RUNS = {
  selector:
    "Property[key.name='numRuns'][value.type='Literal'][value.value<100]",
  message: 'Property tests run at least 100 iterations.',
};
const MATH_RANDOM = {
  object: 'Math',
  property: 'random',
  message: 'Use SeededRandom (src/game/utils/seeded-random.js).',
};
const DATE_NOW = {
  object: 'Date',
  property: 'now',
  message:
    'Game rules must not read the wall clock. Seeds and timestamps use now() from src/game/utils/clock.js.',
};
const PARENT_DYNAMIC_IMPORT = {
  // esquery ends a regex at the first /, so match the leading .. only.
  selector: 'ImportExpression[source.value=/^\\.\\./]',
  message: 'Use a path alias (@game, @components, ...).',
};
const EVENT_NAME_LITERAL = {
  // useGameEvents takes an array, so its literals sit inside the argument
  selector:
    "CallExpression[callee.property.name=/^(emit|subscribe|unsubscribe)$/][arguments.0.type=/^(Literal|TemplateLiteral)$/], CallExpression[callee.name='useGameEvent'][arguments.0.type=/^(Literal|TemplateLiteral)$/], CallExpression[callee.name='useGameEvents'] > ArrayExpression > :matches(Literal, TemplateLiteral)",
  message: 'Event names come from EVENT_NAMES (src/game/event-names.js).',
};
const PARENT_IMPORT = {
  group: ['../*'],
  message: 'Use a path alias (@game, @components, ...).',
};
// Each lock is a regex so the `@/` spelling of an alias (and `./` from files
// at the src root) cannot slip past it.
const GAME_DATA_IN_UI = {
  regex: '^(@/?|\\./)game/(data/star-data|data/npc-data|game-npcs)(\\.js)?$',
  message:
    'UI reads stars through useStarData and NPCs through the facade (getAllNPCs, getNPCsHere, getPostCreditsNPCs).',
};
const FEATURE_IN_HOOK = {
  regex: '^@/?features/',
  message:
    'Hooks sit below features; move the shared code into src/hooks or src/components.',
};
const UI_IN_GAME = {
  regex: '^@/?(components|features|hooks|context)/',
  message:
    'Game code sits below the UI; UI-only settings and helpers stay in the UI layers.',
};
const APP_IN_I18N = {
  regex: '^@/?(game|components|features|hooks|context)/',
  message:
    'Every layer reads its text from src/i18n, so it depends on none of them.',
};
const RENDER_IN_STATE = {
  regex: '^@/?game/render-config(\\.js)?$',
  message: 'Game state does not depend on how the map is drawn.',
};
const TO_FIXED_IN_UI = {
  selector: "CallExpression[callee.property.name='toFixed']",
  message:
    "toFixed always writes '.'. Show decimals through an ICU message: {n, number, ::.0}.",
};
const BARE_T_IN_JSX = {
  regex: '^(@/?|\\./)i18n(/index(\\.js)?)?$',
  importNames: ['t'],
  message:
    'Components call useT() from @hooks/useLocale.js; a bare t() does not re-render on a language switch.',
};
const T_AT_MODULE_SCOPE = {
  selector: "CallExpression[callee.name='t']:not(:function *)",
  message:
    't() at module scope runs once, at import, in whatever language is active then. Call it where the text is read.',
};
const NUMERIC_HOME =
  'Numeric values belong in a config module: src/game/constants/<domain>.js for game rules, render-config.js, save-format.js or src/components/ui-config.js for their layers; src/sound/recipes.js for sound; src/i18n/i18n-config.js for languages.';
const SRC_SYNTAX = [
  PARENT_DYNAMIC_IMPORT,
  EVENT_NAME_LITERAL,
  T_AT_MODULE_SCOPE,
  {
    // no-magic-numbers ignores `const X = 5`, so ban numeric declarators too.
    selector:
      "VariableDeclarator[init.type='Literal'][init.raw=/^(?!(0|1|2|100)$)[0-9]/]",
    message: NUMERIC_HOME,
  },
  {
    // `const X = -5` is a UnaryExpression, so the declarator selector misses it.
    // -1 stays allowed, matching no-magic-numbers.
    selector:
      "VariableDeclarator[init.type='UnaryExpression'][init.operator='-'][init.argument.type='Literal'][init.argument.raw!='1']",
    message: NUMERIC_HOME,
  },
  {
    // 100 is allowed for percent arithmetic, but as a bound or a default it
    // has a name.
    selector:
      ":matches(BinaryExpression[operator=/^([<>]=?|[!=]==?)$/], CallExpression[callee.object.name='Math'], AssignmentPattern, LogicalExpression[operator=/^(\\?\\?|\\|\\|)$/]) > Literal[raw='100']",
    message: NUMERIC_HOME,
  },
];
// Only a line that has to come first may precede the tag, and the comment must
// be in the file's own language: a stray one makes a browser drop a
// stylesheet's first rule.
const BLOCK_OVERVIEW = /^(?:#!.*\n)?\/\*\*[\s*]*@fileoverview[ \t]+[^\s*-]/;
const OVERVIEW_BY_EXTENSION = {
  html: /^(?:<!doctype html>\s*)?<!--\s*@fileoverview[ \t]+[^\s-]/i,
  sh: /^(?:#!.*\n)?#[ \t]*@fileoverview[ \t]+\S/,
};
const localPlugin = {
  rules: {
    fileoverview: {
      meta: {
        type: 'suggestion',
        schema: [],
        messages: {
          missing:
            'Open the file with a /** @fileoverview ... */ comment (# in shell, <!-- --> in HTML) saying what it is for.',
        },
      },
      create: (context) => ({
        Program() {
          const extension = context.filename.split('.').pop();
          const overview = OVERVIEW_BY_EXTENSION[extension] ?? BLOCK_OVERVIEW;
          if (overview.test(context.sourceCode.text)) return;
          context.report({ loc: { line: 1, column: 0 }, messageId: 'missing' });
        },
      }),
    },
  },
};
// Gives ESLint an empty program for a language it can't parse, so that rules
// can still read the text.
const textOnlyParser = {
  meta: { name: 'text-only' },
  parse(text) {
    const lines = text.split('\n');
    return {
      type: 'Program',
      sourceType: 'module',
      body: [],
      comments: [],
      tokens: [],
      range: [0, text.length],
      loc: {
        start: { line: 1, column: 0 },
        end: { line: lines.length, column: lines[lines.length - 1].length },
      },
    };
  },
};
const srcSyntax = (...extra) => ['error', ...SRC_SYNTAX, ...extra];

export default [
  {
    ignores: [
      'dist',
      'coverage',
      'node_modules',
      'vendor',
      '.worktrees',
      // Gitignored throwaway experiments, never shipped
      'scratch',
    ],
  },

  js.configs.recommended,

  {
    files: ['src/**/*.js', 'src/**/*.jsx'],
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'simple-import-sort': simpleImportSort,
      'jsx-a11y': jsxA11y,
    },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.es2021,
        // Version injected by Vite's define (shared-config.js)
        __APP_VERSION__: 'readonly',
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'react/jsx-uses-react': 'warn',
      'react/jsx-uses-vars': 'warn',
      'react/no-unknown-property': 'off',
      ...reactHooksPlugin.configs.recommended.rules,
      'no-var': 'error',
      'prefer-const': 'error',
      'no-restricted-properties': ['error', MATH_RANDOM],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-imports': ['error', { patterns: [PARENT_IMPORT] }],
      'no-restricted-syntax': srcSyntax(),
      'no-magic-numbers': ['error', { ignore: [0, 1, -1, 2, 100] }],
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            // Packages, excluding our aliases
            [
              '^(?!@(game|i18n|hooks|context|components|features|css)(/|$))@?\\w',
            ],
            ['^@/', '^@(game|hooks|i18n|context)(/|$)'],
            ['^@(components|features)(/|$)'],
            ['^\\.'],
            // Side-effect CSS last; side-effect imports keep their written order
            ['^\\u0000.*\\.css$', '\\.css$'],
          ],
        },
      ],
      'simple-import-sort/exports': 'error',
      ...jsxA11y.flatConfigs.recommended.rules,
      // The recommended set leaves this off; icon-only buttons need a label.
      // Options from the rule's docs: form fields are left to
      // label-has-associated-control, which understands <label>.
      'jsx-a11y/control-has-associated-label': [
        'error',
        {
          labelAttributes: ['label'],
          ignoreElements: [
            'audio',
            'canvas',
            'embed',
            'input',
            'textarea',
            'tr',
            'video',
          ],
          ignoreRoles: [
            'grid',
            'listbox',
            'menu',
            'menubar',
            'radiogroup',
            'row',
            'tablist',
            'toolbar',
            'tree',
            'treegrid',
          ],
          depth: 3,
        },
      ],
      // RotationSpeedSlider renders a labelled <input>
      'jsx-a11y/label-has-associated-control': [
        'error',
        { controlComponents: ['RotationSpeedSlider'] },
      ],
      // Safari drops list semantics under list-style: none unless role="list"
      'jsx-a11y/no-redundant-roles': [
        'error',
        { nav: ['navigation'], ul: ['list'], ol: ['list'] },
      ],
      // == stays allowed against null, which also matches undefined
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'react/jsx-key': 'error',
      'array-callback-return': 'error',
      'no-constant-binary-expression': 'error',
      'no-self-compare': 'error',
      'no-unmodified-loop-condition': 'error',
      'no-unreachable-loop': 'error',
      'no-promise-executor-return': 'error',
      'no-unused-expressions': 'error',
      'default-case-last': 'error',
      'prefer-object-has-own': 'error',
      'react/no-unstable-nested-components': 'error',
      'react/jsx-no-constructed-context-values': 'error',
      // Reassigning a parameter hides the caller's value; mutating its
      // properties stays allowed, because managers update state in place.
      'no-param-reassign': ['error', { props: false }],
      // `!!x` and `+x` hide a type conversion; Boolean(x) and Number(x) say it.
      'no-implicit-coercion': 'error',
      // A shadowed name makes a reader track which binding is meant.
      'no-shadow': 'error',
      // consistent-return stays off: its hits are useEffect bodies that
      // return a cleanup on one path only, which React expects.
    },
  },

  {
    files: [
      '*.js',
      '*.mjs',
      'scripts/*.js',
      'scripts/**/*.mjs',
      'vite.config.js',
      'vitest.config.js',
      'shared-config.js',
    ],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.es2021,
      },
    },
    rules: {
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },

  {
    files: ['scripts/stations/viewer/*.js'],
    languageOptions: { globals: { ...globals.browser } },
  },

  {
    files: [
      'src/features/**',
      'src/components/**',
      'src/hooks/**',
      'src/context/**',
      'src/App.jsx',
      'src/main.jsx',
    ],
    ignores: ['src/hooks/useGameEvent.js'],
    rules: {
      'no-restricted-syntax': srcSyntax(
        GET_STATE_IN_UI,
        COORDINATOR_INTERNALS_IN_UI,
        STATE_COPY_IN_UI,
        TO_FIXED_IN_UI
      ),
    },
  },
  {
    // The hook is the one UI file that may call getState(); every other UI
    // lock still applies to it
    files: ['src/hooks/useGameEvent.js'],
    rules: {
      'no-restricted-syntax': srcSyntax(
        COORDINATOR_INTERNALS_IN_UI,
        STATE_COPY_IN_UI,
        TO_FIXED_IN_UI
      ),
    },
  },
  {
    // Developer tools stay in English, with English decimals
    files: ['src/features/dev-admin/**'],
    rules: {
      'no-restricted-syntax': srcSyntax(
        GET_STATE_IN_UI,
        COORDINATOR_INTERNALS_IN_UI,
        STATE_COPY_IN_UI
      ),
    },
  },
  {
    files: [
      'src/features/**',
      'src/components/**',
      'src/context/**',
      'src/App.jsx',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PARENT_IMPORT, GAME_DATA_IN_UI] },
      ],
    },
  },
  {
    files: ['src/hooks/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PARENT_IMPORT, GAME_DATA_IN_UI, FEATURE_IN_HOOK] },
      ],
    },
  },
  {
    files: ['src/**/*.jsx'],
    ignores: ['src/main.jsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PARENT_IMPORT, GAME_DATA_IN_UI, BARE_T_IN_JSX] },
      ],
    },
  },
  {
    files: ['src/hooks/**/*.jsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            PARENT_IMPORT,
            GAME_DATA_IN_UI,
            FEATURE_IN_HOOK,
            BARE_T_IN_JSX,
          ],
        },
      ],
    },
  },
  {
    // The entry point wires game data to the app, so it keeps that import
    files: ['src/main.jsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PARENT_IMPORT, BARE_T_IN_JSX] },
      ],
    },
  },
  {
    files: ['src/game/state/managers/**'],
    ignores: ['src/game/state/managers/save-load.js'],
    rules: { 'no-restricted-syntax': srcSyntax(SAVE_GAME_IN_MANAGER) },
  },
  {
    files: ['src/game/**'],
    rules: { 'no-restricted-properties': ['error', MATH_RANDOM, DATE_NOW] },
  },
  {
    files: ['src/game/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PARENT_IMPORT, UI_IN_GAME] },
      ],
    },
  },
  {
    files: ['src/game/state/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PARENT_IMPORT, UI_IN_GAME, RENDER_IN_STATE] },
      ],
    },
  },
  {
    files: ['src/i18n/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PARENT_IMPORT, APP_IN_I18N] },
      ],
    },
  },
  {
    files: ['src/i18n/**/*.jsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            PARENT_IMPORT,
            APP_IN_I18N,
            BARE_T_IN_JSX,
            // Files here reach it by its neighbour's name too
            { ...BARE_T_IN_JSX, regex: '^\\./index(\\.js)?$' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/game/engine/scene.js'],
    rules: { 'no-restricted-properties': ['error', DATE_NOW] },
  },
  {
    files: [
      'src/game/constants/**',
      'src/game/render-config.js',
      'src/game/save-format.js',
      'src/components/ui-config.js',
      'src/game/data/**',
      'src/sound/recipes.js',
      'src/i18n/i18n-config.js',
    ],
    rules: {
      'no-magic-numbers': 'off',
      'no-restricted-syntax': [
        'error',
        PARENT_DYNAMIC_IMPORT,
        EVENT_NAME_LITERAL,
        T_AT_MODULE_SCOPE,
      ],
    },
  },
  {
    files: ['src/game/utils/dev-logger.js'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['src/game/utils/clock.js'],
    rules: { 'no-restricted-properties': ['error', MATH_RANDOM] },
  },

  {
    files: ['tests/**/*.js', 'tests/**/*.jsx', 'vitest.config.js'],
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
    },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals.node,
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        vi: 'readonly',
        test: 'readonly',
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'react/jsx-uses-react': 'warn',
      'react/jsx-uses-vars': 'warn',
      ...reactHooksPlugin.configs.recommended.rules,
      'no-var': 'error',
      'prefer-const': 'error',
      'no-restricted-syntax': ['error', SMALL_NUM_RUNS],
    },
  },

  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    ignores: ['tests/**'],
    plugins: { local: localPlugin },
    rules: { 'local/fileoverview': 'error' },
  },
  {
    files: [
      'src/**/*.d.ts',
      'src/**/*.css',
      'css/**/*.css',
      'scripts/**/*.sh',
      'index.html',
    ],
    languageOptions: { parser: textOnlyParser },
    plugins: { local: localPlugin },
    rules: { 'local/fileoverview': 'error' },
  },

  // Last, so it can turn off every formatting rule set before it
  eslintConfigPrettier,
];

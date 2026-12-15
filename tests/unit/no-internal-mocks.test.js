import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { aliases } from '../../shared-config.js';
import vitestConfig from '../../vitest.config.js';

// ponytail: counts parens without skipping strings; a ( or ) inside a
// string in a scene mock would cut the call short
export function callText(text, index) {
  let depth = 0;
  for (let i = text.indexOf('(', index); i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    if (text[i] === ')') depth -= 1;
    if (depth === 0) return text.slice(index, i + 1);
  }
  return text.slice(index);
}

// The spread must open the object the factory returns: `=> ({ ...` or, in a
// block body, `return { ...`. ponytail: any `return {` passes, so a nested
// function that returns the spread would too; parse the factory if that bites
export const spreadsOriginal = (call) =>
  /^vi\.(?:mock|doMock)\(\s*(['"])[^'"]+\1\s*,\s*async\s*\(\s*(\w+)\s*\)\s*=>\s*(?:\(\s*\{|\{[\s\S]*\breturn\s*\{)\s*\.\.\.\(\s*await\s+\2\s*\(\s*\)\s*\)/.test(
    call
  );

const EXTENSIONS = ['', '.js', '.jsx'];

// Vite matches a string alias only when the import equals it or continues
// with a slash, so '@' does not swallow '@game/...' or '@testing-library/...'.
// Vite reads a leading / as the project root first, and as a filesystem path
// only when the root holds no such file
function basePaths(target, fromFile) {
  if (target.startsWith('/')) return [join(process.cwd(), target), target];
  if (target.startsWith('.')) return [resolve(dirname(fromFile), target)];
  const alias = aliases.find(
    ({ find }) => target === find || target.startsWith(`${find}/`)
  );
  return alias ? [alias.replacement + target.slice(alias.find.length)] : null;
}

export function resolveTarget(target, fromFile) {
  const bases = basePaths(target, fromFile);
  if (bases === null) return { kind: 'package' };
  const file = bases
    .flatMap((base) => EXTENSIONS.map((ext) => base + ext))
    .find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return { kind: 'missing' };
  const path = relative(process.cwd(), file);
  return path.startsWith('src/')
    ? { kind: 'internal', path }
    : { kind: 'other' };
}

// Strings are matched first and kept, so a // or /* inside one is not a
// comment. ponytail: a quote inside a regex literal can still open a false
// string: a ' or " to the end of its line, a backtick across lines, which can
// put a later /* outside any string and blank real code. mockProblems flags a
// blanked mock unless its line looks like a comment; a real tokenizer if that
// bites
const withoutComments = (text) =>
  text.replace(
    /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
    (c) => (c.startsWith('/') ? c.replace(/[^\n]/g, ' ') : c)
  );

/**
 * Every vi.mock / vi.doMock call: `target` is its path, `index` where it
 * starts. A literal that does not end the argument, as in 'a' + 'b', is no path
 */
export function mockCalls(text) {
  return [
    ...withoutComments(text).matchAll(
      /\bvi\.(?:mock|doMock)\(\s*(?:(['"])([^'"\n]+)\1(?=\s*[,)]))?/g
    ),
  ].map((m) => ({ target: m[2] ?? null, index: m.index }));
}

const SCENE = 'src/game/engine/scene.js';
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

/** The src/ modules a test file mocks, and the mocks the lock cannot accept */
export function mockProblems(text, file) {
  const internal = new Set();
  const problems = [];
  const calls = mockCalls(text);
  const kept = new Set(calls.map((c) => c.index));
  // A mock the stripping dropped is real code unless its own line shows the
  // comment: a // before it, or a line that opens with /* or *
  for (const { index } of text.matchAll(/\bvi\.(?:mock|doMock)\(/g)) {
    const before = text.slice(text.lastIndexOf('\n', index) + 1, index);
    if (kept.has(index) || before.includes('//') || /^\s*\/?\*/.test(before))
      continue;
    problems.push(
      `${file}:${lineAt(text, index)}: vi.mock reads as a comment; reword the code around it`
    );
  }
  for (const { target, index } of calls) {
    const at = `${file}:${lineAt(text, index)}`;
    if (target === null) {
      problems.push(
        `${at}: mock path is not a string literal; use one so this lock can check it`
      );
      continue;
    }
    const resolved = resolveTarget(target, file);
    if (resolved.kind === 'missing')
      problems.push(`${at}: '${target}' resolves to no file`);
    else if (resolved.kind === 'internal' && resolved.path === SCENE) {
      if (!spreadsOriginal(callText(withoutComments(text), index)))
        problems.push(`${at}: scene mock must spread importOriginal()`);
    } else if (resolved.kind === 'internal') internal.add(resolved.path);
  }
  return { internal: [...internal], problems };
}

// The fixtures from this file's first top-level describe up to SELF are mock
// calls on purpose. Blanking only them keeps line numbers and still scans the
// imports and helpers above them, where a hoisted vi.mock would usually sit.
// A missing marker throws, so a rename cannot silently blank the whole file
function blankFixtures(text) {
  const start = text.indexOf('\ndescribe(');
  const end = text.indexOf('\nconst SELF');
  if (start < 0 || end < start)
    throw new Error('no-internal-mocks: fixture marker not found');
  return (
    text.slice(0, start) +
    text.slice(start, end).replace(/[^\n]/g, ' ') +
    text.slice(end)
  );
}

describe('mockCalls', () => {
  it('returns the path of a vi.mock and a vi.doMock', () => {
    const text = [
      "vi.mock('../../src/a.js', () => ({}));",
      "vi.doMock('@game/b', () => ({}));",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual([
      '../../src/a.js',
      '@game/b',
    ]);
  });

  it('gives null for a path that is not a string literal', () => {
    const text = [
      'vi.mock(path, () => ({}));',
      'vi.mock(`../../src/${name}`);',
      "vi.mock(import('../../src/a.js'), () => ({}));",
      "vi.mock('@hook' + 's/useGameEvent', () => ({}));",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual([
      null,
      null,
      null,
      null,
    ]);
  });

  it('ignores mocks inside comments', () => {
    const text = [
      '// avoids undoing module-level vi.mock() calls',
      '/* vi.mock(x) */',
      "vi.mock('three');",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual(['three']);
  });

  it('does not read comment markers inside strings', () => {
    const text = [
      "const glob = 'src/*.js';",
      "const url = 'https://example.test';",
      "vi.mock('../../src/a.js');",
      "const end = '*/';",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual(['../../src/a.js']);
  });
});

const FROM = 'tests/unit/x.test.js';

describe('resolveTarget', () => {
  it('resolves a relative path, adding .js', () => {
    expect(resolveTarget('../../src/game/engine/scene', FROM)).toEqual({
      kind: 'internal',
      path: 'src/game/engine/scene.js',
    });
  });

  it('resolves an alias through the Vite alias map, adding .jsx', () => {
    expect(resolveTarget('@features/danger/CombatPanel', FROM)).toEqual({
      kind: 'internal',
      path: 'src/features/danger/CombatPanel.jsx',
    });
  });

  it('resolves the bare @ alias', () => {
    expect(resolveTarget('@/game/constants', FROM)).toEqual({
      kind: 'internal',
      path: 'src/game/constants.js',
    });
  });

  it('skips packages, scoped or not', () => {
    expect(resolveTarget('three', FROM)).toEqual({ kind: 'package' });
    expect(resolveTarget('node:child_process', FROM)).toEqual({
      kind: 'package',
    });
    expect(resolveTarget('@testing-library/react', FROM)).toEqual({
      kind: 'package',
    });
  });

  it('reports a path that resolves to no file', () => {
    expect(resolveTarget('../../src/no-such-module', FROM)).toEqual({
      kind: 'missing',
    });
  });

  it('resolves a root-relative path against the project root', () => {
    expect(resolveTarget('/src/game/constants', FROM)).toEqual({
      kind: 'internal',
      path: 'src/game/constants.js',
    });
  });

  it('falls back to a filesystem path when the root has no such file', () => {
    expect(
      resolveTarget(join(process.cwd(), 'src/game/constants'), FROM)
    ).toEqual({ kind: 'internal', path: 'src/game/constants.js' });
  });

  it('leaves a file outside src alone', () => {
    expect(resolveTarget('../test-utils', FROM)).toEqual({ kind: 'other' });
  });
});

describe('spreadsOriginal', () => {
  const scene = "'../../src/game/engine/scene'";

  it('accepts a factory that spreads its importOriginal', () => {
    const text = `vi.mock(${scene}, async (importOriginal) => ({
  ...(await importOriginal()),
  initScene: vi.fn(),
}));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(true);
  });

  it('rejects a factory that does not spread the real module', () => {
    const text = `vi.mock(${scene}, () => ({ initScene: vi.fn() }));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(false);
  });

  it('rejects a scene mock with no factory', () => {
    expect(spreadsOriginal(callText(`vi.mock(${scene});`, 0))).toBe(false);
  });

  it('rejects a spread of something other than its own parameter', () => {
    const text = `vi.mock(${scene}, async (orig) => ({
  ...(await importOriginal()),
}));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(false);
  });

  it('accepts a block body that returns the spread', () => {
    const text = `vi.mock(${scene}, async (importOriginal) => {
  const initScene = vi.fn();
  return {
    ...(await importOriginal()),
    initScene,
  };
});`;
    expect(spreadsOriginal(callText(text, 0))).toBe(true);
  });

  it('rejects a spread the factory does not return', () => {
    const text = `vi.mock(${scene}, async (importOriginal) => {
  const unused = { ...(await importOriginal()) };
  return { initScene: vi.fn() };
});`;
    expect(spreadsOriginal(callText(text, 0))).toBe(false);
  });
});

describe('mockProblems', () => {
  it('rejects a scene mock whose spread is commented out', () => {
    const text = `vi.mock('../../src/game/engine/scene', async (importOriginal) => ({
  // ...(await importOriginal()),
  initScene: vi.fn(),
}));`;
    expect(mockProblems(text, FROM).problems).toEqual([
      `${FROM}:1: scene mock must spread importOriginal()`,
    ]);
  });

  it('lists internal targets and reports what the lock cannot accept', () => {
    const text = [
      "vi.mock('../../src/hooks/useGameEvent.js', () => ({}));",
      "vi.mock('@hooks/useGameEvent', () => ({}));",
      "vi.mock('three');",
      "vi.mock('../../src/game/engine/scene', () => ({}));",
      "vi.mock('../../src/nope');",
      'vi.mock(name);',
    ].join('\n');
    const { internal, problems } = mockProblems(text, FROM);
    expect(internal).toEqual(['src/hooks/useGameEvent.js']);
    expect(problems.map((p) => p.split(': ')[1])).toEqual([
      'scene mock must spread importOriginal()',
      "'../../src/nope' resolves to no file",
      'mock path is not a string literal; use one so this lock can check it',
    ]);
  });

  // The backtick in the regex opens a false template that swallows the real
  // one's opening backtick, so its /* reads as a comment over the mock
  it('reports a mock the comment stripping hid', () => {
    const text = [
      'const re = /`/;',
      'const s = `/*`;',
      "vi.mock('../../src/game/constants.js');",
      'const t = `*/`;',
    ].join('\n');
    expect(mockProblems(text, FROM).problems).toEqual([
      `${FROM}:3: vi.mock reads as a comment; reword the code around it`,
    ]);
  });

  // The /* inside the regex reads as a comment that runs to the next */,
  // over a mock in the middle of its line
  it('reports a hidden mock that does not start its line', () => {
    const text = [
      'const re = /src\\/*/;',
      "beforeEach(() => vi.doMock('../../src/game/constants.js'));",
      '/** a later doc comment */',
    ].join('\n');
    expect(mockProblems(text, FROM).problems).toEqual([
      `${FROM}:2: vi.mock reads as a comment; reword the code around it`,
    ]);
  });

  it('accepts mocks in real comments', () => {
    const text = [
      '// avoids undoing vi.mock() calls',
      '/* vi.mock(x) */',
      '/**',
      ' * vi.doMock(y)',
      ' */',
    ].join('\n');
    expect(mockProblems(text, FROM).problems).toEqual([]);
  });
});

describe('blankFixtures', () => {
  it('blanks only from the first describe to SELF', () => {
    const text = [
      "vi.mock('../../src/game/constants.js');",
      'describe(',
      "vi.mock('fixture');",
      'const SELF',
    ].join('\n');
    const lines = blankFixtures(text).split('\n');
    expect(lines).toHaveLength(4);
    expect(mockCalls(blankFixtures(text)).map((c) => c.target)).toEqual([
      '../../src/game/constants.js',
    ]);
  });

  it('throws when a marker is missing', () => {
    expect(() => blankFixtures('\nconst SELF')).toThrow(/marker/);
    expect(() => blankFixtures('\ndescribe(')).toThrow(/marker/);
  });
});

const SELF = 'tests/unit/no-internal-mocks.test.js';

const testFiles = () =>
  ['tests']
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f)))
    )
    .filter((f) => /\.jsx?$/.test(f));

const scanText = (f) => {
  const text = readFileSync(f, 'utf8');
  return f === SELF ? blankFixtures(text) : text;
};

const scanned = () =>
  Object.fromEntries(testFiles().map((f) => [f, mockProblems(scanText(f), f)]));

// The mock that hid a dropped subscription in 440172a8: it hides exactly the
// wiring a panel test exists to check
const FORBIDDEN = 'src/hooks/useGameEvent.js';

/**
 * Test files that mocked our own modules before this lock, and the targets
 * each may still mock. Converting a file removes its targets here and lowers
 * LEGACY_TARGET_COUNT. Never add an entry: render with a real game instead.
 */
const LEGACY = {
  'tests/integration/app-encounter-resolution-paths.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-encounter-restore.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-endgame-flow.integration.test.jsx': [
    'src/features/endgame/Epilogue.jsx',
    'src/features/endgame/PavonisRun.jsx',
    'src/features/endgame/PostCreditsStation.jsx',
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-load-game.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-narrative-and-system.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-non-pirate-encounters.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-notifications.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-open-encounter-safety-net.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/app-pirate-flee.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/boot-failure-screen.integration.test.jsx': [
    'src/game/state/game-coordinator.js',
    'src/game/utils/dev-mode.js',
  ],
  'tests/integration/encounter-buffering.integration.test.jsx': [
    'src/features/navigation/SystemPanel.jsx',
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/encounter-resolution.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/mobile-provider-wiring.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/observability-safety-net.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/starmap-frame-error.integration.test.jsx': [
    'src/context/MobileContext.jsx',
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/starmap-remount-safety-net.integration.test.jsx': [
    'src/context/MobileContext.jsx',
    'src/game/engine/game-animation.js',
  ],
  'tests/integration/starmap-unmount-resets-star-caches.integration.test.jsx': [
    'src/context/MobileContext.jsx',
    'src/game/engine/game-animation.js',
    'src/game/engine/stars.js',
  ],
  'tests/integration/system-panel-a11y.integration.test.jsx': [
    'src/context/NotificationContext.jsx',
  ],
  'tests/integration/two-step-encounter-flow.integration.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/property/app-view-modes.property.test.jsx': [
    'src/game/engine/game-animation.js',
  ],
  'tests/property/camera-controls.property.test.jsx': [
    'src/features/achievements/AchievementsModal.jsx',
    'src/features/instructions/InstructionsModal.jsx',
  ],
  'tests/property/starmap-resource-cleanup.property.test.jsx': [
    'src/context/MobileContext.jsx',
    'src/game/engine/game-animation.js',
  ],
  'tests/property/starmap-scene-initialization.property.test.jsx': [
    'src/context/MobileContext.jsx',
    'src/game/engine/game-animation.js',
  ],
  'tests/unit/MissionCompleteNotifier.test.jsx': [
    'src/context/NotificationContext.jsx',
  ],
  'tests/unit/achievements-list.test.jsx': [
    'src/game/data/achievements-data.js',
  ],
  'tests/unit/apply-encounter-outcome.test.js': [
    'src/game/utils/dev-logger.js',
  ],
  'tests/unit/base-manager-seeded-random-gaps.test.js': [
    'src/game/utils/dev-mode.js',
  ],
  'tests/unit/base-manager.test.js': ['src/game/utils/dev-mode.js'],
  'tests/unit/camera-controls-mobile-switch.test.jsx': [
    'src/components/CustomSelect.jsx',
    'src/features/achievements/AchievementsModal.jsx',
    'src/features/instructions/InstructionsModal.jsx',
    'src/features/navigation/MobileCameraToolbar.jsx',
    'src/hooks/useClickOutside.js',
  ],
  'tests/unit/cargo-manifest-panel.test.jsx': ['src/hooks/useStarData.js'],
  'tests/unit/dev-logger.test.js': ['src/game/utils/dev-mode.js'],
  'tests/unit/encounter-orchestration-display-failure.test.jsx': [
    'src/hooks/encounter-outcome-display.js',
  ],
  'tests/unit/end-credits.test.jsx': ['src/context/GameContext.jsx'],
  'tests/unit/epilogue-credits-phase.test.jsx': [
    'src/context/GameContext.jsx',
    'src/hooks/useGameAction.js',
  ],
  'tests/unit/error-screens-styling.test.jsx': [
    'src/game/state/game-coordinator.js',
    'src/game/utils/dev-mode.js',
  ],
  'tests/unit/event-emission.test.js': ['src/game/utils/dev-logger.js'],
  'tests/unit/game-constants.test.js': ['src/game/utils/dev-logger.js'],
  'tests/unit/game-missions.test.js': ['src/game/utils/dev-logger.js'],
  'tests/unit/game-npc.test.js': ['src/game/utils/dev-logger.js'],
  'tests/unit/game-ship.test.js': ['src/game/utils/dev-logger.js'],
  'tests/unit/hud-mobile-switch.test.jsx': [
    'src/features/hud/ActiveMissions.jsx',
    'src/features/hud/DateDisplay.jsx',
    'src/features/hud/LocationDisplay.jsx',
    'src/features/hud/MobileHUD.jsx',
    'src/features/hud/QuickAccessButtons.jsx',
    'src/features/hud/ResourceBar.jsx',
    'src/features/hud/ShipStatus.jsx',
  ],
  'tests/unit/migration-version-bump.test.js': ['src/game/save-format.js'],
  'tests/unit/mobile-hud.test.jsx': [
    'src/features/hud/ActiveMissions.jsx',
    'src/features/hud/DateDisplay.jsx',
    'src/features/hud/LocationDisplay.jsx',
    'src/features/hud/QuickAccessButtons.jsx',
    'src/features/hud/ResourceBar.jsx',
    'src/features/hud/ShipStatus.jsx',
  ],
  'tests/unit/narrative-event-panel.test.jsx': [
    'src/context/GameContext.jsx',
    'src/context/NotificationContext.jsx',
  ],
  'tests/unit/notification-container.test.jsx': [
    'src/context/NotificationContext.jsx',
  ],
  'tests/unit/pavonis-run.test.jsx': [
    'src/components/Button.jsx',
    'src/context/GameContext.jsx',
  ],
  'tests/unit/scene-init-failure.test.jsx': ['src/game/engine/stars.js'],
  'tests/unit/settings-panel.test.jsx': [
    'src/features/achievements/AchievementsModal.jsx',
    'src/features/instructions/InstructionsModal.jsx',
  ],
  'tests/unit/star-finder-sort-order.test.jsx': [
    'src/features/achievements/AchievementsModal.jsx',
    'src/features/instructions/InstructionsModal.jsx',
    'src/hooks/useStarData.js',
  ],
  'tests/unit/star-finder-systems.test.jsx': [
    'src/features/achievements/AchievementsModal.jsx',
    'src/features/instructions/InstructionsModal.jsx',
  ],
  'tests/unit/starmap-drag-click.test.jsx': [
    'src/context/MobileContext.jsx',
    'src/game/engine/game-animation.js',
    'src/game/engine/starmap-math.js',
    'src/game/engine/wormholes.js',
  ],
  'tests/unit/starmap-input-lock.test.jsx': [
    'src/context/MobileContext.jsx',
    'src/game/engine/game-animation.js',
    'src/game/engine/interaction.js',
    'src/game/engine/starmap-math.js',
    'src/game/engine/wormholes.js',
  ],
  'tests/unit/wormhole-graph-coverage.test.js': [
    'src/game/data/star-data.js',
    'src/game/data/wormhole-data.js',
  ],
  'tests/unit/wormhole-graph.test.js': [
    'src/game/data/star-data.js',
    'src/game/data/wormhole-data.js',
  ],
};

/**
 * Never raise this: convert the test instead. It catches net growth only; a
 * change that drops one target and adds another keeps the count.
 */
const LEGACY_TARGET_COUNT = 98;

const HOW =
  'Render with createRealGame() (tests/test-utils.js) and createWrapper() ' +
  '(tests/react-test-utils.jsx); to force one answer, vi.spyOn the real game. ' +
  'Do not add to LEGACY or raise LEGACY_TARGET_COUNT.';

describe('no internal mocks', () => {
  const found = scanned();

  it('every mock path resolves and the scene mock spreads the real module', () => {
    expect(Object.values(found).flatMap((r) => r.problems)).toEqual([]);
  });

  it('mocks only what LEGACY allows', () => {
    const unclassified = Object.entries(found).flatMap(([f, { internal }]) =>
      internal
        .filter((t) => !(LEGACY[f] ?? []).includes(t))
        .map((t) => `${f} mocks ${t}`)
    );
    const stale = Object.entries(LEGACY).flatMap(([f, targets]) =>
      targets
        .filter((t) => !(found[f]?.internal ?? []).includes(t))
        .map((t) => `${f} no longer mocks ${t}: remove it from LEGACY`)
    );
    expect({ unclassified, stale }, HOW).toEqual({
      unclassified: [],
      stale: [],
    });
  });

  it('LEGACY never allows the useGameEvent mock', () => {
    expect(
      Object.entries(LEGACY)
        .filter(([, targets]) => targets.includes(FORBIDDEN))
        .map(([f]) => f)
    ).toEqual([]);
  });

  // A test file Vitest runs but this lock never reads could mock anything
  it('Vitest runs only test files this lock scans', () => {
    expect(vitestConfig.test?.include).toEqual(['tests/**/*.test.{js,jsx}']);
  });

  it('scans its own file outside the fixtures', () => {
    expect(found[SELF]).toEqual({ internal: [], problems: [] });
  });

  it('LEGACY matches LEGACY_TARGET_COUNT', () => {
    expect(Object.values(LEGACY).flat().length, HOW).toBe(LEGACY_TARGET_COUNT);
  });
});

# Rules into code

Turn written rules in CLAUDE.md, DEVELOPMENT.md and AGENTS.md into checks
that fail `make all`, and stop existing checks from quietly switching off.

## Background

The 2026-12-06 architecture review found two breaches of written rules:

- **F-14:** an action gated only in the UI, against "gate a game action in its
  manager method".
- **F-16:** game state copied into React `useState`, against the Bridge Pattern
  rule.

Rules that ESLint enforces, such as "UI code can't call `game.getState()`",
have not come back. This work moves more rules into that category.

## Kinds of lock

1. **ESLint rules**, for anything visible in the code's structure: calls,
   imports, arguments.
2. **`tests/unit/source-rule-locks.test.js`**, which scans source text for
   what ESLint can't see: comments, JSDoc types and property-test tags. It
   follows the precedent of `css-global-stylesheets.test.js`. It runs under
   `npm test` and `make all` and needs no new dependency.
3. **Behaviour tests**, for rules that need the game running.

## 1. Lint-config regression test

The header of `eslint.config.mjs` warns that a narrower `files` block replaces
a wider block's rule options instead of merging with them. A new block could
switch off a lock with no error anywhere.

Rename `tests/unit/layer-import-locks.test.js` to `tests/unit/lint-locks.test.js`
and extend it. It already lints snippets with the real config through
`eslint.lintText`. For each `no-restricted-syntax` and `no-restricted-properties`
lock, add a snippet that must fail and one that must pass, at paths inside and
outside the lock's scope. Filter messages by `ruleId`, as the existing helper
does, so an unrelated error can't make a case pass.

| Lock | Must fail at | Must pass at |
|---|---|---|
| `getState()` in UI | `src/features/x/X.jsx`, `src/components/X.jsx`, `src/hooks/useX.js`, `src/context/X.jsx`, `src/App.jsx`, `src/main.jsx` | `src/hooks/useGameEvent.js` |
| `saveGame()` in managers | `src/game/state/managers/x.js` | `src/game/state/managers/save-load.js` |
| `Math.random` | `src/game/x.js`, `src/features/x/X.jsx` | `src/game/engine/scene.js` |
| `Date.now` | `src/game/x.js` | `src/game/utils/clock.js` |
| Numeric declarators | `src/game/x.js` | `src/game/constants.js` |
| `numRuns` below 100 | `tests/property/x.property.test.js` | — |
| Dynamic `../` import | `src/x.js` | — |

Every new lint lock in this spec gets a case in the same file.

## 2. `useState` copy lock

### Lint rule

Add to the UI block of `eslint.config.mjs`, beside `GET_STATE_IN_UI`, with the
same files:

```js
const STATE_COPY_IN_UI = {
  selector:
    "CallExpression[callee.name='useState'] :matches(MemberExpression[object.name='game'], CallExpression[callee.name='useGameEvent'])",
  message:
    'Never copy game state into useState. Read the getter during render; re-render on its event with useGameEvent/useGameEvents.',
};
```

It catches `useState(game.x())`, `useState(() => game.x())` and
`useState(useGameEvent(…))`. It does not catch `const v = game.x(); useState(v)`,
which needs variable tracking; review still covers that.
`react-hooks/set-state-in-effect` already blocks `useEffect(() => setX(game.x()))`.

### TitleScreen fix

`TitleScreen.jsx:30-33` copies `hasSavedGame()` and `getLoadError()` into
state, and `handleContinue` re-syncs them after a failed load.

- Add `LOAD_FAILED: 'loadFailed'` to `src/game/event-names.js`.
- `SaveLoadManager.loadGame` emits it with `{ message }` on each path that
  returns `null`: corrupt data, validation refusal, unexpected failure, and
  no save at all. `message` is what `getLoadError()` then returns, so it is
  `null` when there was no save. The no-save emit matters: a Continue clicked
  after the save was deleted must re-render the screen, or the button stays
  and does nothing.
- Add `loadFailed: {message: string|null}` to `DirectEventPayloads` in
  `src/hooks/useGameEvent.js`.
- `TitleScreen` calls `useGameEvents([EVENT_NAMES.LOAD_FAILED])` and reads
  `game.hasSavedGame()` and `game.getLoadError()` during render. Both
  `useState` copies and the re-sync lines go.

**Tests.** Red step: a unit test that `loadGame` emits `LOAD_FAILED` on each
failure path. An integration test renders TitleScreen with a corrupt save,
clicks Continue, and expects the error and no Continue button. A second
deletes the save after mount, clicks Continue, and expects no Continue button
and no error. Both pass on today's code too; they guard the refactor.

## Rule: a check agrees with its action

Panels enable and disable a button using the game's check (`validate*` or
`can*`), so the check must say yes exactly when its action would succeed. Each
action calls its own check first, and
`tests/property/check-matches-action.property.test.js` pins every check on
`GameCoordinator` to its action, unless it is listed as exempt with a reason.

## 3. Action-gate completeness

`tests/property/check-matches-action.property.test.js` pins 16 checks to their
actions, but checks join it by hand.

### Completeness test

Add a test to that file. It lists every method on `GameCoordinator.prototype`
whose name is `validate` or `can` followed by a capital letter (`/^(validate|can)[A-Z]/`), so `cannibalizeSystem` is not counted. Each must appear in the file as
`game.<name>(` or sit in an `EXEMPT` map with a reason. A new, unpinned check
fails the suite.

Exempt:

- `validateAndGetNPCData`: a lookup, not a gate.
- `canStartQuestStage`: asks about one stage's requirements. `canAdvanceQuest`
  is the `advanceQuest` gate; it calls `canStartQuestStage` and is pinned.

### New property cases

Each asserts that the check refuses exactly when the action refuses, in the
check's own return shape (`{ valid }`, `{ available }` or a boolean).

| Check | Action |
|---|---|
| `validateRefuel` | `refuel` |
| `validateCombatChoice` | `chooseEncounterOption` (open combat) |
| `canRequestFavor` (`loan`) | `requestLoan` |
| `canRequestFavor` (`storage`) | `storeCargo` |
| `canGetFreeRepair` | `applyFreeRepair` |
| `canGetTip` | `takeTip` |
| `canContributeSupply` | `contributeSupply` |
| `canAdvanceQuest` (new) | `advanceQuest` |
| `canOfferColeFavor` | `resolveColeFavor` (accept, via `DebtManager.acceptFavor`) |

### Gate fixes

Two checks gate only their caller:

- **`QuestManager.advanceQuest`** checks nothing, so a caller other than the
  dialogue can skip a stage's requirements. It can also leave a stage whose
  objectives are unmet, and that stage's rewards can then never be claimed,
  because `claimStageRewards` pays only the current stage. The dialogue's
  gate has two parts: the current stage's rewards are claimed
  (`hasClaimedStageRewards`, which needs the objectives met), and
  `canStartQuestStage` for the next stage. Move that gate into a new
  `QuestManager.canAdvanceQuest(questId)` and make `advanceQuest` refuse with
  `{ success: false, reason }` when it fails. Leave `canStartStage` as it is:
  other callers use it to ask about one stage's requirements. The victory
  stage has no stage definition, so `advanceQuest` refuses past the last
  defined stage. Winning is `meta.victory`, set by the Pavonis Run, and
  nothing else (ADR 0016). Delete the `completedDay` setter in `advanceQuest`.
  Keep its `completedDay != null` guard and the `QuestState` field: a save
  from before this change can carry the field, and the guard keeps that
  quest closed. Delete `isQuestComplete` if nothing but tests reads it;
  otherwise make it read `meta.victory`.
- **`DebtManager.acceptFavor`** does not recheck `canOfferColeFavor`'s rule
  that the destination is not the current system (F-5 in the 2026-12-12
  report). Make it refuse when that rule fails.

## 4. Text locks and the event-name lint

### Event-name literals (ESLint)

Add as a named `EVENT_NAME_LITERAL` const to `SRC_SYNTAX`, and to the block
for the config modules and `src/game/data/**`, which replaces `SRC_SYNTAX`
with its own list. Together they cover all of `src/`:

```js
{
  selector:
    "CallExpression[callee.property.name=/^(emit|subscribe|unsubscribe)$/][arguments.0.type=/^(Literal|TemplateLiteral)$/], CallExpression[callee.name='useGameEvent'][arguments.0.type=/^(Literal|TemplateLiteral)$/], CallExpression[callee.name='useGameEvents'] > ArrayExpression > :matches(Literal, TemplateLiteral)",
  message: 'Event names come from EVENT_NAMES (src/game/event-names.js).',
}
```

`useGameEvents` takes an array, so its literals sit inside the first
argument, not in it. Template literals are a separate node type and need
their own match. `lint-locks.test.js` gets a must-fail case for each form:
`emit('x')`, `` emit(`x`) ``, `useGameEvent('x')` and `useGameEvents(['x'])`,
plus `emit('x')` at `src/game/data/x.js`.

### `tests/unit/source-rule-locks.test.js`

One `it` per lock. A failure lists `file:line` for every hit. Each scanner is a
pure function, tested first on an inline bad string (the red step), then run
over the repository.

1. **No hook-rule suppressions.** In `src/**`, fail on any `eslint-disable*`
   comment that names `react-hooks/` or names no rule. A bare disable switches
   off the hook rules too.
2. **No task numbers in comments.** In `src/**`, `tests/**` and `css/**`, fail
   on `/\btask\s*#?\d+/i` inside a comment. Fix any existing hits in `tests/`.
3. **No `any` in types.** In JSDoc, fail on `any` inside `{…}` after `@type`,
   `@param`, `@returns`, `@typedef` or `@property`. In `.d.ts` files, fail on
   `: any`. JSDoc's `{*}` and `{?}` mean `any` too, so they fail as well.
   String literals such as `'any'` (`game-events.js:18`) pass. The lock
   fires seven times today. Five are `@param {...*} args` on logging helpers
   that only forward to `console` (`dev-logger.js:13,26`,
   `base-manager.js:56,64,72`); they become `{...unknown}`. Fix the other two:

   - The cast at `useGameEvent.js:59`: a double cast through `unknown` to a
     named `@template` typedef.
   - `type Callback = (...args: any[]) => any` at `globals.d.ts:5`, used by
     43 `{Callback}` annotations in 31 files. Neither `unknown[]` nor
     `never[]` parameters type-check against every handler under
     `strictFunctionTypes`. Use a bivariant alias instead:
     `type Callback = { bivarianceHack(...args: unknown[]): unknown }['bivarianceHack'];`
     Method syntax is checked bivariantly, so every handler still fits, and
     the `unknown` return can't be misused. A comment beside it says why.
     The alias exposes one mismatch: `App.jsx:126` defaults
     `selectStarById` to `() => {}` where the real type takes a system id.
     Type that `useState` default as `StarmapApi`, and give
     `onStarmapMethodsReady` at `StarMapCanvas.jsx:63` the real signature
     `(methods: StarmapApi) => void`, so the methods reach
     `setStarmapMethods` typed instead of as `unknown`.

   The lock starts with no exceptions. The bivariant alias still leaves
   callback arguments unchecked. Replacing `{Callback}` with real signatures
   is in the backlog.
4. **Property-test tags resolve.** Every file in `tests/property/` has at least
   one tag, and every tag line resolves. Two forms are accepted:

   - **Spec form**, for rules in a `.kiro/specs/` spec:

     ```
     Feature: <folder>, Property <N>: <Title>
     Validates: Requirements <x.y>[, <x.y>…]
     ```

     `.kiro/specs/<folder>/design.md` must contain `Property <N>: <Title>`
     with the same title, case included. `requirements.md` must contain `### Requirement <x>`
     with at least `y` acceptance criteria.

   - **Plan form**, for rules in a `docs/plans/` design:

     ```
     Validates: docs/plans/<file>.md#<heading-slug>
     ```

     The file must exist and contain a heading with that GitHub-style slug.

### Retag

Today 46 of 112 property-test files carry the full tag. 66 fall short, and 11
have no tag at all. Retag each:

- Use the spec form when a `.kiro` spec states the rule the test checks.
- Use the plan form otherwise. Features with no `.kiro` folder (`fuel`,
  `navigation`, `single-source`, `npc-services`, `ship-effects`,
  `npc-cargo-storage-picker`, `black-market-fence`) move to the plan form.
- When no design states the rule, add a short heading stating it to the
  closest feature design, then tag the test to it.
- The dynamic-economy tags are one number behind `design.md`. Fix all three:
  `hud-condition-bar-display` becomes Property 30 (`design.md:929`),
  `hud-condition-bar-reactivity` becomes 31 (`:935`), and
  `hud-condition-bar-visual-distinction` becomes 32 (`:941`). `tasks.md`
  drifts further than the tests: it has no "Daily Price Recalculation"
  (design Property 2), so it is one behind from Property 2 on, and it lists
  the repair properties in a different order. Renumber every property in
  `tasks.md` by matching its title to `design.md`, not by shifting a range;
  a range shift leaves two entries called Property 33.
- Four npc-foundation tags differ from `design.md` only in case. Retag
  `npc-save-load-preservation`, `dialogue-dynamic-text`, `timestamp-updates`
  and `numbered-choice-list` with the design's exact titles.

## 5. Docs

Once a rule has a check, its line becomes a short pointer to that check. The
reason lives in the lint message or the test name.

- **CLAUDE.md:** mark "Never copy game state into `useState`" as lint. Point
  the gate rule at the completeness test. Note that
  `react-hooks/set-state-in-effect` enforces part of "compute derived state
  during render". Mark the exhaustive-deps suppression, no-`any`, no-task-numbers
  and property-tag rules as tested, and point the tag rule at DEVELOPMENT.md.
- **DEVELOPMENT.md:** add the new pairs to the Action checks table and remove
  the note that the property test does not cover refuel. Document the two tag
  forms at the property-testing section (line 550). Mention the `useState`
  lint at the Bridge Pattern critical rule (line 123).
- **AGENTS.md:** line 83 matches the new tag rule. Line 139 points new specs
  at `docs/plans/`.
- **docs/backlog.md:** remove the dynamic-economy numbering and `.kiro/specs` entries
  added on 2026-12-13.

## Order of work

Each step is one or more commits; the plan splits several steps into separate tasks. Every commit leaves `make all` green.

1. `lint-locks.test.js`, pinning the existing locks.
2. Event-name lint.
3. `LOAD_FAILED`, the TitleScreen fix, then the `useState` lint.
4. The two gate fixes, the new property cases, then the completeness test.
5. Text locks 1–3, with the `useGameEvent` cast, the bivariant `Callback`
   alias and the `App.jsx:126` default.
6. The property-tag retag, then tag lock 4.
7. Docs.

## Risks

- **`advanceQuest` gating changes behaviour.** Tests call it 35 times across 5
  files, often to jump a quest to a stage. Those calls will start refusing.
  Change them to write `game.state` or use `ensureQuestState`, as DEVELOPMENT.md
  says fixtures should. A one-line `setQuestStage(game, questId, stage)` in
  `tests/test-utils.js` wraps `ensureQuestState(id).stage = stage`, so those
  many call sites share one spelling. A test that needs a finished quest writes that state
  directly; no action reaches the victory stage. Check each of the seven
  `advanceQuest` calls in `tanaka-dialogue.js` (lines 353–577) against
  `canAdvanceQuest`; the last enters stage 5.
- **The retag is judgment work.** A wrong but resolvable tag passes the lock.
  The step 6 commit lists every file with its new tag so a reviewer can check
  them.
- **New property tests cost more.** A new test needs a design heading before
  it merges.

## Out of scope

- The indirect `useState` copy (`const v = game.x(); useState(v)`).
- Rules that depend on intent: timer cleanup, rAF promises rejecting on a
  throw, no allocations in hot loops, Three.js reading props through a ref,
  rounding at the calculation layer.
- Checking that a tag names the *right* property, beyond the title match.

# Linting and Type-Checking Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add cheap lint, type and test-runner rules that block bug classes reviews keep finding, and move every raw CSS z-index above 1 onto a named variable that a check enforces.

**Architecture:** Configuration changes (`eslint.config.mjs`, `jsconfig.json`, `vitest.config.js`, `Makefile`), each with the minimal source fixes it forces. The event bus gains a per-event payload map so `emit` and `subscribe` are checked against each other. A new shell check, `scripts/lint-css-z-index.sh`, runs under `make lint-css`.

**Tech Stack:** ESLint 9 flat config, TypeScript `tsc` over JS + JSDoc, Vitest, bash + grep.

**Design:** `docs/plans/2026-12-03-linting-design.md` (read it first).

**Prototype:** Every code block below was applied together in a scratch worktree, and `make all` passed: 634 test files, 5,623 tests, lint, typecheck, build, knip, dup. The counts this plan expects to see (2 lint errors, 16 tsc errors, 11 raw z-index lines) were measured on commit `4268efb9`.

**Where this departs from the design:**
- `save-load.js:35`: the design says "narrow with `instanceof Error`". The plan widens the return type to `error?: unknown` instead. Its only consumer passes it to `console.error`, so narrowing would mean inventing an `Error` for a non-Error value, which CLAUDE.md forbids ("don't add a silent fallback"). Widening changes no behaviour.
- `main.jsx:156`: the narrowing happens inside `renderErrorUI`, which now takes `unknown`. Narrowing at the call site would need a fallback for non-Errors.
- `DevPanelPreview.jsx`: the table is typed `ComponentType<never>`, which is true of every panel, and one cast at the render point carries a comment pointing at the `@satisfies` checks in `panelPreviewData.js`. Rendering props built at runtime can't be checked statically; the cast puts that fact in one marked place.
- The plan adds doc updates the design leaves out: `CLAUDE.md` (Types section) and `DEVELOPMENT.md` (z-index section).

**Conventions for every task:**
- Work on branch `ovid/linting`.
- Commit with plain `-m` strings only. No `$(`, backticks, or heredocs: a hook blocks them.
- Every commit ends with `make all` passing. Use `make all`, not `npm run all`: only `make` runs `lint-css` and the build.
- "No new unit tests" (design §Testing): the RED step in each task is the lint, `tsc` or script run that fails before the fix.

---

### Task 1: ESLint bug-class rules, parameter fixes, and `allowOnly`

**Files:**
- Modify: `eslint.config.mjs` (the `src/**/*.js`/`*.jsx` block, after the `jsx-a11y/no-redundant-roles` rule)
- Modify: `src/game/state/managers/danger.js:255-258`
- Modify: `src/game/state/managers/negotiation.js:347-357`
- Modify: `vitest.config.js` (`test` block)

**Step 1: Add the rules**

In `eslint.config.mjs`, inside the `rules` object of the block whose `files` is `['src/**/*.js', 'src/**/*.jsx']`, add after the `'jsx-a11y/no-redundant-roles'` entry:

```js
      // Bug-class locks: none of these has a violation in src/, so each
      // only stops a new one. == stays allowed against null, which also
      // matches undefined.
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
```

Don't touch the test block (`tests/**`).

**Step 2: Run lint to see it fail**

Run: `npx eslint src --max-warnings 0`
Expected: exactly 2 errors, both `no-param-reassign`:
```
src/game/state/managers/danger.js       257:7  Assignment to function parameter 'cargo'
src/game/state/managers/negotiation.js  349:7  Assignment to function parameter 'rng'
```
If any other rule reports anything, stop: the design says none of them has a violation.

**Step 3: Fix `danger.js`**

Replace:
```js
  hasIllegalMissionCargo(cargo) {
    if (!cargo) {
      cargo = this.capabilities.getShipCargo();
    }
    return cargo.some(
```
with:
```js
  hasIllegalMissionCargo(cargo = this.capabilities.getShipCargo()) {
    return cargo.some(
```
The behaviour is the same: callers pass either an array (`danger.js:186`) or nothing (`game-coordinator.js:1969`), and never `null`.

**Step 4: Fix `negotiation.js`**

Replace:
```js
  resolveCannotPayPirates(rng) {
    if (!rng) {
      rng = new SeededRandom(
        buildEncounterSeed(
          this.capabilities.getDaysElapsed(),
          this.capabilities.getCurrentSystem(),
          'negotiation_payment'
        )
      );
    }

    const activeMissions
```
with:
```js
  resolveCannotPayPirates(
    rng = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        this.capabilities.getCurrentSystem(),
        'negotiation_payment'
      )
    )
  ) {
    const activeMissions
```

**Step 5: Run lint to see it pass**

Run: `npx eslint src --max-warnings 0`
Expected: no output, exit 0.

**Step 6: Add `allowOnly: false`**

In `vitest.config.js`, inside `test`, directly after `globals: true,`:
```js
    // A stray .only would silently skip the rest of the suite
    allowOnly: false,
```

**Step 7: Prove `allowOnly` fails a `.only`**

```bash
printf "it.only('x', () => {});\nit('y', () => {});\n" > tests/unit/zz-only-probe.test.js
npm test -- tests/unit/zz-only-probe.test.js
rm tests/unit/zz-only-probe.test.js
```
Expected: FAIL with `[Vitest] Unexpected .only modifier.` Make sure the probe file is deleted.

**Step 8: Full check**

Run: `make all`
Expected: all targets pass.

**Step 9: Commit**

```bash
git add eslint.config.mjs vitest.config.js src/game/state/managers/danger.js src/game/state/managers/negotiation.js
git commit -m "chore(lint): lock in bug-class ESLint rules and reject stray .only" -m "Adds 13 rules with no current violations, plus no-param-reassign with its two fixes as default parameters. Vitest now fails a run that contains .only." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: `strict` TypeScript and the 16 fixes

**Files:**
- Modify: `jsconfig.json`
- Modify: `src/game/state/managers/event-system.js`
- Modify: `src/game/state/game-state.d.ts` (after `DockedEvent`, ~line 526)
- Modify: `src/game/state/capabilities.js` (23 signature lines)
- Modify: `src/features/dev-admin/DevPanelPreview.jsx:17-28`, `:125`
- Modify: `src/game/data/dialogue-trees.js:103-107`
- Modify: `src/game/state/save-load.js:13`
- Modify: `src/main.jsx:84`, `:106`
- Modify: `src/features/hud/QuickAccessButtons.jsx:70`
- Modify: `CLAUDE.md:46`

**Step 1: Turn on `strict`**

In `jsconfig.json`, replace:
```json
    "strictNullChecks": true,
    "noImplicitAny": true,
```
with:
```json
    "strict": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
```

**Step 2: Run tsc to see it fail**

Run: `npx tsc -p jsconfig.json 2>&1 | grep -c 'error TS'`
Expected: `16`. The errors are:
- `AchievementToast.jsx` 76 and 78
- `encounter-trigger.js` 47
- `quest-manager.js` 28
- `DevPanelPreview.jsx` 21–28 (8 errors)
- `QuickAccessButtons.jsx` 43
- `dialogue-trees.js` 105
- `save-load.js` 35
- `main.jsx` 156

**Step 3: Payload type for ACHIEVEMENT_UNLOCKED**

In `src/game/state/game-state.d.ts`, directly after the `DockedEvent` interface:
```ts
/** Payload of the ACHIEVEMENT_UNLOCKED event */
export interface AchievementUnlockedEvent {
  id: string;
  name: string;
  description: string;
  category: string;
  tier: number;
}
```
The shape is what `achievements.js:73` emits.

**Step 4: Type the event bus by event name**

In `src/game/state/managers/event-system.js`, replace the top typedef:
```js
/**
 * Each event carries its own payload shape, listed on subscribe()
 * @typedef {(data: unknown) => void} EventCallback
 */
```
with:
```js
/**
 * Payloads of the events whose subscribers read a typed shape. Keying both
 * emit and subscribe on this map makes tsc reject an emitter whose payload
 * no longer matches what the subscribers read. Events missing from the map
 * carry unknown.
 *
 * @typedef {{
 *   achievementUnlocked: import('@game/state/game-state').AchievementUnlockedEvent,
 *   docked: import('@game/state/game-state').DockedEvent,
 * }} EventPayloads
 */

/**
 * @template {string} K
 * @typedef {K extends keyof EventPayloads ? EventPayloads[K] : unknown} EventPayload
 */

/**
 * @template {string} K
 * @typedef {(data: EventPayload<K>) => void} EventCallback
 */

// The payload stays optional, so tsc catches a mapped event sent with the
// wrong shape but not one sent with none. Requiring it takes a rest-tuple
// signature that the coordinator's (...args) wrappers don't accept.
/** @typedef {<K extends string>(eventName: K, data?: EventPayload<K>) => void} EmitFn */
/** @typedef {<K extends string>(eventName: K, callback: EventCallback<K>) => void} SubscribeFn */

// The bus stores every event's callbacks in one table, so it forgets which
// payload each takes; the generic subscribe and emit signatures keep each
// name paired with its own payload.
/** @typedef {(data: unknown) => void} StoredCallback */
```

Then, in the same file:
- `/** @type {Record<string, EventCallback[]>} */` (constructor) → `/** @type {Record<string, StoredCallback[]>} */`
- `@returns {Record<string, EventCallback[]>}` (`getSubscribers`) → `@returns {Record<string, StoredCallback[]>}`

`subscribe` JSDoc: change `@param {string} eventType - Event type to subscribe to:` to these two lines, and keep the event list under it:
```js
   * @template {string} K
   * @param {K} eventType - Event type to subscribe to:
```
and change `@param {EventCallback} callback` to `@param {EventCallback<K>} callback`. In the body, replace `this.subscribers[eventType].push(callback);` with:
```js
    this.subscribers[eventType].push(/** @type {StoredCallback} */ (callback));
```

`unsubscribe` JSDoc becomes:
```js
   * @template {string} K
   * @param {K} eventType - Event type to unsubscribe from
   * @param {EventCallback<K>} callback - Callback function to remove
```
and its `indexOf` line becomes:
```js
    const index = this.subscribers[eventType].indexOf(
      /** @type {StoredCallback} */ (callback)
    );
```

`emit` JSDoc becomes:
```js
   * @template {string} K
   * @param {K} eventType - Event type to emit
   * @param {EventPayload<K>} [data] - Event data to pass to subscribers
```

`game-coordinator.js` needs no edit: its `subscribe`, `unsubscribe` and `emit` are typed `@type {EventSystemManager['…']}`, so they pick up the generics.

**Step 5: Point the capability types at the shared signatures**

```bash
sed -i '' "s|(eventName: string, data?: unknown) => void|import('@game/state/managers/event-system.js').EmitFn|; s|(eventName: string, callback: import('@game/state/managers/event-system.js').EventCallback) => void|import('@game/state/managers/event-system.js').SubscribeFn|" src/game/state/capabilities.js
grep -c "event-system.js').EmitFn" src/game/state/capabilities.js
grep -c "event-system.js').SubscribeFn" src/game/state/capabilities.js
```
Expected: `21` and `2`. Without this step, managers calling `this.capabilities.emit` (including `navigation.js:239` and `achievements.js:73`) would still accept any payload.

**Step 6: Check the event errors are gone, with no call-site edits**

Run: `npx tsc -p jsconfig.json 2>&1 | grep 'error TS'`
Expected: 12 errors left. None of them is in `AchievementToast.jsx`, `encounter-trigger.js` or `quest-manager.js`.

**Stop rule (from the design):** if `tsc` now reports an error at any call site outside those four handlers, stop and bring it back for a decision. Don't widen the types.

**Step 7: Prove `emit` is checked**

```bash
sed -i '' 's/      systemId: currentSystemId,/      system: currentSystemId,/' src/game/state/managers/navigation.js
npx tsc -p jsconfig.json 2>&1 | grep navigation
git checkout src/game/state/managers/navigation.js
```
Expected: `navigation.js(240,7): error TS2561: ... 'system' does not exist in type 'DockedEvent'`. Make sure `git checkout` restored the file.

**Step 8: Fix `DevPanelPreview.jsx`**

Replace:
```js
// Indexed by the name each preview entry gives as a string, so the entries'
// mock props are not checked against the panel they render
/** @type {Record<string, import('react').ComponentType<Record<string, unknown>>>} */
```
with:
```js
// Each panel takes its own props, so the table can only promise components
// of unknown props; renderPanel narrows the one it renders
/** @type {Record<string, import('react').ComponentType<never>>} */
```
and in `renderPanel` replace:
```js
    const Component = PANEL_COMPONENTS[panelConfig.component];
```
with:
```js
    // panelPreviewData checks each entry's props against its panel with
    // @satisfies; the no-op callbacks below complete them
    const Component =
      /** @type {import('react').ComponentType<Record<string, unknown>> | undefined} */ (
        PANEL_COMPONENTS[panelConfig.component]
      );
```

**Step 9: Fix the three `catch` sites**

`src/game/data/dialogue-trees.js`, replace:
```js
    } catch (error) {
      throw new Error(
        `Invalid dialogue tree for NPC '${npcId}': ${error.message}`
      );
```
with:
```js
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid dialogue tree for NPC '${npcId}': ${reason}`);
```

`src/game/state/save-load.js`, in `saveGame`'s `@returns`, replace `error?: Error}}` with `error?: unknown}}`. The only reader logs it (`managers/save-load.js:131`).

`src/main.jsx`, in `renderErrorUI`:
- `@param {Error} error - The error that occurred` → `@param {unknown} error - The value initialization threw`
- `{error.message}` → `{error instanceof Error ? error.message : String(error)}`

**Step 10: Fix `QuickAccessButtons.jsx`**

At the end of the polling `useEffect` body, after the `if (isLocked) { … }` block and before `}, [currentSystemId, animationLock]);`, add:
```js
    return undefined;
```

**Step 11: Run tsc to see it pass**

Run: `npx tsc -p jsconfig.json`
Expected: no output, exit 0.

**Step 12: Update CLAUDE.md**

In `CLAUDE.md`, Types section, replace:
```
JS + JSDoc, checked by `tsc` with `strictNullChecks` and `noImplicitAny` on.
```
with:
```
JS + JSDoc, checked by `tsc` with `strict`, `noImplicitReturns` and `noFallthroughCasesInSwitch` on.
```

**Step 13: Full check**

Run: `make all`
Expected: all targets pass. If Prettier rewrapped anything, include it in the commit.

**Step 14: Commit**

```bash
git add jsconfig.json CLAUDE.md src
git commit -m "chore(types): turn on strict, implicit-return and switch-fallthrough checks" -m "Events in a new payload map (achievementUnlocked, docked) type both emit and subscribe, so tsc rejects an emitter whose payload drifts from its subscribers. Catch values are narrowed or kept unknown, and the dev panel preview casts in one marked place." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Delete dead CSS rules

**Files:**
- Modify: `css/hud.css` (`#notification-area` block ~773-781, the `/* Game Menu Styling */` comment and the `#game-menu` and `#game-menu.hidden` blocks ~839-855)
- Modify: `css/starmap-scene.css` (the `/* Ship indicator/reticle … */` comment through the `.ship-reticle::after` block, ~35-74)

**Step 1: Confirm the selectors are unused**

```bash
grep -rn "game-menu\|notification-area\|ship-indicator\|ship-reticle" src index.html | grep -v '\.css:'
```
Expected: no output. (The `notification-area` hits in `tests/` build their own DOM and never read the CSS.)

**Step 2: Delete the blocks**

In `css/hud.css`:
- Delete the whole `#notification-area { … }` block and the blank line after it. Keep the `/* Notification Styling */` comment, because `.notification` follows it.
- Delete from `/* Game Menu Styling */` through the end of the `#game-menu.hidden { … }` block and the blank line after it. Stop at `/* Title Screen Styling (React Migration) */`.

In `css/starmap-scene.css`:
- Delete from `/* Ship indicator/reticle for player position */` through the end of the `.ship-reticle::after { … }` block and the blank line after it. Stop at `@keyframes pulse` and keep it: `css/panel/mechanical-failure.css` also defines `pulse`, and removing one would change which definition wins. (Departure, commit d2b0d8b0: the starmap `pulse` was deleted after all. `src/main.jsx` imports `mechanical-failure.css` after `starmap-scene.css`, so its `pulse` already won and the starmap copy was dead; the reason above was wrong.)

**Step 3: Verify**

```bash
grep -n "game-menu\|notification-area\|ship-indicator\|ship-reticle" css -r
npx prettier --check css/hud.css css/starmap-scene.css
```
Expected: no grep output, and Prettier clean.

**Step 4: Full check**

Run: `make all`
Expected: all targets pass.

**Step 5: Commit**

```bash
git add css/hud.css css/starmap-scene.css
git commit -m "style(css): delete rules whose selectors match nothing" -m "#game-menu, #notification-area, .ship-indicator and .ship-reticle are left over from the pre-React UI." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: z-index variables, the check script, and the two tests

**Files:**
- Create: `scripts/lint-css-z-index.sh`
- Modify: `Makefile` (`lint-css` target)
- Modify: `css/variables.css` (`:root`, after `--z-background: 1;`)
- Modify: `css/hud.css` (`#camera-controls`, `.title-screen`)
- Modify: `css/notification.css`, `css/base.css`, `css/panel/system-panel.css`, `css/panel/dev-admin.css`, `css/panel/dev-panel-preview.css`
- Modify: `tests/unit/css-z-index-hierarchy.test.js`, `tests/unit/camera-controls-css.test.js`
- Modify: `DEVELOPMENT.md` (z-index section, ~line 312)

**Step 1: Write the check script**

Create `scripts/lint-css-z-index.sh`:
```bash
#!/usr/bin/env bash
# Lint: forbid raw z-index values in CSS.
# Every z-index above 1 must name a --z-* variable from css/variables.css,
# so the whole stacking order can be read in one place. 0 and 1 stay
# allowed: they only order siblings inside a stacking context.

set -euo pipefail

violations=$(
  grep -rn 'z-index:' css/ src/ --include='*.css' \
    | grep -v 'var(--z-' \
    | grep -vE 'z-index:[[:space:]]*[01];' \
  || true
)

if [ -n "$violations" ]; then
  echo ""
  echo "ERROR: Raw z-index values found in CSS files."
  echo ""
  echo "Add a --z-* variable to the :root block in css/variables.css and use"
  echo "it here. Only 0 and 1 may be written directly."
  echo ""
  echo "Violations:"
  echo "$violations"
  echo ""
  exit 1
fi
```
Then: `chmod +x scripts/lint-css-z-index.sh`

There is deliberately no skip for `css/variables.css`. Its `--z-*:` definitions never contain `z-index:`, and its `.panel-base` rules must stay checked (design §4, Check).

**Step 2: Wire it into make**

In `Makefile`, replace:
```make
lint-css: ## Forbid hardcoded pixel font-sizes in CSS
	@bash scripts/lint-css-font-sizes.sh
```
with:
```make
lint-css: ## Forbid hardcoded pixel font-sizes and raw z-index values in CSS
	@bash scripts/lint-css-font-sizes.sh
	@bash scripts/lint-css-z-index.sh
```
(Recipe lines start with a tab.)

**Step 3: Run it to see it fail**

Run: `make lint-css`
Expected: exit 1, listing exactly 8 lines. Task 3 already removed the other three.
```
css/panel/system-panel.css      z-index: 150;
css/panel/dev-panel-preview.css z-index: 9999;
css/panel/dev-panel-preview.css z-index: 10000;
css/panel/dev-admin.css         z-index: 9999;
css/hud.css                     z-index: 210;     (#camera-controls)
css/hud.css                     z-index: 1000;    (.title-screen)
css/notification.css            z-index: 9999;
css/base.css                    z-index: 9999;
```

**Step 4: Add the variables**

In `css/variables.css`, directly after `  --z-background: 1;`:
```css
  --z-system-panel: 150;
  --z-camera-controls: 210;
  --z-title-screen: 1000;
  /* Above --z-modal, so these stay visible over any dialog */
  --z-notification: 9999;
  --z-skip-link: 9999;
  --z-dev-tools: 9999;
```

**Step 5: Replace each raw value**

| File | Selector | Old | New |
| --- | --- | --- | --- |
| `css/panel/system-panel.css` | `.system-panel` | `z-index: 150;` | `z-index: var(--z-system-panel);` |
| `css/hud.css` | `#camera-controls` | `z-index: 210;` | `z-index: var(--z-camera-controls);` |
| `css/hud.css` | `.title-screen` | `z-index: 1000;` | `z-index: var(--z-title-screen);` |
| `css/notification.css` | `.notification-container` | `z-index: 9999;` | `z-index: var(--z-notification);` |
| `css/base.css` | `.skip-link` | `z-index: 9999;` | `z-index: var(--z-skip-link);` |
| `css/panel/dev-admin.css` | `#dev-admin-btn` | `z-index: 9999;` | `z-index: var(--z-dev-tools);` |
| `css/panel/dev-panel-preview.css` | `.dev-panel-preview-overlay` | `z-index: 9999;` | `z-index: var(--z-dev-tools);` |
| `css/panel/dev-panel-preview.css` | `.dev-preview-toolbar` | `z-index: 10000;` | `z-index: 1;` |

**Step 6: Keep the preview toolbar above the previewed panel**

In `css/panel/dev-panel-preview.css`, change `.dev-preview-container` to start:
```css
.dev-preview-container {
  position: relative;
  /* A stacking context, so a previewed panel's own z-index cannot lift it
     over the toolbar */
  z-index: 0;
```
Why this is needed: the previewed panel carries `z-index` 300, 1100, or 20 when fixed full-screen on mobile. Without a stacking context on the container, that value competes with the toolbar's `1`, and the panel covers the panel switcher and the Close Preview button.

**Step 7: Run the check to see it pass**

Run: `make lint-css`
Expected: no output, exit 0.

**Step 8: Run the two tests to see them fail**

Run: `npm test -- tests/unit/css-z-index-hierarchy.test.js tests/unit/camera-controls-css.test.js`
Expected: 2 failures. Both regexes look for a numeric `z-index:` that is now a `var()`.

**Step 9: Update `css-z-index-hierarchy.test.js`**

Replace:
```js
    const titleScreenMatch = hudCss.match(
      /\.title-screen\s*\{[^}]*z-index:\s*(\d+)/s
    );
    expect(titleScreenMatch).not.toBeNull();
```
with:
```js
    const titleScreenVar = hudCss.match(
      /\.title-screen\s*\{[^}]*z-index:\s*var\((--z-[\w-]+)\)/s
    );
    expect(titleScreenVar).not.toBeNull();
    const titleScreenMatch = variablesCss.match(
      new RegExp(`${titleScreenVar[1]}:\\s*(\\d+)`)
    );
    expect(titleScreenMatch).not.toBeNull();
```

**Step 10: Update `camera-controls-css.test.js`**

After `const css = readFileSync(resolve('css/hud.css'), 'utf-8');` add:
```js
  const variablesCss = readFileSync(resolve('css/variables.css'), 'utf-8');
```
Then replace the body of `'should have camera controls z-index above the HUD'` with:
```js
    const cameraBlock = css.match(/#camera-controls\s*\{[^}]*\}/s)?.[0];
    expect(cameraBlock).toBeDefined();
    const zVar = cameraBlock.match(/z-index:\s*var\((--z-[\w-]+)\)/);
    expect(zVar).not.toBeNull();
    const zMatch = variablesCss.match(new RegExp(`${zVar[1]}:\\s*(\\d+)`));
    expect(zMatch).not.toBeNull();
    const hudMatch = variablesCss.match(/--z-hud:\s*(\d+)/);
    expect(hudMatch).not.toBeNull();
    expect(Number(zMatch[1])).toBeGreaterThan(Number(hudMatch[1]));
```
This drops the old `// … higher than --z-hud (200)` comment, because the test now reads `--z-hud` itself.

**Step 11: Run the two tests to see them pass**

Run: `npm test -- tests/unit/css-z-index-hierarchy.test.js tests/unit/camera-controls-css.test.js`
Expected: 4 tests pass.

**Step 12: Document the check**

In `DEVELOPMENT.md`, after the paragraph that ends "…will reintroduce overlap bugs that have already been fixed.", add:
```markdown
`make lint-css` (`scripts/lint-css-z-index.sh`) enforces this: any `z-index` in `css/` or `src/` other than `0`, `1` or a `var(--z-…)` fails the build. Add a variable to the `:root` block in `css/variables.css` for a new layer.
```

**Step 13: Full check**

Run: `make all`
Expected: all targets pass.

**Step 14: Commit**

```bash
git add scripts/lint-css-z-index.sh Makefile css tests/unit/css-z-index-hierarchy.test.js tests/unit/camera-controls-css.test.js DEVELOPMENT.md
git commit -m "style(css): name every z-index above 1 and enforce it in lint-css" -m "Each layer keeps its value. The dev preview toolbar drops to a local 1 inside a stacking context so a previewed panel cannot cover it. The two z-index tests now resolve the variables." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Backlog entries

**Files:**
- Modify: `docs/backlog.md` (append at the end)

**Step 1: Append the entries**

```markdown
## Turn on `noUncheckedIndexedAccess`

`jsconfig.json` leaves `noUncheckedIndexedAccess` off. Turning it on gave
177 errors on 2026-12-03. JS with JSDoc has no `!` operator, so each `arr[i]`
in a counted loop needs a guard or a cast; the work is a branch of its own.

Found during `docs/plans/2026-12-03-linting-design.md`.

## Typecheck `tests/`

`jsconfig.json` includes only `src`. Adding `tests/` under the current
settings gave 12,246 errors in 569 of 645 files on 2026-12-03. With
`noImplicitAny` and `strictNullChecks` off for tests there were still 1,722,
mostly TS2345 and TS2339.

Found during `docs/plans/2026-12-03-linting-design.md`.

## Moderate ESLint rules not yet enabled

Three rules were left off the linting branch. Hits counted on 2026-12-03,
before that branch; line numbers may have moved since:

- `no-implicit-coercion`: 8 (`App.jsx:118`, `App.jsx:284`,
  `ActiveMissions.jsx:120`, `event-conditions.js:64`, `game-npcs.js:38`,
  `achievements.js:98`, `negotiation.js:361`, `state-validators.js:45`)
- `no-shadow`: 3 (`App.jsx:297`, `game-animation.js:685`,
  `useFocusTrap.js:42`)
- `consistent-return`: 14, mostly `useEffect` cleanups that return a
  function on one path only. Noisy; probably skip.

Found during `docs/plans/2026-12-03-linting-design.md`.

## A mapped event can be emitted with no payload

`EmitFn` (`src/game/state/managers/event-system.js`) keeps `data` optional, so
`emit(EVENT_NAMES.DOCKED)` with no payload passes tsc while `EventCallback`
tells subscribers the payload is there. `AchievementToast` would queue
`undefined` and drop the toast. No caller does this today.

Possible fix: type the arguments as
`K extends keyof EventPayloads ? [data: EventPayloads[K]] : [data?: unknown]`.
A prototype rejected payload-less mapped emits and kept the four payload-less
unmapped ones, but broke the 13 `(...args) => this.emit(...args)` capability
wrappers in `game-coordinator.js` and the call at `:915`.

Found during pushback on `docs/plans/2026-12-03-linting-plan.md`.
```

The first three entries' counts were measured on `4268efb9`, before Task 1 and Task 2. Don't re-measure; the entries say when the counts were taken.

**Step 2: Commit**

```bash
git add docs/backlog.md
git commit -m "docs(backlog): deferred type and lint work from the linting branch" -m "noUncheckedIndexedAccess, typechecking tests and the moderate ESLint rules are out of scope for the linting branch; their counts are from the design and its research. The fourth entry is the hole the optional emit payload leaves." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Done when

- `make all` passes after every commit.
- `git log --oneline main..` shows the five task commits, on top of the design and plan commits.
- `make lint-css` fails if any CSS `z-index` other than `0`, `1` or `var(--z-…)` is added under `css/` or `src/`.

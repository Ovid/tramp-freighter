# CSS Modules Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move every component stylesheet to a CSS Module so one component's class names can't restyle another's, and fix the five layout bugs the leaks caused (the fifth, Distress Call's oversized cost rows, was found during Task 4.3).

**Architecture:** Only `css/variables.css` (tokens) and `css/base.css` (resets, element rules) stay global. Each component imports `./X.module.css`. Styles that several components share live in `src/components/styles/*.module.css`, with every selector wrapped in `:where()`, so a component's own rules always win over them. JS stops selecting elements by class. Three Vitest guards keep it that way. Design: `docs/plans/2026-12-04-css-modules-design.md`. ADR: `paad/adrs/0011-css-modules-for-component-styles.md`.

**Tech Stack:** Vite 5.4 (built-in postcss-modules), Vitest 1.6 (jsdom for `.test.jsx`), React 18, plain CSS. No new dependencies.

---

## Read this first

### Where this plan departs from the design, and why

Each one came out of checking the design against the code. They're listed here so a reviewer can push back on them.

1. **Shared module selectors are wrapped in `:where()`.** In a test build (`scratch/composes-test`), Vite emitted a `composes:` dependency *after* the module that composes it: `._a{padding:2px}._base{padding:1px}`. At equal specificity, the shared rule beats the panel's own override. Importing the shared module first from the entry point didn't change that order. `:where(.panel-base)` has zero specificity, so the panel's `.panel` wins whatever the order. Don't use `@layer shared` instead: jsdom 23 can't parse an `@layer … { }` block, reports `Could not parse CSS stylesheet` to the console, and `tests/setup.js` fails every test that imports the module.
2. **base.css's `*` reset moves into `@layer base`.** `main.jsx` imports `App` before `base.css`, so component CSS comes first in the bundle, and `* { margin: 0; padding: 0 }` would tie with every `:where()` rule and win on order. Unlayered rules beat layered ones, so the layered reset loses to all of them. The `*` rule already had zero specificity, so layering it changes nothing for the stylesheets that are still global. Vitest never processes `base.css`, so jsdom never sees the layer. With one layer, `index.html` needs no layer-order declaration.
3. **The mobile full-screen rule is not wrapped in `:where()` and is written `.fullscreen-mobile.fullscreen-mobile`.** On phones it has to beat each panel's own desktop and tablet width, which is a single class. A zero-specificity rule can't do that, and a single class only would by luck of source order.
4. **jscpd stops scanning CSS.** `make dup` runs `jscpd src`. Today the CSS lives in `css/`, which jscpd doesn't scan. The existing CSS is 14% duplicate lines (measured: 1648 lines in 188 clones), so moving it under `src/` fails the 1% threshold. The design also copies some rules into each module on purpose.
5. **Shared modules are filled in lazily.** Guard #2 fails on an unused class, so a class moves into a shared module in the same commit as the first component that uses it. Its global copy stays where it is until clean-up, because components not yet converted still use the global name.
6. **Styles are checked by diffing computed-style snapshots against a baseline, not by comparing screenshots by eye.** Many classes (`.option-name`, `.outcome`, `.prob-value`, …) are defined in four or five encounter stylesheets, and today each panel shows the merged result. A screenshot misses a lost `letter-spacing`; a snapshot diff doesn't. Screenshots are still taken, for the manual checks.
7. **Unconverted components may look different for a while.** Once component A is converted, its global stylesheet is gone, so an unconverted component B that borrowed a rule from it loses that rule. Such a difference is allowed only in components not yet converted. Log it, and it must be gone when B is converted. The final diff has to be clean apart from the five intended fixes.
8. **Guards #2 and #3 land in Phase 1, not at clean-up.** They pass with zero modules and protect every conversion after that. Guard #1 can only pass at the end, so it stays in clean-up.

### Rules that apply to every task

- **Branch:** `ovid/css-fixes` already exists. If you work in a worktree, put it under `.worktrees/`.
- **Commits:** plain `-m` strings only. No `$(`, backticks, heredocs or `<(`. A hook blocks them. Every commit ends with a second `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- **`make all` must pass before every commit** (it runs the CSS lints and the build; `npm run all` doesn't).
- **Import names:** a component's own module is `styles`. Shared modules are `panelStyles`, `portraitStyles`, `buttonStyles`, `modalStyles`, `validationStyles`, `conditionBarStyles`, `hudSectionStyles` and `endgameStyles`. (Many files already have a variable called `panel`.)
- **Import paths:** JS uses aliases (`@components/styles/panel.module.css`) or `./X.module.css`. Lint bans `../` in `src` JS. CSS `composes: … from` uses **relative** paths (`../../components/styles/panel.module.css`), because they always resolve, in Vite and in Vitest alike.
- **Joining classes:** use a template literal or `[a, cond && b].filter(Boolean).join(' ')`. Don't add `clsx`.
- **Comments** explain why, never what. Never mention task numbers. Use the `writing-comments` skill before writing any.

---

## Phase 0: Baseline (nothing committed)

### Task 0.1: Snapshot tooling and baseline

Everything in this task lives in `scratch/`, which is gitignored.

**Files:**
- Create: `scratch/style-snapshot.js`
- Create: `scratch/diff-style-snapshots.mjs`
- Create: `scratch/style-snapshots/baseline/*.json`, `scratch/style-snapshots/baseline/*.png`
- Create: `scratch/css-migration-log.md`

**Step 1: Write the snapshot snippet** (`scratch/style-snapshot.js`). It's run through the Chrome extension's `javascript_tool` or pasted into the console. It keys each element by its DOM path from the nearest ancestor that has an `id`. Ids don't change during the migration, but class names do. Replace `'SCENE-WIDTH'` on the last line with `<scene>-<width>` before running it. The snippet downloads its JSON instead of returning it: a snapshot is hundreds of KB, and it must never pass through the agent's context. Then `mv ~/Downloads/<scene>-<width>.json` into `scratch/style-snapshots/baseline/` or `current/`. Chrome may ask once to allow multiple downloads.

```js
((NAME) => {
  const PROPS = ['display', 'position', 'top', 'right', 'bottom', 'left',
    'width', 'height', 'min-width', 'max-width', 'min-height', 'max-height',
    'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'align-items',
    'align-self', 'justify-content', 'gap', 'grid-template-columns',
    'grid-column', 'grid-row', 'font-size', 'font-weight', 'font-family',
    'font-style', 'line-height', 'text-align', 'text-transform',
    'letter-spacing', 'white-space', 'color', 'background-color',
    'background-image', 'border-top', 'border-right', 'border-bottom',
    'border-left', 'border-radius', 'box-shadow', 'outline', 'opacity',
    'overflow-y', 'z-index', 'transform', 'cursor', 'object-fit',
    'object-position', 'aspect-ratio', 'visibility', 'appearance', 'animation-name'];
  const keyOf = (el) => {
    const parts = [];
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (n.id) { parts.unshift('#' + n.id); break; }
      const same = [...n.parentElement.children].filter((c) => c.tagName === n.tagName);
      parts.unshift(n.tagName.toLowerCase() + (same.length > 1 ? ':' + (same.indexOf(n) + 1) : ''));
    }
    return parts.join(' > ');
  };
  const out = {};
  for (const el of document.body.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE', 'CANVAS'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    const style = {};
    for (const p of PROPS) style[p] = cs.getPropertyValue(p);
    out[keyOf(el)] = { text: (el.textContent || '').trim().slice(0, 40), style };
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(out)]));
  a.download = NAME + '.json';
  a.click();
  return 'saved ' + a.download;
})('SCENE-WIDTH');
```

**Step 2: Write the diff script** (`scratch/diff-style-snapshots.mjs`):

```js
import { readFileSync } from 'node:fs';

const [before, after] = process.argv
  .slice(2)
  .map((f) => JSON.parse(readFileSync(f, 'utf8')));
let differences = 0;
for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
  if (!before[key] || !after[key]) {
    console.log(`${before[key] ? 'gone' : 'new '}  ${key}`);
    differences++;
    continue;
  }
  for (const prop of Object.keys(before[key].style)) {
    const [a, b] = [before[key].style[prop], after[key].style[prop]];
    if (a !== b) {
      console.log(`${key} [${before[key].text}] ${prop}: ${a} -> ${b}`);
      differences++;
    }
  }
}
process.exit(differences ? 1 : 0);
```

Usage: `node scratch/diff-style-snapshots.mjs scratch/style-snapshots/baseline/X.json scratch/style-snapshots/current/X.json`

**Step 3: Freeze a game state.** Run `npm run dev`, start a game, play until you have cargo, an active mission, a few NPCs at a station and some reputation. Save it the same way the snippet does (`copy()` is a DevTools-only helper and doesn't exist in `javascript_tool`):

```js
const a = document.createElement('a');
a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...localStorage })]));
a.download = 'save.json';
a.click();
```

Move it to `scratch/style-snapshots/save.json`. Restore it before every later capture with:

```js
Object.entries(SAVE).forEach(([k, v]) => localStorage.setItem(k, v)); location.reload();
```

(`SAVE` is the file's contents. The save is small, so reading it is fine; the snapshots are not.)

**Step 4: Capture the baseline**, once at desktop width (1440×900) and once at 570×900. For each scene, run the snippet with `<scene>-<width>`, move the download to `scratch/style-snapshots/baseline/<scene>-<width>.json`, and take a screenshot as `<scene>-<width>.png`. Scenes:

- `title` (title screen), `ship-naming` (New Game dialog)
- `orbit` (HUD, settings open, system panel open), `orbit-mobile-hud-expanded` (570 only)
- `station` (station menu); one scene per station panel: `refuel`, `repair`, `trade`, `finance`, `info-broker`, `mission-board`, `ship-status`, `cargo-manifest`, `upgrades`, `upgrades-confirm` (purchase modal open), `dialogue`, `cargo-storage-picker`
- `achievements`, `instructions`
- Dev Admin open (`dev-admin`); Dev Admin → Preview All Panels: one scene per encounter panel (`preview-pirate`, `preview-combat`, `preview-negotiation`, `preview-inspection`, `preview-mechanical-failure`, `preview-distress`, `preview-danger-warning`, `preview-outcome`)
- `danger-warning` (a real jump into a dangerous system), `narrative` (any narrative event)
- Endgame scenes, if Dev Admin can reach them: `pavonis-run`, `epilogue`, `end-credits`, `post-credits`

**Step 5: Run the stacking check from the design** in each Preview All Panels scene at desktop width, and save its output to `scratch/style-snapshots/baseline/stacking.txt`:

```js
[...document.querySelectorAll('[role=dialog] *')].filter(el => {
  const k = [...el.children]; if (k.length !== 2) return false;
  const [a, b] = k.map(c => c.getBoundingClientRect());
  const t = k.map(c => c.innerText.trim());
  return t.every(s => s && s.length < 30 && !s.includes('\n')) && b.top >= a.bottom - 2;
}).map(el => el.className + ': ' + el.innerText.replace(/\n/g, ' | '))
```

**Step 6: Start `scratch/css-migration-log.md`** with two headings: `## Intended differences` (the five fixes) and `## Open transitional differences` (each entry is the component, the property, and which conversion caused it).

### The snapshot check (used by every conversion task)

After a conversion, capture the same scenes into `scratch/style-snapshots/current/` and diff each one against the **baseline**, never against the previous step.

- A difference in the component you just converted is a bug, unless it's one of the intended fixes. Restore it: add the missing declaration to that element's rule in the module. The diff gives you the baseline value.
- A difference in a component that **isn't converted yet** is allowed only if it comes from a stylesheet you just removed. Add it to the log.
- When you convert a component, its log entries must disappear. Delete them from the log.
- An `animation-name` difference means the module uses a `@keyframes` defined in another sheet. Modules localise animation names, so copy the keyframes into the module.
- Snapshots don't capture `:hover`, `:focus` or `:disabled`. For those, check the **leak inventory** below and copy any pseudo-class rule listed for the component.

---

## Phase 1: Configuration and plumbing

### Task 1.1: CSS Modules in Vite and Vitest

**Files:**
- Create: `tests/fixtures/css-modules/shared.module.css`
- Create: `tests/fixtures/css-modules/sample.module.css`
- Create: `tests/unit/css-modules-config.test.jsx`
- Modify: `shared-config.js`, `vite.config.js`, `vitest.config.js`

**Step 1: Write the fixtures**

`tests/fixtures/css-modules/shared.module.css`, in the `:where()` form every shared module uses, so this test also proves that `composes:` works against it and that jsdom parses it:
```css
:where(.shared-thing) {
  color: red;
}
```

`tests/fixtures/css-modules/sample.module.css`:
```css
.status-item {
  composes: shared-thing from './shared.module.css';
  display: flex;
}
```

**Step 2: Write the failing test** (`tests/unit/css-modules-config.test.jsx`):

```jsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import styles from '../fixtures/css-modules/sample.module.css';

// Tests query the DOM by kebab-case class, so Vitest must keep module class
// names unhashed; production hashes them.
describe('CSS Modules under Vitest', () => {
  it('renders a kebab-case class, plus the class it composes, unhashed', () => {
    const { container } = render(<div className={styles.statusItem} />);
    expect(container.firstElementChild?.className).toBe(
      'status-item shared-thing'
    );
  });

  // Helpers build kebab-case names (`tier-${x}`), so styles[name] must work
  it('exposes kebab-case keys alongside camelCase', () => {
    expect(styles['status-item']).toBe(styles.statusItem);
  });
});
```

**Step 3: Run it to make sure it fails**

Run: `npm test -- tests/unit/css-modules-config.test.jsx`
Expected: FAIL. Vitest doesn't process CSS yet, so `className` is `statusItem`.

**Step 4: Write the config**

In `shared-config.js`, after `define`:

```js
/**
 * CSS Modules config shared by Vite and Vitest: CSS keeps kebab-case class
 * names, JS reads them as camelCase keys (styles.statusItem). Kebab-case
 * keys stay too, because helpers build names like `tier-${x}` and look
 * them up as styles[name].
 */
export const css = {
  modules: { localsConvention: 'camelCase' },
};
```

In `vite.config.js`: import `css` alongside `aliases, define`, add `css,` after `define,`, and **delete the whole `test: { … }` block**. Vitest reads `vitest.config.js`, so that block is dead.

In `vitest.config.js`: import `css`, add `css,` after `define,`, and add this inside `test`, after `setupFiles`:

```js
    // Vitest skips CSS by default, and an unprocessed module returns the key
    // as written (class="statusItem"). Non-scoped keeps the kebab-case name
    // tests query by.
    css: {
      include: [/\.module\.css$/],
      modules: { classNameStrategy: 'non-scoped' },
    },
```

**Step 5: Run the test to make sure it passes**

Run: `npm test -- tests/unit/css-modules-config.test.jsx`
Expected: PASS. If the composed class comes out in the other order, fix the expected string. Don't change the config.

**Step 6: Run the full suite and the build**

Run: `make all`
Expected: PASS.

**Step 7: Commit**

```bash
git add shared-config.js vite.config.js vitest.config.js tests/fixtures/css-modules tests/unit/css-modules-config.test.jsx
git commit -m "build(css): enable CSS Modules in Vite and Vitest" -m "camelCase and kebab-case keys, non-scoped class names under Vitest so tests keep querying kebab-case. Drops the dead test block from vite.config.js." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 1.2: Keep jscpd on JS only

**Files:** Modify `package.json` (the `dup` script).

**Step 1:** In the `dup` script, change `--ignore \"**/data/**\"` to `--ignore \"**/data/**,**/*.css\"`.

**Step 2:** Run `npm run dup`. Expected: passes, and the report lists no `css` format.

**Step 3: Commit**

```bash
git add package.json
git commit -m "build(dup): keep jscpd on JS as stylesheets move into src" -m "The existing CSS is 14% duplicate lines and CSS Modules copy some rules per component on purpose; jscpd never scanned css/ before." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 1.3: Reset in the base layer

**Files:**
- Create: `tests/unit/css-layer-order.test.js`
- Modify: `css/base.css`

**Step 1: Write the failing test**

```js
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Shared module rules have zero specificity (:where), and component CSS comes
// before base.css in the bundle, so an unlayered `* { padding: 0 }` would tie
// with them and win on order. In a layer, it loses to every unlayered rule.
describe('universal reset', () => {
  it('sits in the base layer', () => {
    expect(readFileSync('css/base.css', 'utf8')).toMatch(
      /@layer base\s*\{\s*\*\s*\{/
    );
  });
});
```

**Step 2:** Run `npm test -- tests/unit/css-layer-order.test.js`. Expected: FAIL.

**Step 3: Implement it.** In `css/base.css`, wrap only the `*` rule:

```css
@layer base {
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    scrollbar-width: thin;
    scrollbar-color: var(--color-primary) rgba(0, 255, 136, 0.1);
  }
}
```

**Step 4:** Run the test again. Expected: PASS. Then run `make all`.

**Step 5: Check by hand.** On the dev server, capture `title-1440` and `station-1440` and diff them against the baseline. Expected: no differences, because the `*` rule had the lowest specificity already.

**Step 6: Commit**

```bash
git add css/base.css tests/unit/css-layer-order.test.js
git commit -m "build(css): put the universal reset in a cascade layer" -m "Shared module rules have zero specificity and load before base.css, so an unlayered reset would beat them." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 1.4: Modal overlays found by attribute, not class

**Files:**
- Modify: `src/components/Modal.jsx:80`, `src/features/title-screen/ShipNamingDialog.jsx:45`, `src/features/narrative/NarrativeEventPanel.jsx:112`, `src/features/danger/DangerWarningDialog.jsx:91` (add `data-modal-overlay` next to `className="modal-overlay"`)
- Modify: `src/hooks/useClickOutside.js:37,51`, `src/features/station/PanelContainer.jsx:38`
- Test: `tests/unit/panel-click-outside.test.jsx:108-160`, `tests/unit/panel-container-escape.test.jsx:29`, `tests/unit/modal-component.unit.test.jsx`

**Step 1: Make the tests fail.** In both hook tests, change every simulated overlay from `<div className="modal-overlay">` to `<div data-modal-overlay>`, and change the test names from `.modal-overlay` to "a modal overlay". In `modal-component.unit.test.jsx`, add:

```jsx
it('marks its overlay for the click-outside and Escape guards', () => {
  render(<Modal isOpen onClose={() => {}} title="T">x</Modal>);
  expect(document.querySelector('[data-modal-overlay]')).not.toBeNull();
});
```

(Copy the props from an existing test in that file if `Modal`'s signature differs.)

**Step 2:** Run `npm test -- tests/unit/panel-click-outside.test.jsx tests/unit/panel-container-escape.test.jsx tests/unit/modal-component.unit.test.jsx`. Expected: FAIL.

**Step 3: Implement it.** Add `data-modal-overlay` to the four overlay `div`s. In `useClickOutside.js`, use `target.closest('[data-modal-overlay]')` and `document.querySelector('[data-modal-overlay]')`, and reword the comment on line 39 to say "no modal overlay". In `PanelContainer.jsx`, use `document.querySelector('[data-modal-overlay]')`. Keep the two separate queries. Update the comment, since the class half of "mix class and attribute" no longer applies; "Two queries keep each guard readable" is enough, or drop the sentence.

**Step 4:** Run the tests again. Expected: PASS. Then run `make all`.

**Step 5: Commit**

```bash
git add -A src tests
git commit -m "refactor: find modal overlays by data attribute" -m "Production hashes CSS Module class names, so a class lookup would break in the build while tests stay green." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 1.5: Mobile HUD found by attribute

**Files:**
- Modify: `src/features/hud/MobileHUD.jsx:78,107,113` (add `data-mobile-hud` to the bar, the backdrop and the expanded overlay)
- Modify: `src/hooks/useClickOutside.js:30-34`
- Test: `tests/unit/panel-click-outside.test.jsx`

**Step 1: Write the failing test** in `panel-click-outside.test.jsx`, modelled on the existing overlay test:

```jsx
it('does not call onClose when mousedown lands in the mobile HUD', () => {
  // Same harness as the modal overlay test above
  render(<Harness><div data-mobile-hud data-testid="hud">HUD</div></Harness>);
  fireEvent.mouseDown(screen.getByTestId('hud'));
  expect(onClose).not.toHaveBeenCalled();
});
```

Use whatever harness and `onClose` mock the file's other tests use.

**Step 2:** Run it. Expected: FAIL.

**Step 3: Implement it.** Replace the three-class `closest(...)` with `if (target.closest('[data-mobile-hud]')) return;`, and add the attribute to the three `MobileHUD` elements.

**Step 4:** Run `npm test -- tests/unit/panel-click-outside.test.jsx`, then `make all`. Expected: PASS.

**Step 5: Commit** with `-m "refactor: find the mobile HUD by data attribute"` and the Co-Authored-By line.

### Task 1.6: Starmap found by attribute

**Files:**
- Modify: `src/features/navigation/StarMapCanvas.jsx:559` (add `data-starmap`)
- Modify: `src/features/navigation/SystemPanel.jsx:121` (`closest('[data-starmap]')`)
- Test: `tests/integration/system-panel-a11y.integration.test.jsx`

**Step 1:** Find the test that keeps canvas focus (`grep -n starmap-container tests/integration/system-panel-a11y.integration.test.jsx`). Change its simulated container to `data-starmap`. Run the test. Expected: FAIL.

**Step 2:** Make the two source changes.

**Step 3:** Run the test, then `make all`. Expected: PASS. The other tests that mention `starmap-container` (`app-view-modes`, `title-screen-display`, `starmap-resource-cleanup`, `app-starmap-provider-integration`) query the DOM by class. That's still allowed, and they stay green.

**Step 4: Commit** with `-m "refactor: find the starmap by data attribute"` and the Co-Authored-By line.

### Task 1.7: App focus targets without classes

**Files:**
- Modify: `src/features/title-screen/TitleScreen.jsx:85` (`<div className="menu-buttons" data-title-menu>`)
- Modify: `src/App.jsx:164` (`document.querySelector('[data-title-menu] button')`)
- Modify: `src/App.jsx:184` (`document.querySelector('[aria-modal="true"]')`)

All eight danger panels already have `aria-modal="true"` (checked with `grep -c aria-modal src/features/danger/*.jsx`). In ENCOUNTER mode, the encounter panel is the only dialog on screen.

**Step 1:** Run `grep -rn "focus" tests | grep -i "title\|encounter"`. If a test covers focus on view change, make it fail by changing its fixture or expectation to the new hooks. If none does, add one to the TitleScreen test file:

```jsx
it('marks the menu so App can focus its first button', () => {
  // render TitleScreen the way the file's other tests do
  expect(document.querySelector('[data-title-menu] button')).not.toBeNull();
});
```

**Step 2:** Run it. Expected: FAIL. Then implement, run the test (PASS), and run `make all`.

**Step 3: Commit** with `-m "refactor: App focuses title and encounter dialogs without class selectors"` and the Co-Authored-By line.

### Task 1.8: Guard #3, no class selectors in JS

**Files:** Create `tests/unit/no-class-selectors-in-js.test.js`.

**Step 1: Write the test.** It must pass now that Tasks 1.4–1.7 are done.

```js
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Production hashes CSS Module class names and Vitest doesn't, so a class
// lookup passes every test and breaks in the build. Look elements up by id,
// role or data-* attribute instead.
const CALL =
  /\b(?:querySelector|querySelectorAll|closest)\(\s*(['"`])((?:(?!\1)[\s\S])*)\1/g;

/** @param {string} source */
export function classSelectorsIn(source) {
  return [...source.matchAll(CALL)]
    .map((m) => m[2])
    .filter((selector) =>
      /\.[A-Za-z_-]/.test(selector.replace(/\[[^\]]*\]/g, ''))
    );
}

describe('classSelectorsIn', () => {
  it('flags class selectors', () => {
    expect(classSelectorsIn("el.closest('#a .b')")).toEqual(['#a .b']);
  });
  it('ignores ids, attributes and dots inside attribute values', () => {
    expect(
      classSelectorsIn(`document.querySelector('[data-x="a.b"], #c')`)
    ).toEqual([]);
  });
});

describe('no class selectors in src', () => {
  const files = readdirSync('src', { recursive: true })
    .map((f) => join('src', String(f)))
    .filter((f) => /\.jsx?$/.test(f));

  it.each(files)('%s', (file) => {
    expect(classSelectorsIn(readFileSync(file, 'utf8'))).toEqual([]);
  });
});
```

Exporting from a test file might trip knip. If it does, drop the `export`.

**Step 2:** Make sure the guard can fail: temporarily put `.modal-overlay` back in `PanelContainer.jsx`, run the test (it should FAIL), then revert.

**Step 3:** Run `make all`, then commit with `-m "test: guard against class selectors in JS"` and the Co-Authored-By line.

### Task 1.9: Guard #2, module classes match their usage

**Files:** Create `tests/unit/css-module-usage.test.js`.

**Step 1: Write the test**

```js
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Classes reached only through a dynamic lookup (styles[expr]). Key: module
// path; value: the kebab-case class names that lookup can produce.
/** @type {Record<string, string[]>} */
const DYNAMIC = {};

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
const camel = (name) =>
  name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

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
    expect([...classesIn('.a-b > .c:hover { width: 0.5em; } @media (x) { .d {} }')]).toEqual(['a-b', 'c', 'd']);
  });
  it('resolves aliases and relative paths', () => {
    expect(resolveSpec('src/features/x/X.jsx', '@components/styles/p.module.css')).toBe('src/components/styles/p.module.css');
    expect(resolveSpec('src/features/x/X.module.css', '../../components/styles/p.module.css')).toBe('src/components/styles/p.module.css');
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
```

As in Task 1.8, drop the `export`s if knip objects. If Vitest refuses a `describe.each([])` with no modules yet, guard it with `if (modules.length)`. The helper tests keep the file non-empty.

**Step 2:** Run `npm test -- tests/unit/css-module-usage.test.js`. Expected: PASS. Only the helper tests run so far.

**Step 3:** Run `make all`, then commit with `-m "test: guard that CSS Module classes match their usage"` and the Co-Authored-By line.

### Task 1.10: Let the folder-scanning CSS tests find modules

`tests/unit/panel-mobile-width.test.js` reads every file in `css/panel/`, and `tests/unit/encounter-breakpoint-consistency.test.js` builds paths from bare file names. Both would quietly lose coverage as files move.

**Step 1:** In `panel-mobile-width.test.js`, replace the `readdirSync(dir)` source with both `css/panel/*.css` and every `src/**/*.module.css`:

```js
const stylesheets = [
  ...readdirSync('css/panel').map((f) => join('css/panel', f)),
  ...readdirSync('src', { recursive: true })
    .map((f) => join('src', String(f)))
    .filter((f) => f.endsWith('.module.css')),
].filter((f) => f.endsWith('.css'));
```

Then adapt the `flatMap` to read each `file` path directly. The selector regex already accepts `.panel`.

**Step 2:** In `encounter-breakpoint-consistency.test.js`, change each bare name into a path array that tries the module location first:

```js
const sheet = (name, module) =>
  existsSync(module) ? module : `css/panel/${name}.css`;
```

(Example: `sheet('combat', 'src/features/danger/CombatPanel.module.css')`.)

**Step 3:** Run both tests (PASS), then `make all`. Commit with `-m "test: CSS-text tests follow stylesheets into modules"` and the Co-Authored-By line.

---

## Phase 2: Shared styles

### Shared module decisions

A class goes into a shared module only when it's **one style** that several components use. Every selector in a shared module is wrapped in `:where()`, except `.fullscreen-mobile` (see "Where this plan departs"). Wrap the whole compound or complex selector: `:where(.panel-base.visible)`, `:where(.close-btn + h2)`, `:where(.station-btn):hover`. Fill these in lazily (departure 5): when a converting component needs one of these classes, copy its rules from the listed source in that same commit.

| Shared module (`src/components/styles/`) | Classes | Copied from | Users |
|---|---|---|---|
| `panel.module.css` | `panel-base`, `visible`, `close-btn` (with `.close-btn + h2` and its 600px rules), `fullscreen-mobile` | `css/variables.css` | `panel-base`: 8 danger panels, CargoManifest, Upgrades. `close-btn`: 21 panels. `fullscreen-mobile`: every full-screen panel |
| `portrait.module.css` | whole of `portrait.css` (`portrait-row`, `portrait`, `portrait-thumb`, `good-icon`, `scene-banner`, `star-banner`) | `css/panel/portrait.css` | Portrait, GoodIcon and ~25 others |
| `button.module.css` | `station-btn` (+ `:hover`, `:active`, mobile `min-height`), `secondary` (as `.station-btn.secondary`), `menu-btn`, `toolbar-icon` | `hud.css:741-767,787-789`; `refuel.css:214-222` (identical in repair and ship-status); `hud.css:925-960`; `hud.css:403` | station panels, PostCreditsStation, TitleScreen, App, CameraControls, MobileCameraToolbar |
| `modal.module.css` | `modal-overlay`, `hidden`, `modal-dialog`, `modal-content`, `modal-title`, `modal-actions` (+600px rules), `modal-confirm`, `modal-cancel` | `css/modals.css` | Modal, ShipNamingDialog, DangerWarning, Narrative, Upgrades, CargoStoragePicker, MissionCompleteNotifier |
| `validation.module.css` | `validation-message`, `error`, `warning` | the `.validation-message*` rules in refuel, repair, system-panel and trade, merged in `main.jsx` import order (later wins) | Dialogue, Finance, InfoBroker, Repair, SystemPanel, Trade, Upgrades |
| `condition-bar.module.css` | `condition-bar-container`, `condition-bar`, `condition-text`, the four `*-bar-container`/`*-bar` pairs | `hud.css:113-203`, minus the `.hud-row …` and `.repair-section …` variants (those go to HUD's and Repair's own modules through `composes`) | HUD ShipStatus, RepairPanel, ShipStatusPanel |
| `hud-section.module.css` | `hud-section`, `hud-row`, `hud-label`, `hud-value` | `hud.css:28-58` | ShipStatus, ResourceBar, DateDisplay, LocationDisplay, QuickAccessButtons |
| `endgame.module.css` | `endgame-panel` (incl. its children rules), `endgame-hero` | `endgame.css` | Epilogue, PavonisRun, PostCreditsStation |

**Not shared.** These stay local, and each user keeps its own definition: the `option-*`, `outcome*`, `status-*`, `prob-*`, `cost-label`/`cost-value`, `selection-prompt`, `risk-*`, `modifier-*` families; `cargo-list`/`stack-*`; `stat-row`; `info-row`/`station-info`/`station-actions`; `action-btn`; `connected-systems`; `modal-btn`.

**Only the three panels that style `.station-btn.secondary` get `buttonStyles.secondary`** (Refuel, Repair, ShipStatus). MissionBoard, InfoBroker and Upgrades render `station-btn secondary`, but today no rule gives them the secondary look. Drop `secondary` from their markup instead of picking up a new look.

### Panel module template

`src/components/styles/panel.module.css`, in its final form. Copy the bodies from `css/variables.css:189-209,233-243,292-319` and `245-264`/`266-289`.

```css
/* Shared panel look. Zero specificity (:where) so a panel's own module
   always overrides it: Vite emits a composes: dependency after the module
   that composes it, so source order can't be relied on. Not @layer: jsdom
   can't parse it, and every component test would fail. */
:where(.panel-base) {
  /* …variables.css:189-205… */
}

:where(.panel-base.visible) {
  display: block;
}

:where(.close-btn) {
  /* …variables.css:292-303… */
}

/* Panels put the pinned × just before their title; mirrored padding keeps
   a long title clear of it and still centered */
:where(.close-btn + h2) {
  padding-inline: calc(
    var(--close-button-size) + 2 * var(--close-button-padding)
  );
}

/* Touch-friendly close buttons on mobile (44px minimum per WCAG 2.5.5) */
@media (max-width: 600px) {
  :where(.close-btn) {
    min-width: 44px;
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :where(.close-btn + h2) {
    padding-inline: 44px;
  }
}

/* Not :where() and doubled on purpose: on phones this must beat each
   panel's own desktop and tablet size, which is a single class. */
/* Breakpoint: 600px matches --breakpoint-mobile (CSS vars can't be used in @media) */
@media (max-width: 600px) {
  .fullscreen-mobile.fullscreen-mobile {
    position: fixed;
    top: var(--mobile-hud-height, 0px);
    left: 0;
    width: 100%;
    height: calc(100% - var(--mobile-hud-height, 0px));
    max-height: none;
    transform: none;
    border-radius: 0;
    background-color: var(--bg-panel);
    padding-top: var(--panel-padding, 20px);
    overflow-y: auto;
    z-index: var(--z-fullscreen-mobile);
  }
}
```

A panel's root rule then reads:

```css
.panel {
  composes: panel-base fullscreen-mobile from '../../components/styles/panel.module.css';
  width: 500px; /* whatever #x-panel set */
}

.close-btn {
  composes: close-btn from '../../components/styles/panel.module.css';
  color: #ff6b6b; /* only if the panel overrode it */
}
```

with `className={`${styles.panel} ${panelStyles.visible}`}` on the root. A panel with no `.close-btn` override uses `panelStyles.closeBtn` directly.

**`visible` comes from the module that sets `display: none`.** A panel that composes `panel-base` uses `panelStyles.visible` and drops its own `.visible` rule, which only repeated `display: block`. A panel that doesn't compose `panel-base` (Refuel, Trade, Repair, Finance, InfoBroker, MissionBoard, ShipStatus, Dialogue, HUD, StationMenu) keeps its local `.panel.visible` and uses `styles.visible`. Mixing them up leaves the panel `display: none` in the browser while every test passes, because Vitest renders both as plain `visible`.

If a panel's own 600px rule needs to override a property that `.fullscreen-mobile` sets, write it as `.panel.panel` and comment why. The 570px snapshot diff will show you when that's needed.

### Leak inventory

These are rules from **another component's** stylesheet that match each component's markup today. Use it to know what a component will lose when it's converted, and especially to copy pseudo-class rules, which snapshots can't see. Classes covered by the shared modules above (`panel-base`, `visible`, `close-btn`, portrait classes, `station-btn`, modal classes, `validation-message`, condition bars) are left out.

| Component | Borrowed rules (source sheet: selectors) | Action |
|---|---|---|
| PirateEncounter | mechanical-failure: `.status-grid .status-item .status-label .status-value`; outcome: `.modifiers-list` | **Don't restore: these are bugs 1 and 2** |
| Negotiation | mechanical-failure: `.status-grid .status-item .status-label .status-value` | **Don't restore: bug 3** |
| PirateEncounter, Negotiation, Combat, Inspection, MechanicalFailure, DistressCall | each other's `options-list`, `option-*`, `outcome`, `outcome.success/.failure/.guaranteed/.risk/.warning`, `outcome-label/-text`, `prob-*`, `probability-display`, `cost-*`, `selection-prompt`, `status-*` | Restore whatever the snapshot diff shows |
| PirateEncounter | combat: `.option-disabled-reason` | copy |
| MechanicalFailure | pirate-encounter: `.ship-status`, `.status-value.critical`; repair: `.repair-options` | copy |
| Combat | outcome: `.modifier-item`, `.modifier-name` | copy |
| Inspection | danger-warning: `.risk-label`, `.risk-value`; trade: `.cargo-list` | copy |
| DangerWarning | inspection: `.risk-label`, `.risk-value` | copy |
| DistressCall | dialogue: `.choices-list`; inspection: `.warning-text` | copy |
| Dialogue | distress-call: `.choices-list`; repair: `.npc-info` | copy |
| Trade | cargo-manifest: `.cargo-capacity-display` and its `.capacity-label`/`.capacity-units` | copy |
| CargoManifest | hud: `.action-btn` (+ `:hover:not(:disabled)`, `:disabled`, `.secondary`, `.secondary:hover:not(:disabled)`); trade: `.cargo-capacity-display`, `.capacity-label` | copy |
| CargoStoragePicker | trade: `.cargo-list .cargo-empty .cargo-stack .stack-info .stack-name .stack-details .stack-actions` | copy |
| Upgrades | refuel: `.cost-row .cost-label .cost-value` | copy |
| Refuel, Upgrades | inspection/mechanical-failure/distress-call: `.cost-label`, `.cost-value` | diff decides |
| SystemPanel | hud: `.connected-systems`; modals: `.modal-btn` (+ `:hover`, `:focus`) | copy |
| StatsSection | endgame: `.stat-row`, `.stat-row:last-child` | copy |
| NotificationContainer | hud: `.notification` (+ `-error/-success/-info`, `.fade-out`) | merge with notification.css |
| PostCreditsStation | hud: `#station-interface`, `#station-interface.visible`, `.station-info`, `.station-info .info-row`, `.station-info .label`, `.station-actions` | copy |
| App | dev-admin: `#dev-admin-btn` (+ `:hover`); hud: `.menu-btn` | `.dev-admin-btn` to `App.module.css`; `menu-btn` to `button.module.css` |
| 6 option-button panels | base.css: `button.combat-option`, `button.tactical-option`, `button.negotiation-option`, `button.inspection-option`, `button.moral-choice`, `button.repair-option` | put the reset (`font: inherit; color: inherit; text-align: left; width: 100%; appearance: none`) at the top of that class's rule in the module |

Classes rendered with **no rule anywhere**: delete them from the JSX, unless a test queries them. In that case keep them as plain string literals. Known ones: `karma-changes`, `reputation-changes`, `resource-changes` (Outcome); `discount-*`, `intelligence-*`, `market-data-section`, `original-cost`, `rumor-*` (InfoBroker); `mission-disabled-reason`, `passenger-*` (MissionBoard); `finance-note`; `cannibalize-section`; `mission-cargo-label`, `trade-bonus-note`; `capacity-breakdown`; `achievements-list`; `credits-section`; `mission-complete-*`, `withholding-line`; `quest-mission`; `star-finder-select`, `expanded` (CameraControls); `app-container`; the `hud-ship`/`hud-finances`/`hud-time`/`hud-location` modifiers; Card's `card-*` (no CSS; Card is unused, so leave Card alone).

Dead rules to drop while converting (no markup renders them): `#hud …`, `.jump-info`, `.hud-actions` (hud.css), `.event-modal-*`, `.critical-damage-modal` (modals.css), `.section-base`, `.button-base`, `.button-primary`, `.button-secondary` (variables.css, at clean-up), `.panel-container` (base.css, at clean-up). Guard #2 lists any others.

### Task 2.1: Portrait and GoodIcon

**Files:**
- Create: `src/components/styles/portrait.module.css`
- Modify: `src/features/portraits/Portrait.jsx`, `src/features/portraits/GoodIcon.jsx`

**Step 1:** Create `portrait.module.css` with `:where()`-wrapped selectors, holding only the rules Portrait and GoodIcon need for now: `.portrait`, `.good-icon`, and the 600px `.portrait { width: 96px; height: 96px; }`. The `portrait-row`, `portrait-thumb` and `scene-banner` rules come over with their first converted user. `css/panel/portrait.css` stays as it is until clean-up.

**Step 2:** In `Portrait.jsx`, use `import portraitStyles from '@components/styles/portrait.module.css';` and default `className = portraitStyles.portrait`. In `GoodIcon.jsx`, use `portraitStyles.goodIcon`.

**Step 3:** Run `npm test` (guard #2 now checks a module) and `npm run typecheck`. Typecheck proves `vite/client` types `*.module.css`. Expected: PASS. If typecheck complains about the import, stop and fix `jsconfig.json` before going on.

**Step 4:** Do the snapshot check. Expected transitional differences: at 570px, `.portrait-row:has(> .portrait)` no longer matches in unconverted components, so their portraits stop stacking. Log them; each conversion clears its own.

**Step 5:** Run `make all`, then commit with `-m "refactor(css): Portrait and GoodIcon use a shared portrait module"` and the Co-Authored-By line.

---

## The conversion procedure (CP)

Every task in Phases 3 and 4 runs these steps for the files the task names.

1. **Move:** `git mv <source.css> <target.module.css>`. When a task splits a sheet, create the target and cut the section over instead.
2. **Strip:** delete `@import './variables.css';` / `@import '../variables.css';`.
3. **Ids to classes:** `#x-panel` → `.panel`; `#x-panel.visible` → `.panel.visible`, or drop it if the panel composes `panel-base` (see "`visible` comes from the module that sets `display: none`"); `#x-panel .foo` → `.foo`. Keep the `id` attribute in the JSX.
4. **Shared:** for `panel-base`, `close-btn` and full-screen, use `composes:` (see the panel template). Pull any other shared class from its module, adding it to the module first if it isn't there yet (Phase 2 table). The panel's old `#x-panel .close-btn` overrides become a local `.close-btn { composes: … }`.
5. **Resets:** if the leak inventory lists a `base.css` button reset for this component, add it to the class's rule.
6. **Load:** remove the global import from `src/main.jsx` (or the component's own `import '@css/…'`). Add `import styles from './X.module.css';` and any shared imports. Lint sorts them into the CSS group.
7. **JSX:** `className="foo bar"` becomes ``className={`${styles.foo} ${styles.bar}`}``. Conditional classes become ``${styles.foo}${cond ? ` ${styles.on}` : ''}`` or `[styles.foo, cond && styles.on].filter(Boolean).join(' ')`. Helpers that return a class-name suffix (`getConditionClass`, `getRiskLevel`, `` `tier-${x}` ``, …) become `styles[helper(x)]`; kebab-case results work, because the config exports kebab-case keys too. Add every class that lookup can produce to `DYNAMIC` in `tests/unit/css-module-usage.test.js`.
8. **No-rule classes:** apply the rule under the leak inventory.
9. **Dead rules:** run `npm test -- tests/unit/css-module-usage.test.js`. Delete every rule it reports as unused, unless the rule styles another component's markup. Then move it into that component as a variant (see CustomSelect).
10. **CSS-text tests:** run `npm test`. A test that reads the old path fails; that's your red step. Repoint it at the module, translating `#x-panel` to `.panel` in its expectations. A test moves in the same commit that removes the rule it reads.
11. **Check:** run `npm test`, `npm run typecheck` and `npm run lint`, then the snapshot check (desktop and 570px) for the task's scenes and every scene the leak inventory links to it. Restore the differences, and update the log.
12. **Commit:** run `make all`, then `git add -A src css tests`, then `git commit -m "refactor(css): <Component> styles become a CSS Module" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.

---

## Phase 3: The panels with the visible bugs

### Task 3.1: Mechanical Failure

- **Move:** `css/panel/mechanical-failure.css` → `src/features/danger/MechanicalFailurePanel.module.css`
- **Component:** `src/features/danger/MechanicalFailurePanel.jsx` (`getConditionClass` → `styles[…]` + `DYNAMIC`)
- **Shared:** panel (`panel-base`, `visible`, `close-btn`, `fullscreen-mobile`); portrait (add `portrait-row` and its child rules); `buttonStyles` not needed
- **Copy:** `.ship-status`, `.status-value.critical` from pirate-encounter.css; `.repair-options` from repair.css; the `button.repair-option` reset
- **Tests:** `encounter-breakpoint-consistency` (already path-tolerant)
- **Scenes:** `preview-mechanical-failure`, plus every other `preview-*` scene
- **Expected:** Mechanical Failure itself has no differences, and its status boxes **stay stacked**. Pirate Encounter and Negotiation lose the stacking from `.status-item`: those are **intended fixes 1 and 3**. Record them under "Intended differences". Other encounter panels may lose `option-*` properties; log those.

### Task 3.2: Outcome

- **Move:** `css/panel/outcome.css` → `src/features/danger/OutcomePanel.module.css`
- **Component:** `src/features/danger/OutcomePanel.jsx`
- **Shared:** panel; portrait
- **Tests:** delete `tests/unit/outcome-css-scoping.test.js` (modules make the collision impossible); repoint `label-value-spacing-css.test.js`'s outcome half
- **Expected:** Pirate Encounter's Active Modifiers stop rendering as full-width bars: **intended fix 2**. Combat loses `.modifier-item`/`.modifier-name`; log it, and Task 4.1 restores it.

### Task 3.3: Pirate Encounter

- **Move:** `css/panel/pirate-encounter.css` → `src/features/danger/PirateEncounterPanel.module.css`
- **Component:** `src/features/danger/PirateEncounterPanel.jsx` (`getConditionClass` → dynamic)
- **Shared:** panel; portrait
- **Copy:** `.option-disabled-reason` from combat.css; the `button.tactical-option` reset. **Don't** copy the `status-*` rules from mechanical-failure.css or `.modifiers-list` from outcome.css.
- **Check:** the stacking snippet now leaves out Pirate's status boxes and modifiers.

### Task 3.4: Negotiation

- **Move:** `css/panel/negotiation.css` → `src/features/danger/NegotiationPanel.module.css`
- **Component:** `src/features/danger/NegotiationPanel.jsx`
- **Shared:** panel; portrait
- **Copy:** the `button.negotiation-option` reset. **Don't** copy mechanical-failure's `status-*`.
- **Tests:** delete `tests/unit/condition-class-scoping-css.test.js` (same reason as outcome-css-scoping); `negotiation-requirement-text.test.jsx` if it reads the sheet.

### Task 3.5: Danger Warning (with the button-row fix)

**Files:**
- Move: `css/panel/danger-warning.css` → `src/features/danger/DangerWarningDialog.module.css`
- Modify: `src/features/danger/DangerWarningDialog.jsx` (drop `import '@css/panel/danger-warning.css'`; `getRiskLevel` → dynamic)
- Shared: panel; portrait; modal (`modal-overlay`)
- Copy: `.risk-label`, `.risk-value` from inspection.css
- Tests: repoint `danger-warning-icon-width.test.js`; create `tests/unit/danger-warning-actions-layout.test.js`

**Step 1:** Run CP steps 1–12, without committing. Commit the conversion on its own first:
`git commit -m "refactor(css): Danger Warning styles become a CSS Module" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`

**Step 2: Write the failing test**

```js
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Proceed and Cancel Jump stacked on desktop, where they fit side by side.
// Phones keep the column, with full-width buttons.
const css = readFileSync(
  'src/features/danger/DangerWarningDialog.module.css',
  'utf8'
);
const phone = css.split('@media (max-width: 600px)')[1] ?? '';

describe('Jump Warning action buttons', () => {
  it('sit in a row on desktop', () => {
    expect(css).toMatch(/\.warning-actions\s*\{[^}]*flex-direction:\s*row;/);
  });

  it('stack on phones', () => {
    expect(phone).toMatch(/\.warning-actions\s*\{[^}]*flex-direction:\s*column;/);
  });
});
```

**Step 3:** Run it. Expected: FAIL.

**Step 4: Implement it.** In the base `.warning-actions` rule, change `flex-direction: column;` to `flex-direction: row;` and add `justify-content: center;`. In the 600px block's `.warning-actions`, add `flex-direction: column;` and `align-items: stretch;`.

**Step 5:** Run the test (PASS), then `make all`. In the browser at 1440px, Proceed and Cancel Jump sit side by side; at 570px they stack full width. Record this as **intended fix 4**.

**Step 6: Commit** with `-m "fix(css): Jump Warning buttons sit side by side on desktop"` and the Co-Authored-By line.

---

## Phase 4: The remaining components

Run the CP once per task, one commit each. Inventory notes are in the leak table. Module paths sit next to the component.

| Task | Source → module | Component(s) | Shared | Notes; CSS-text tests to repoint |
|---|---|---|---|---|
| 4.1 | `css/panel/combat.css` → `danger/CombatPanel.module.css` | CombatPanel | panel, portrait | copy `.modifier-item/.modifier-name`; `button.combat-option` reset; dynamic `getConditionClass` |
| 4.2 | `inspection.css` → `danger/InspectionPanel.module.css` | InspectionPanel | panel, portrait | copy `.risk-*`, `.cargo-list`; `button.inspection-option` reset; dynamic `getReputationClass` |
| 4.3 | `distress-call.css` → `danger/DistressCallPanel.module.css` | DistressCallPanel | panel, portrait | copy `.choices-list`, `.warning-text`; `button.moral-choice` reset; dynamic resource/karma/reputation classes; `distress-choice-selected-hover` |
| 4.4 | `refuel.css` → `refuel/RefuelPanel.module.css` | RefuelPanel | panel (`close-btn`, `fullscreen-mobile`), portrait (`scene-banner`), button (`station-btn`, `secondary`), validation | `validationClass` → validation module |
| 4.5 | `repair.css` → `repair/RepairPanel.module.css` | RepairPanel | panel, portrait, button, validation, **condition-bar (create it)** | `.repair-section .condition-bar-container` etc. become local classes that `composes:` the shared ones; `panel-title-close-clearance` (repair half) |
| 4.6 | `ship-status.css` → `ship-status/ShipStatusPanel.module.css` | ShipStatusPanel | panel, portrait (`portrait-thumb`), button, condition-bar | `.quirk-header > .portrait-thumb` → local `.quirk-portrait { composes: portrait-thumb from …; margin-right: 0; }` |
| 4.7 | `finance.css` → `finance/FinancePanel.module.css` | FinancePanel | panel, portrait, button, validation | `.finance-buttons .station-btn` → local composes; `finance-button-height`, `finance-button-min-width` |
| 4.8 | `info-broker.css` → `info-broker/InfoBrokerPanel.module.css` | InfoBrokerPanel | panel, portrait, button, validation | drop `secondary` from its markup (see Phase 2) |
| 4.9 | `mission-board.css` → `missions/MissionBoardPanel.module.css` | MissionBoardPanel | panel, portrait, button | dynamic `feasibility-*`; drop `secondary`; `mission-accept-btn-disabled`, `mission-board-panel-css` |
| 4.10 | `trade.css` → `trade/TradePanel.module.css` | TradePanel | panel, portrait, validation | copy `.cargo-capacity-display` rules; `trade-event-line-css`, `panel-title-close-clearance` (trade half) |
| 4.11 | `cargo-manifest.css` → `cargo/CargoManifestPanel.module.css` | CargoManifestPanel | panel (`panel-base`), portrait | copy `.action-btn*`, `.cargo-capacity-display`; `.cargo-manifest-name .portrait-thumb` → local composes |
| 4.12 | `cargo-storage.css` → `cargo-storage/CargoStoragePicker.module.css` | CargoStoragePicker | modal (`modal-actions/confirm/cancel`) | copy the trade `cargo-*`/`stack-*` rules; `cargo-storage-picker-css` (both halves) |
| 4.13 | `upgrades.css` → `upgrades/UpgradesPanel.module.css` | UpgradesPanel | panel (`panel-base`), portrait, button, modal, validation | copy refuel's `.cost-row/.cost-label/.cost-value`; drop `secondary` |
| 4.14 | `dialogue.css` → `dialogue/DialoguePanel.module.css` | DialoguePanel | panel, portrait, validation | copy `.choices-list`, `.npc-info`; dynamic `tier-*`; `dialogue-mobile-animation`, `dialogue-panel-mobile-width` |
| 4.15 | `system-panel.css` + `css/system-event-info.css` → `navigation/SystemPanel.module.css` (one module; concatenate) | SystemPanel | panel, portrait (`portrait-thumb`, `scene-banner`, `star-banner`), validation | copy `.connected-systems`, `.modal-btn*`; dynamic `danger-*`; `system-panel-css` |
| 4.16 | `narrative-event.css` → `narrative/NarrativeEventPanel.module.css` | NarrativeEventPanel | panel (`fullscreen-mobile`), portrait, modal (`modal-overlay`) | copy `.centered-panel` (variables.css:211-231) into the module as part of `.panel`; drop the component's `@css` import; `narrative-panel-centered` |
| 4.17 | `instructions.css` → `instructions/InstructionsModal.module.css` | InstructionsModal | portrait | — |
| 4.18 | `achievements.css` → one module per component: `AchievementsList`, `StatsSection`, `AchievementToast`, `AchievementsModal` (if it renders any class) | 4 files | portrait (`portrait-thumb`) | no class overlaps between the four, so split the rules by user; dynamic `badge-tier-*`; StatsSection copies `.stat-row`; AchievementToast copies `@keyframes slideIn` and `fadeOut` from `hud.css:825-846` (modules localise animation names, so a keyframe in another file no longer matches) |
| 4.19 | `css/modals.css` → `components/Modal.module.css` (Modal-only: `modal-body`, `modal-header`, `modal-close*`, `modal-message`) | Modal | modal | the multi-user rules should already be in `modal.module.css`, so move whatever is left; `modal-actions-spacing`, `modal-close-position`, `modal-mobile` follow their rules |
| 4.20 | (from modals.css) → `title-screen/ShipNamingDialog.module.css` | ShipNamingDialog | modal | `modal-description`, `ship-naming-*`, `ship-name-*`, `suggestion*` |
| 4.21 | (from modals.css) → `missions/MissionCompleteNotifier.module.css` | MissionCompleteNotifier | modal, portrait | `passenger-delivery-info`. When 4.19–4.21 are done, `css/modals.css` is empty: delete it, with its `main.jsx` import, in 4.21 |
| 4.22 | `css/custom-select.css` → `components/CustomSelect.module.css` | CustomSelect | — | **TDD variant**, see Task 4.22 below |
| 4.23–4.36 | `css/hud.css` split, see Task 4.23 below | | | |
| 4.37 | `css/notification.css` + `hud.css:791-846` → `components/NotificationContainer.module.css` | NotificationContainer | — | dynamic `notification-*`; check whether AchievementToast renders `notification` (inventory says one class); give it its own copy if it does |
| 4.38 | `css/starmap-scene.css` → `navigation/StarMapCanvas.module.css` | StarMapCanvas | — | `:global(canvas)` for the Three.js canvas, if a rule targets it |
| 4.39 | `dev-admin.css` → `dev-admin/DevAdminPanel.module.css` | DevAdminPanel | panel (`close-btn`) | `#dev-admin-btn` rules go to App (4.45); dynamic `zone-*`; `<CustomSelect variant="dev-admin">`; `sticky-header-offset` (dev-admin half) |
| 4.40 | `dev-panel-preview.css` → `dev-admin/DevPanelPreview.module.css` | DevPanelPreview | — | drop its `@css` import; delete `.dev-preview-container .panel-base { display: block; }`: it reaches into the previewed panels, which all render `visible` anyway, so it does nothing (confirm with the `preview-*` snapshot diff) |
| 4.41 | `src/features/endgame/endgame.css` → `endgame/EndCredits.module.css` + `endgame.module.css` (shared: `endgame-panel`, `endgame-hero`) | EndCredits | portrait | `credits-cast-row-alignment`, `label-value-spacing-css` (endgame half) |
| 4.42 | (endgame.css) → `endgame/Epilogue.module.css` | Epilogue | endgame | drop the no-rule `visible` |
| 4.43 | (endgame.css) → `endgame/PavonisRun.module.css`; `.endgame-panel .btn*` → `components/Button.module.css` | PavonisRun, Button | endgame | Button: `styles.btn` replaces the literal `btn`; keep the unstyled `btn-${variant}` and `btn-disabled` literals (`css-class-names-preserved` asserts them). Add a `compact` prop for `.endgame-choices .btn`, used by PavonisRun's YES/NOT YET. `endgame-button-height`, `pavonis-run.test.jsx` |
| 4.44 | (endgame.css rest) → `endgame/PostCreditsStation.module.css` | PostCreditsStation | endgame, button | its station look (`#station-interface`→`.station-interface`, `.station-info*`, `.station-actions`) was already copied into `PostCreditsStation.module.css` in Task 4.34, when hud.css lost those rules; add the endgame.css rest to that module. Delete the now-empty `endgame.css` and the four component imports of it |
| 4.45 | `base.css` `.skip-link*`, `dev-admin.css` `#dev-admin-btn*` → `src/App.module.css` | App, PanelContainer | button (`menu-btn`) | App: `.dev-admin-btn` (keep `id`), `.skip-link`. PanelContainer: drop the empty `panel-container` class |

### Task 4.22: CustomSelect variants (TDD)

**Files:**
- Move: `css/custom-select.css` → `src/components/CustomSelect.module.css`
- Modify: `src/components/CustomSelect.jsx`, `src/features/dev-admin/DevAdminPanel.jsx` (its 5 `<CustomSelect>`s)
- Test: the CustomSelect test file (`grep -rl "CustomSelect" tests`)

**Step 1: Write the failing tests**

```jsx
it.each([
  ['toolbar', 'toolbar'],
  ['dev-admin', 'dev-admin'],
])('variant %s adds its class to the root', (variant, cls) => {
  const { container } = render(
    <CustomSelect variant={variant} options={[]} value="" onChange={() => {}} aria-label="x" />
  );
  expect(container.firstElementChild?.classList.contains(cls)).toBe(true);
});
```

**Step 2:** Run it. Expected: FAIL.

**Step 3: Implement it.** In the module, rewrite `.dev-admin-control .custom-select` as `.dev-admin` and `.dev-admin-control .custom-select-trigger` as `.dev-admin .custom-select-trigger`. Add the toolbar variant, moved from `hud.css:1230-1252`:

```css
/* The mobile toolbar sits at the bottom of the screen, so its list opens
   upward instead of below the viewport. */
.toolbar .custom-select-trigger { /* …hud.css:1230-1239… */ }
.toolbar .custom-select-dropdown { top: auto; bottom: 100%; margin: 0 0 2px; max-height: 50vh; }
/* iOS Safari zooms the page when an input under 16px gets focus; the
   mobile value of --font-size-normal is 16px. */
.toolbar .custom-select-filter { font-size: var(--font-size-normal); }
```

In `CustomSelect.jsx`, add `variant` to the JSDoc (`'toolbar' | 'dev-admin'`) and:

```jsx
const VARIANT_CLASS = { toolbar: styles.toolbar, 'dev-admin': styles.devAdmin };
// …
<div className={[styles.customSelect, variant && VARIANT_CLASS[variant], className].filter(Boolean).join(' ')} …>
```

Convert the other classes as in the CP (`selected`/`focused` modifiers included). Pass `variant="dev-admin"` at the five DevAdmin call sites (the `.dev-admin-control` rules leave `dev-admin.css` now, so DevAdmin keeps working before Task 4.39). Leave `hud.css:1230-1252` alone until Task 4.32. If no caller is left passing `className` (CameraControls' `star-finder-select` has no rule), remove the prop.

**Step 4:** Run the tests, then the snapshot check on `dev-admin` and `orbit`. Then `make all` and commit.

### Task 4.23 onward: split `css/hud.css`

One commit per component, in this order. Each commit cuts its section out of `hud.css`. The section line numbers below match the file as it is now, so re-find them by their section comment. Delete `hud.css` and its `main.jsx` import with the last one.

| Task | Section(s) of hud.css | Module | Component | Notes; tests |
|---|---|---|---|---|
| 4.23 | `.hud-section/.hud-row/.hud-label/.hud-value` (28-58) | `components/styles/hud-section.module.css` (shared, `:where()`) + `hud/HUD.module.css` (`#game-hud`, 5-27 → `.hud`) | HUD | `hud-layout`, `hud-scrollbar` (hud half), `css-z-index-hierarchy` (hud half), `mobile-css-variables` (its `#game-hud` part); drop the dead `#hud …`, `.jump-info`, `.hud-actions` rules here |
| 4.24 | Ship Name (59-72), condition bars (113-203, HUD parts) | `hud/ShipStatus.module.css` | ShipStatus | condition-bar module already exists (4.5); `.hud-row .condition-bar-container` → local composes; `condition-bar-colors` |
| 4.25 | — | `hud/ResourceBar.module.css` | ResourceBar | hud-section only; drop the no-rule `hud-finances` |
| 4.26 | — | `hud/DateDisplay.module.css` (only if it has its own rules) | DateDisplay | hud-section only |
| 4.27 | — | `hud/LocationDisplay.module.css` (likewise) | LocationDisplay | hud-section only |
| 4.28 | Quick Access (73-112) | `hud/QuickAccessButtons.module.css` | QuickAccessButtons | |
| 4.29 | `.rumor-alert` (1069-1085) | `hud/RumorAlert.module.css` | RumorAlert | portrait (`portrait-thumb`) |
| 4.30 | Active Missions (999-1068, 1095-1100) | `hud/ActiveMissions.module.css` | ActiveMissions | `active-missions-hud-css` |
| 4.31 | Mobile HUD (1101-1186) | `hud/MobileHUD.module.css` | MobileHUD | keep the `data-mobile-hud` attributes; `mobile-hud-css` |
| 4.32 | Mobile camera toolbar (1187-1292, minus the CustomSelect rules already moved) | `navigation/MobileCameraToolbar.module.css` | MobileCameraToolbar | `<CustomSelect variant="toolbar">`; `toolbar-icon` → button module; `mobile-camera-toolbar-css` |
| 4.33 | Settings / `#camera-controls` (362-536), `.settings-star-finder` (1086-1092) | `navigation/CameraControls.module.css` | CameraControls, RotationSpeedSlider (gets its class through its `className` prop) | `.achievements-toggle`, `.camera-controls-toggle`; `toolbar-icon` from button module; drop `expanded`/`star-finder-select`; `camera-controls-css` |
| 4.34 | Station interface (537-616, 741-790) | `station/StationMenu.module.css` | StationMenu | composes `fullscreen-mobile` (and keep its own `padding-bottom` safe-area tweak); button (`station-btn`); portrait; `station-header-opaque`, `station-mobile`, `station-mobile-layering`, `sticky-header-offset` (hud half) |
| 4.35 | Station people (617-740) | `station/StationPeople.module.css` | StationPeople | `.npc-btn .portrait-thumb` → local `.npc-portrait { composes: portrait-thumb from …; grid-column: 1; grid-row: 1 / span 2; margin-right: 0; }`; dynamic `tier-*`; `npc-tier-badge-css` |
| 4.36 | Title screen (847-998) | `title-screen/TitleScreen.module.css` | TitleScreen | `menu-btn` → button module (App needs it too); keep `data-title-menu`; `title-screen-mobile` |

Notifications (791-846) go with Task 4.37. Connected Systems (259-321) and `.action-btn` (322-361) have already been copied into SystemPanel (4.15) and CargoManifest (4.11). Delete them from `hud.css` in Task 4.23.

---

## Phase 5: Clean-up

### Task 5.1: Only two global stylesheets

**Files:**
- Create: `tests/unit/css-global-stylesheets.test.js`
- Delete: `css/panel/` (whatever is left, at least `portrait.css`), any remaining component sheet in `css/`
- Modify: `css/variables.css`, `css/base.css`, `src/main.jsx`
- Repoint: `encounter-fullscreen-mobile`, `station-panel-fullscreen-mobile`, `mobile-panel-consolidated`, `narrative-panel-mobile`, `panel-base-mobile`, `panel-base-mobile-width`, `panel-background-opaque`, `close-button-touch-target`, `centered-panel-class`, `danger-warning-mobile-zindex`, `panel-title-close-clearance` (variables half), `camera-controls-css` (variables half), `station-mobile-layering` (variables half), `mobile-safe-area`, `mobile-css-variables`

**Step 1: Write guard #1**

```js
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every other stylesheet is a CSS Module, so one component's class names
// can't restyle another's.
const GLOBAL = ['css/variables.css', 'css/base.css'];

describe('global stylesheets', () => {
  it('are only variables.css and base.css', () => {
    const offenders = ['css', 'src']
      .flatMap((dir) =>
        readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f)))
      )
      .filter(
        (f) =>
          f.endsWith('.css') && !f.endsWith('.module.css') && !GLOBAL.includes(f)
      );
    expect(offenders).toEqual([]);
  });
});
```

**Step 2:** Run it. Expected: FAIL, listing `css/panel/portrait.css` and anything else left over.

**Step 3: Implement the clean-up**
- Delete `css/panel/` and every leftover global sheet.
- `src/main.jsx`: keep only `import '@css/base.css';`.
- `css/variables.css`: keep `:root` and its 600px `:root` block only. Delete `.panel-base*`, `.centered-panel*`, `.close-btn*`, both full-screen blocks and the unused `.section-base` and `.button-*` rules. By now every converted panel gets these from `panel.module.css`, or has its own copy.
- `css/base.css`: delete the `button.combat-option, …` reset block (each module has it now), `.skip-link*` (moved in 4.45) and `.panel-container`. Keep `@import './variables.css'`, because that import is how the tokens load.
- Check every full-screen panel module composes `fullscreen-mobile`: `grep -L "fullscreen-mobile" src/features/**/*Panel.module.css src/features/station/StationMenu.module.css src/features/dialogue/*.module.css` should list only the panels that weren't full-screen in `variables.css` before.

**Step 4: Repoint the variables.css tests.** The consolidated-block tests (`encounter-fullscreen-mobile`, `station-panel-fullscreen-mobile`, `mobile-panel-consolidated`, `narrative-panel-mobile`) now check two things. First, `src/components/styles/panel.module.css` has the `.fullscreen-mobile` rule inside a 600px media query, with `top: var(--mobile-hud-height`, `z-index: var(--z-fullscreen-mobile)` and `background-color`. Second, each listed panel's module composes `fullscreen-mobile`. Replace each `'#refuel-panel'`-style selector with that panel's module path. A class entry in that list is deleted during Phase 4 once its class stops rendering, so its panel's module must be added here at the same time:

```js
const PANEL_MODULES = {
  refuel: 'src/features/refuel/RefuelPanel.module.css',
  // Its .ship-status-panel entry left variables.css in Task 4.6, when the
  // class stopped rendering
  shipStatus: 'src/features/ship-status/ShipStatusPanel.module.css',
  // Likewise .dialogue-panel, in Task 4.14
  dialogue: 'src/features/dialogue/DialoguePanel.module.css',
  // Likewise .system-panel, in Task 4.15
  systemPanel: 'src/features/navigation/SystemPanel.module.css',
  // #station-interface's phone rule lived in hud.css, not variables.css,
  // but it now composes the same rule
  stationMenu: 'src/features/station/StationMenu.module.css',
  postCreditsStation: 'src/features/endgame/PostCreditsStation.module.css',
  // …one entry per panel the old test listed
};
it.each(Object.entries(PANEL_MODULES))('%s goes full-screen on phones', (_, path) => {
  expect(readFileSync(path, 'utf8')).toMatch(/composes:[^;]*fullscreen-mobile/);
});
```

`panel-base-mobile-width` asserted `#upgrades-panel`/`#cargo-manifest-panel` in the selector list. Rewrite it to assert that the full-screen rule is the doubled `.fullscreen-mobile.fullscreen-mobile` and sets `width: 100%`, and that Upgrades and CargoManifest compose it. Its comment should say why the class is doubled. `close-button-touch-target`, `panel-background-opaque`, `centered-panel-class` and the variables halves of the others follow their rules to `panel.module.css` or to the module that now holds them.

**Step 5:** Run `npm test` (all PASS, guard #1 included), then `make all`.

**Step 6: Snapshot check, all scenes, both widths.** The only differences allowed are the five intended fixes. `## Open transitional differences` in the log must be empty.

**Step 7: Commit** with `-m "refactor(css): only variables.css and base.css stay global"`, `-m "Deletes css/panel and the component sheets in css/, moves the shared panel rules out of variables.css, and guards that no other global stylesheet comes back."` and the Co-Authored-By line.

### Task 5.2: Production checks (manual, no commit unless something breaks)

1. Run `npm run build && npm run preview` at 1440px:
   - Open a station panel and then a modal over it (Upgrades → buy). Escape and click-outside close the modal, not the panel.
   - Trigger an encounter: the panel's first button has focus. Go back to the title screen: Continue/New Game has focus.
   - Open each portaled modal by hand: Upgrades, Dialogue, Station menu, Instructions, Achievements.
2. At 570px, in the production preview:
   - Mobile toolbar → Find: the list opens upward, and focusing the filter doesn't zoom the page.
   - Dev Admin selects render with the dev-admin variant.
   - Tap inside the mobile HUD bar while a panel is open: the panel stays open.
3. Snapshot the production preview for `station-1440`, `preview-pirate-1440` and `refuel-570`, and diff them against the baseline. Expected: only the intended differences. This catches any CSS-order dependence the dev server hides.
4. Run the stacking snippet in Preview All Panels: Pirate's and Negotiation's status boxes and Pirate's modifiers are gone from the list, and Mechanical Failure's status boxes are still in it.
5. Run `make all` one last time.

If anything fails, fix it with a test first where you can, and commit as `fix(css): …`.

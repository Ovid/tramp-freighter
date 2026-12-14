# CSS Modules migration: design

## Problem

`src/main.jsx` loads every component stylesheet globally, and most of them use
bare class selectors. A rule written for one panel restyles every other
component that uses the same class name. That caused four visible layout bugs:

- Pirate Encounter status boxes stack label over value (`.status-item` from
  `mechanical-failure.css`).
- Pirate Encounter Active Modifiers render as full-width bars
  (`.modifiers-list` from `outcome.css`, which `OutcomePanel` never uses).
- Negotiation status boxes stack the same way.
- Danger Warning stacks Proceed above Cancel Jump. This one is the panel's own
  CSS, not a leak.
- A fifth turned up during the migration: Distress Call's cost rows were
  oversized.

About 130 class names are defined in more than one stylesheet. Most are
names that each panel defines for itself (`.status-item`, `.option-name`,
`.label`, `.value`), and the definitions often disagree: `.status-item` stacks
in `mechanical-failure.css` and sits side by side in `negotiation.css` and
`pirate-encounter.css`. A shared name is not the same as a shared style.

## Decision

Move all component CSS to CSS Modules, on one branch, one commit per
component. The project keeps growing, so we want collisions to be impossible
by construction rather than prevented by convention.

Rejected:

- Scoping each file under `#panel-id`. Bare ids raise specificity (MDN advises
  keeping it low), nested `@keyframes` and `@import` break, existing
  `#panel.visible` selectors stop matching when nested, and Modal content is
  portaled outside the panel root.
- `:where(#panel-id)` scoping plus a lint. It works, but it's a convention to
  maintain.
- A duplicate-selector lint alone. It only catches a collision after both
  files exist.

## Architecture

Only two global stylesheets remain. `src/main.jsx` imports `css/base.css`,
which imports `css/variables.css`:

- `css/variables.css`: design tokens (custom properties) only. Its element
  rules (`.close-btn`, the mobile full-screen rules for panel ids) move out.
- `css/base.css`: resets, plus element and `body`-class rules that apply
  everywhere.

Every other stylesheet becomes a CSS Module:

- **Component styles** live next to the component as `X.module.css`.
  Components import them as `import styles from './X.module.css'` and use
  `className={styles.statusItem}`. Vite runs with
  `css.modules.localsConvention: 'camelCase'`, so the CSS keeps
  kebab-case and modules export both forms: helpers look up built names
  like ``styles[`tier-${x}`]``.
- **Shared styles:** a class goes to a shared module under
  `src/components/styles/` (for example `panel.module.css` and
  `portrait.module.css`) only when it is one style that several components
  rely on: `.panel-base`, the button classes, `.close-btn`, the condition
  bars, `portrait-thumb`. Each user imports it, and panel-specific tweaks use
  `composes:`. A name that several panels each define for themselves stays
  local, with each panel's own definition copied into its own module.
- **A component's styles live in its own module, including its variants.**
  No module styles another component's markup. Where a parent restyles a
  child's internals today, the rule moves into the child's module as a
  variant, selected by a prop on the child. CustomSelect takes a `variant`
  prop (`'toolbar'`, `'dev-admin'`). Its module holds the rules that are now
  `.mobile-toolbar-find .custom-select-*` in `hud.css` (the dropdown opens
  upward, and the filter stays at 16px so iOS doesn't zoom) and
  `.dev-admin-control .custom-select*` in `custom-select.css`.
- Panels keep their `id` attributes (ARIA and tests use them), but CSS stops
  styling by id. The root element gets `styles.panel`, and state classes
  become `styles.visible`, and so on.
- `:global(...)` is allowed only for elements a module doesn't render, such
  as the Three.js canvas.
- **JS never selects by class.** Production hashes module class names, and
  Vitest doesn't, so a class-based `querySelector`/`closest` breaks in the
  build while the tests stay green. Before converting a component, move every
  class lookup in `src` to a `data-*` attribute or an id, as `[data-panel]`
  and `[aria-modal]` already are. Today these include `.modal-overlay`
  (`PanelContainer.jsx`, `useClickOutside.js`), `.panel-base.visible` and
  `.menu-btn` (`App.jsx`), `.mobile-hud-*` (`useClickOutside.js`) and
  `.starmap-container` (`SystemPanel.jsx`).
- **Mobile full-screen lives once.** The `@media (max-width: 600px)`
  full-screen block in `variables.css` moves to `panel.module.css` as one
  shared class (for example `.fullscreen-mobile`), and each full-screen panel
  takes it through `composes:`. The `#upgrades-panel` and
  `#cargo-manifest-panel` entries existed only to beat id specificity, so
  they go away.
- The 30 `@import` lines that pull `variables.css` into component
  stylesheets go. Custom properties only need loading once. `base.css`
  keeps its `@import './variables.css'`, because that import is how the
  tokens load: `main.jsx` doesn't import `variables.css` directly.
- `css/panel/` and the component stylesheets in `css/` are deleted.

This covers the 26 files in `css/panel/` and the component-owned top-level
files: `hud.css` (split, see below), `notification.css`, `custom-select.css`, `modals.css`,
`system-event-info.css`, `starmap-scene.css` and
`src/features/endgame/endgame.css`.

`hud.css` holds about ten components: the game HUD, settings panel, station
interface, notifications, title screen, active missions, the mobile HUD and
the mobile camera toolbar. Split it along its section comments, with one
module per component and one commit per extraction. The condition bars,
which the HUD and the Repair panel both use, go to a shared module under
`src/components/styles/`.

## Order

1. **Config.** Vitest reads `vitest.config.js`, not `vite.config.js`, so:
   - Put `css: { modules: { localsConvention: 'camelCase' } }` in
     `shared-config.js` and spread it into both configs.
   - In `vitest.config.js`, set
     `test.css: { include: [/\.module\.css$/], modules: { classNameStrategy: 'non-scoped' } }`.
     Vitest doesn't process CSS by default. An unprocessed module returns
     the JS key as written, so `styles.statusItem` would render
     `class="statusItem"` and break every kebab-case DOM query.
   - Delete the dead `test:` block in `vite.config.js`.
   - Check all of this with one throwaway module that has a hyphenated
     class: render it and assert the `class` attribute is the kebab-case
     name.
   - Check that `tsconfig` picks up the `*.module.css` types from
     `vite/client`.
   - Move the JS class lookups listed under Architecture to `data-*`
     attributes or ids.
2. **Shared modules.** Find every class a component renders that its own
   stylesheet doesn't define: it has that style only because another sheet
   leaks it. Each one either goes to a shared module (if it is a single
   shared style) or is copied into the component's own module. Then switch
   all users over. This comes before the panels, so components that only
   had a style because it leaked don't lose it. A class that each user
   defines for itself isn't extracted.
3. **Buggy panels.** Mechanical Failure, Outcome, Pirate Encounter,
   Negotiation, Danger Warning. Make Danger Warning's actions a row on
   desktop and keep the column on mobile.
4. **Remaining components**, one commit each.
5. **Clean-up.** Remove the last global imports from `main.jsx`, delete
   `css/panel/`, and add the guards.

## Recipe per component

1. `git mv` the stylesheet next to the component as `X.module.css`.
2. Drop its `@import`. Rewrite id selectors: `#x-panel` becomes `.panel`,
   `#x-panel.visible` becomes `.panel.visible`, and `#x-panel .foo` becomes
   `.foo`.
3. Delete rules for classes the component never renders. First check
   whether a rule styles another component's markup (a descendant selector
   reaching into a child). If it does, move it to that component's module as
   a variant instead of deleting it.
4. Update the JSX. Static classes become `styles.foo`. Dynamic ones use a
   template literal or `[...].filter(Boolean).join(' ')`. Don't add `clsx`.
5. Repoint any CSS-text tests at the new path.
6. Run the full suite, then check the component visually.

**Watch the cascade.** Removing `#x-panel` lowers specificity. A rule that
used to beat a `base.css` reset like `button.combat-option` (0,1,1) can lose
as a single class (0,1,0). For each component, check `base.css` for
overlapping element-plus-class rules and move those resets into the module.
Mobile rules moving out of `variables.css` go at the end of the module for
the panel they style.

## Shared Button contract

`Button` (`src/components/Button.jsx`) renders a native `<button>`. Its `type`
defaults to `"button"`. When `disabled` it never calls `onClick`; otherwise
each click calls `onClick` with the event. Other props, such as `aria-label`
and `data-testid`, and its children pass through unchanged.

## Guards

Three Vitest tests, with no new dependencies:

1. **Only two global stylesheets.** Every `.css` file under `css/` and `src/`
   that isn't a `.module.css` must be `css/variables.css` or `css/base.css`.
2. **Module classes match their usage.** For each `X.module.css`, every
   `styles.foo` in its importers must exist in the module, and every class in
   the module must be used. A class counts as used when an importer refers to
   it as `styles.foo`, or when another module has
   `composes: foo from '<this module>'`. Classes reached only through dynamic
   `styles[expr]` lookups go on an explicit allow-list.
3. **No class selectors in JS.** No `querySelector`, `querySelectorAll` or
   `closest` call under `src/` takes a selector containing a `.class`.

`condition-class-scoping-css.test.js` and `outcome-css-scoping.test.js` get
deleted, because modules make the collisions they guard against impossible.
The tests that required the mobile full-screen rule to be consolidated in
`variables.css` are merged into `panel-fullscreen-mobile.test.js`, which reads
`panel.module.css`. Tests that read
`css/hud.css` are repointed at whichever module ends up holding their rule.
The other CSS-text tests are repointed too. The existing `make lint-css` scripts
already scan `src`.

## Verification

- Before converting anything, screenshot every panel through Dev Admin →
  Preview All Panels at desktop width and at about 570px.
- After each conversion, compare against those screenshots. The only
  differences should be the intended fixes (five: see below). In the Preview All Panels
  view, run this in the console. It flags label/value pairs that stack where
  they would fit side by side. Check that Mechanical Failure's status boxes
  stay stacked.

  ```js
  [...document.querySelectorAll('[role=dialog] *')].filter(el => {
    const k = [...el.children]; if (k.length !== 2) return false;
    const [a, b] = k.map(c => c.getBoundingClientRect());
    const t = k.map(c => c.innerText.trim());
    return t.every(s => s && s.length < 30 && !s.includes('\n')) && b.top >= a.bottom - 2;
  }).map(el => el.className + ': ' + el.innerText.replace(/\n/g, ' | '))
  ```
- In the production build (`npm run build && npm run preview`), check that
  Escape and click-outside leave the station panel open while a modal is
  open, and that encounter panels and the title menu take focus.
- Open the portaled modals by hand: Upgrades, Dialogue, Station menu,
  Instructions, Achievements.
- At about 570px, open the mobile toolbar's star finder: the dropdown opens
  upward and focusing the filter doesn't zoom the page. Check the Dev Admin
  selects too. Preview All Panels shows neither.
- `make all` passes after every commit.

## Out of scope

Panel redesigns, and class renames beyond what the conversion needs.

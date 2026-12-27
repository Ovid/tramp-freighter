# ADR 0011: Component styles are CSS Modules; JS never selects by class

Date: 2026-12-04
Status: Accepted

## Context

`src/main.jsx` loaded every component stylesheet globally, and most of them
used bare class selectors. A rule written for one panel restyled every other
component that used the same class name. That caused visible layout bugs, and
about 130 class names were defined in more than one stylesheet, most of them
with differing definitions. Design:
`docs/plans/2026-12-04-css-modules-design.md`.

## Decision

- Only `css/variables.css` (design tokens) and `css/base.css` (resets and
  element rules) stay global. Every other stylesheet becomes an
  `X.module.css` next to its component. A class goes to a shared module under
  `src/components/styles/` (reused through `composes:`) only when several
  components rely on one shared style. A name that several components each
  define for themselves stays local to each.
- No module styles another component's markup. A parent's override of a
  child's internals becomes a variant in the child's module, selected by a
  prop.
- A markup-only helper can take its caller's module as a `styles` prop
  (`ProbabilityRow` in `src/features/danger/OptionCard.jsx`), so each panel
  keeps its own look without a shared module. The usage guard follows
  `styles={name}` into the helper and counts its `styles.key` reads against
  the caller's module. Once every caller's copy of a rule is the same, the rule
  moves to the helper's own module, as the rest of `OptionCard.jsx` did
  (2026-12-27); panels import that module for the card markup they write
  themselves.
- CSS doesn't style by id. Panels keep their ids for ARIA and tests.
- JS never selects elements by class name. Runtime lookups use `data-*`
  attributes or ids, because production hashes module class names.
- The mobile full-screen rule lives once, in the shared panel module.
- Vitest processes `*.module.css` with the `non-scoped` strategy, so tests can
  keep querying by kebab-case class.
- Three guard tests enforce this: only the two global stylesheets exist;
  module classes match their usage (counting `composes:`); and no
  `querySelector`/`closest` call takes a class selector.

## Alternatives rejected

- **Scope each file under `#panel-id`:** raises specificity, breaks nested
  `@keyframes` and `@import`, and misses Modal content portaled outside the
  panel.
- **`:where(#panel-id)` scoping plus a lint:** works, but it's a convention
  to maintain.
- **A duplicate-selector lint alone:** only catches a collision after both
  files exist.
- **Keep JS class lookups as `:global` classes:** brings back the global
  names the migration removes.

## Consequences

- A collision between components' styles can't happen.
- Tests render the plain class names and production renders hashed ones, so
  a class-based DOM lookup would pass in tests and fail in the build. The
  JS-selector guard is what catches that.
- Rules that used to win through id specificity can lose to `base.css`
  element-plus-class resets. Those resets move into the module that owns them.
- Shared module selectors are wrapped in `:where()`, so a component's own
  rules beat them whatever order Vite emits the CSS in. The one exception is
  `.fullscreen-mobile.fullscreen-mobile` in `panel.module.css`: on phones it
  must beat a panel's own single-class width, so it is doubled, not wrapped. `@layer shared` would
  do the same in browsers, but jsdom 23 can't parse an `@layer` block and
  reports it to the console, which fails every component test that imports
  the module. Only `base.css`'s `*` reset sits in a layer (`@layer base`),
  because Vitest never processes that file.
- Modules export kebab-case keys as well as camelCase
  (`localsConvention: 'camelCase'`), because helpers build class names like
  `` `tier-${x}` `` and look them up as `styles[name]`. With camelCase only,
  that lookup returns `undefined` and the class silently disappears.

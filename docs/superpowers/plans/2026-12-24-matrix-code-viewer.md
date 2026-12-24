# Enter the Matrix: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development or superpowers:executing-plans.

**Goal:** a viewer, opened from settings, that shows the game's own code as a starmap with honest quality figures.
**Architecture:** a Vite plugin builds the map data. `App` opens a small dialog shell that owns navigation, and the shell downloads the panel, data, and sphere. The panel works before the sphere exists.
**Tech stack:** React 18, Three.js 0.150, Vite 5, Vitest 1.6, TypeScript's parser. One new dependency, js-tokens, added after Task 5 to colour the source.
**Spec:** `docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md`. Read it with this plan.

## Decisions to check

- **Coverage switch:** the build reads coverage only when `CODE_MAP_COVERAGE=1`, which only `make all` and `make deploy` set, right after `make cover`.
- **Percentages are rounded down to whole numbers.** `CLAUDE.md` says `Math.round`, but that would show 99.6% as 100%.
- **On a phone, focus returns to the main content,** because the menu closes when its button is pressed, as its other action buttons do.
- **Tasks 1 to 5 give a complete viewer without the sphere.** That is a good point to stop and look.

## Global constraints

- The viewer reads and writes no game state and saves nothing. The main download gains only the button, shell, and text.
- It never calls `initScene`, `createStarSystems`, or `createWormholeLines`.
- All interface text is in the `en`, `es`, and `fr` catalogs. Labels: "Enter the Matrix", "Entrar en Matrix", "Entrer dans la Matrice".
- No `https://` strings in `src` outside a literal `href` (`build-content-policy.test.js`), so the plugin supplies link addresses.
- Every new file opens with `@fileoverview`. Numbers go in config modules. Our own modules are never mocked.
- Each task: write one failing test, see it fail, write the code, see it pass, repeat. Then run the affected tests and `npm run typecheck`, and commit with plain `-m` strings.

## Review focus

- The download fails, then the visitor tries again: reopening starts a new attempt (Task 3).
- The viewer crashes while drawing: the shell stays, with a message and Back to game (Task 3).
- Escape is held, or the opening button is double-clicked: one step only, and nothing inside is pressed (Task 3).
- A slow source file arrives after the visitor has moved on: it is ignored (Task 5).
- The phone is turned, or the browser drops the WebGL context: the sphere refits, or gives way to its message (Task 6).

## Tasks

### Task 1: Map data
- [ ] Create `scripts/code-map.js`, `scripts/code-map-regions.js`, and `tests/unit/code-map.test.js`.
- [ ] `buildCodeMap({ root, coverage, commit })` returns `{ files, regions, adrs, totals, links }`; `coverage` and `commit` may be null.
- [ ] A file is `{ path, label, region, lines, coverage, overview, uses, usedBy, tests }`; `coverage` is a whole number or null.
- [ ] `regionOf(path)` uses ordered `[prefix, regionId]` rows; the longest prefix wins. Ids: `encounters`, `people`, `travel`, `trade`, `language`, `state`, `rules`, `screens`.
- [ ] Test links: aliases, missing extensions, `index.js`, re-exports, and literal `import()` resolve; JSDoc types and computed paths don't count.
- [ ] Test regions: every real file has one, and every row matches a file.
- [ ] Test overviews: tags and "Spec: Requirements" lines are removed, and a function's comment is never used.
- [ ] Test coverage: null input leaves every figure null; the headline sums statements over measured files; `src/main.jsx` is null and doesn't affect it.
- [ ] Test names and links: both `danger.js` files get a folder in their label; test and ADR links use the commit, backlogs use `main`, and no commit means `main` everywhere.

### Task 2: Plugin and deploy
- [ ] Create `scripts/code-map-plugin.js`, serving `virtual:code-map`. Add it to `vite.config.js` and `vitest.config.js`, type it in `src/globals.d.ts`, and tell knip about it.
- [ ] Test that a leftover `coverage/coverage-final.json` is ignored without `CODE_MAP_COVERAGE=1`, and that the flag without the file fails the build.
- [ ] Create `scripts/check-deployable.sh`: it fails on any uncommitted or untracked file, or if no `origin` branch contains `HEAD` after a fetch. Test it in temporary git repositories.
- [ ] `make deploy` runs that check, then `make cover`, then the build with the flag. Any failure stops it.

### Task 3: Button, shell, and pausing the map
- [ ] Create `src/features/matrix/MatrixDialog.jsx` (props: `onClose`, `load`, defaulting to the real import) and `matrix-navigation.js`.
- [ ] `matrix-navigation.js` is a pure reducer over `{ region, file, source, left }` with `open`, `up`, and `goTo`. `left` is what gets ringed after going up.
- [ ] `App` holds `matrixOpen` and passes `onOpenMatrix` to both `CameraControls` uses and on to `MobileCameraToolbar`. The button is disabled through `JUMPING_EVENTS` and `game.isJumping()`.
- [ ] Add a `paused` prop to `StarMapCanvas`: no frames are drawn, the clock is kept, and nothing is unmounted.
- [ ] The shell uses `useFocusTrap` and `aria-modal`, and handles Escape as `Modal.jsx` does, ignoring repeats and acting only when on top.
- [ ] Load with an effect, not `React.lazy`, which remembers a failure. Wrap the content in `ErrorBoundary`.
- [ ] Test with a real game: disabled during a jump; covers the game and holds focus while loading; failure and crash messages; saved state identical after a visit; map stops and resumes; desktop menu still open with focus on its button.

### Task 4: Evidence panel
- [ ] Create `MatrixViewer.jsx` (the downloaded part) and `MatrixPanel.jsx`, with the top, region, and file levels from the spec.
- [ ] Add a `matrix.js` catalog in all three languages, including region names and descriptions.
- [ ] Test every level down and up, by click and by keyboard, with focus on the panel's heading after each move.
- [ ] Test the wording for "not measured", for a partly measured headline, and that "no test imports it directly" doesn't mean untested.
- [ ] Test that a linked file in another region moves to that region, and that weak spots leave out unmeasured files.

### Task 5: Source view
- [ ] Create `source-files.js`: `loadSource(path)` returns a promise of the text, using `import.meta.glob` with `?raw`.
- [ ] The glob leaves out the file that contains it, as a trial build showed, so import that one explicitly. Test that every mapped file has a loader.
- [ ] Show the source in a scrollable, focusable region, coloured by `highlight.js`, with a separator (`SplitView.jsx`) that changes its width; on a phone it fills the screen under the trail.
- [ ] Test a failed download, a late arrival, and Escape back to the file.

### Task 6: Sphere
- [ ] Create `matrix-layout.js`: `layoutSphere(files)` returns a `Map` from path to position. Property-test that it is deterministic, on the sphere, and never puts two files in one place.
- [ ] Create `matrix-scene.js`: `createMatrixScene(container, { map, reducedMotion, onPick })` returns `{ show(view), resize(), dispose() }`.
- [ ] Reuse `createStarTexture`, `declutterLabels`, `pickStar`, and `isDrag`. Allocate nothing per frame.
- [ ] Draw one lane per linked pair of regions at the top, and only the selected file's lanes at file level.
- [ ] Create one WebGL context, with no separate check: a throwing `WebGLRenderer` shows the message and leaves the panel working.
- [ ] `dispose()` frees everything it made and calls `forceContextLoss()`. Test that, plus resize and a lost context, with `three` mocked as in `scene-draws-star-data.test.js`.
- [ ] `MatrixSphere.jsx` mounts it, hidden from screen readers.

### Task 7: Entrance and motion
- [ ] Add about two seconds of code rain on a 2D canvas that lets clicks through, smooth camera moves, idle rotation, and the ring on what was just left.
- [ ] Test that reduced motion turns off the rain, rotation, and camera travel, and that closing mid-rain leaves no timer or frame running.

### Task 8: Finish
- [ ] Update `docs/adding-a-language.md` (what stays in English) and `DEVELOPMENT.md` (viewer, plugin, deploy checks).
- [ ] Run `make all`. Compare the main script's size with `main`'s, and check the production preview for security policy errors.
- [ ] Check by hand on a desktop and a phone: look, entrance, and frame rate. Open and close it 20 times, then confirm the starmap still draws.

## How to run it

I recommend **subagent-driven**: a fresh agent for each task and a review after each, because a wrong figure from Task 1 would look right in every later task. The alternative is **native**: I do every task in this session, with one review at the end, which costs less.

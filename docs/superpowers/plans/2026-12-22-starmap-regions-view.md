# Star Map Regions View Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Regions" toggle on the star map that tints labels and lanes by region and shows a legend, so the player can see where regions meet when planning a route.

**Architecture:** Two pure functions decide a star's tint and a lane's tint from the existing region lists. The label code and the lane code each gain one small entry point that applies those tints. `StarMapCanvas` holds the on/off state, as it does for Boundary, and passes it to the existing settings toggles and a new legend.

**Tech Stack:** React 18, Three.js sprites and line materials, Vitest with Testing Library, the project's i18n catalogs.

**Spec:** `docs/superpowers/specs/2026-12-22-starmap-regions-view-design.md`

## Global Constraints

- TDD, one failing test at a time: write one test, watch it fail, make it pass, then write the next. The test lists below are the order to do them in, not a batch.
- With the view off, the map is exactly as it is today.
- Star colour is never changed; it stays spectral type.
- The Outer Reach is not tinted. There are four tints, not five.
- Lanes from the player's current star keep their fuel colours while the view is on.
- The toggle is off at the start and is not saved. (Superseded: it is on in a new game and saved as the `regionsVisible` preference; see the spec.)
- Numbers (colours, opacities) live in `src/game/render-config.js`, not in local object literals.
- Player-facing text goes through the catalogs in `src/i18n/locales/{en,fr}/`; components use `useT()`.
- No `vi.mock` of our own modules. Don't suppress `react-hooks/exhaustive-deps`.
- Commit messages are plain `-m` strings (no `$(`, backticks, or heredocs), ending with a `-m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"`.
- While working, run only the affected tests plus `npm run typecheck`. `make all` runs once, in Task 6.

## Review Focus

Each of these has a test in the task named.

1. **Language switch while the view is on.** Labels are redrawn; they must keep their tint. (Task 2)
2. **Jump while the view is on.** The lanes of the star just left must go back to their region tint or neutral, not to the default blue; the new star's lanes take fuel colours. (Task 3)
3. **Turning the view off.** Every label and lane returns to today's colour and opacity. (Tasks 2 and 3)
4. **A lane touching the Outer Reach, or a star in no region** (test fixtures have these). Neutral, and nothing throws. (Tasks 1 and 3)
5. **The map is hidden while docked.** The legend must not show over the station screen. (Task 5)

---

### Task 1: Tint rules and colours

**Files:**
- Create: `src/game/engine/region-tint.js`
- Modify: `src/game/render-config.js` (add to `VISUAL_CONFIG`, beside `connectionColors`)
- Test: `tests/unit/region-tint.test.js`

**Interfaces:**
- Consumes: `getRegion(star)` from `@game/utils/regions.js`; `REGION_IDS` from `@game/data/region-data.js`.
- Produces:
  - `VISUAL_CONFIG.regionTints`: `{ sol_sphere: 0x8fb8e8, centauri_cluster: 0xb5d48f, sirius_compact: 0xb99be0, eridani_federation: 0xd0683c }`, typed `Readonly<Partial<Record<RegionId, number>>>`.
  - `VISUAL_CONFIG.regionNeutralLane`: `{ color: 0x8a8676, opacity: 0.25 }`.
  - `regionTint(star: { id: number, primary?: number }): number | undefined`
  - `laneTint(a: { id: number, primary?: number }, b: { id: number, primary?: number }): number | undefined`
  - `regionLegend(): { region: RegionId, css: string | null }[]`, in `REGION_IDS` order; `css` is `#rrggbb`, or `null` for a region with no tint.

- [ ] **Step 1: Write the failing tests, one at a time**

```js
import { VISUAL_CONFIG } from '../../src/game/render-config.js';
import {
  laneTint,
  regionLegend,
  regionTint,
} from '../../src/game/engine/region-tint.js';

const TINTS = VISUAL_CONFIG.regionTints;

describe('region tints', () => {
  it('tints a star by its region', () => {
    expect(regionTint({ id: 0 })).toBe(TINTS.sol_sphere); // Sol
    expect(regionTint({ id: 1 })).toBe(TINTS.centauri_cluster); // Alpha Centauri
    expect(regionTint({ id: 7 })).toBe(TINTS.sirius_compact); // Sirius
    expect(regionTint({ id: 13 })).toBe(TINTS.eridani_federation); // Epsilon Eridani
  });

  it('leaves the Outer Reach and a star in no region untinted', () => {
    expect(regionTint({ id: 51 })).toBeUndefined(); // L 143-23
    expect(regionTint({ id: 99999 })).toBeUndefined();
  });

  it("gives a companion its primary's tint", () => {
    expect(regionTint({ id: 99999, primary: 1 })).toBe(TINTS.centauri_cluster);
  });

  it('tints a lane only when both ends share a tinted region', () => {
    expect(laneTint({ id: 0 }, { id: 4 })).toBe(TINTS.sol_sphere); // Sol to Barnard's Star
    expect(laneTint({ id: 0 }, { id: 1 })).toBeUndefined(); // Sol to Alpha Centauri
    expect(laneTint({ id: 0 }, { id: 51 })).toBeUndefined(); // into the Outer Reach
    expect(laneTint({ id: 51 }, { id: 55 })).toBeUndefined(); // inside the Outer Reach
    expect(laneTint({ id: 99999 }, { id: 99998 })).toBeUndefined(); // no region
  });

  it('lists every region for the legend, with the Outer Reach untinted', () => {
    expect(regionLegend()).toEqual([
      { region: 'sol_sphere', css: '#8fb8e8' },
      { region: 'centauri_cluster', css: '#b5d48f' },
      { region: 'sirius_compact', css: '#b99be0' },
      { region: 'eridani_federation', css: '#d0683c' },
      { region: 'outer_reach', css: null },
    ]);
  });

  it('uses four different tints, none of them a lane colour already in use', () => {
    const tints = Object.values(TINTS);
    expect(new Set(tints).size).toBe(4);
    for (const used of Object.values(VISUAL_CONFIG.connectionColors)) {
      expect(tints).not.toContain(used);
    }
  });
});
```

- [ ] **Step 2: Run to verify each fails**

Run: `npm test -- tests/unit/region-tint.test.js`
Expected: FAIL, the module does not exist.

- [ ] **Step 3: Add the config values and implement the three functions**

`regionTint` is `getRegion` followed by a lookup in `VISUAL_CONFIG.regionTints`. `laneTint` returns the shared tint when both regions are the same, else `undefined`. `regionLegend` formats each tint as a six-digit lower-case hex string. The file's header comment says why the Outer Reach has no tint (it is about half the map).

- [ ] **Step 4: Run to verify it passes**

Run: `npm test -- tests/unit/region-tint.test.js && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/game/engine/region-tint.js src/game/render-config.js tests/unit/region-tint.test.js
git commit -m "feat(starmap): rules and colours for tinting the map by region" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
```

---

### Task 2: Tint the star labels

**Files:**
- Modify: `src/game/engine/stars.js`
- Modify: `src/game/render-config.js` (add `untinted: 0xffffff` to `LABEL_CONFIG`)
- Test: `tests/unit/label-region-tints.test.js`

**Interfaces:**
- Consumes: `regionTint` from Task 1.
- Produces: `setLabelRegionTints(stars: StarObject[], on: boolean): void`, exported from `stars.js`. It sets `star.label.material.color` to the star's tint when `on` and the star has one, and to `LABEL_CONFIG.untinted` otherwise. The label texture is cream, so the material colour multiplies it.

- [ ] **Step 1: Write the failing tests, one at a time**

Build the stars the way `tests/unit/star-labels-french.test.js` does (it already exercises `relabelStars` on real label sprites). Use star data with ids 0 (Sol) and 51 (L 143-23, Outer Reach).

```js
it('tints each label by its region when the view is on', () => {
  setLabelRegionTints(stars, true);
  expect(labelColor(0)).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
  expect(labelColor(51)).toBe(LABEL_CONFIG.untinted);
});

it('keeps the tint when the labels are redrawn for a language switch', () => {
  setLabelRegionTints(stars, true);
  relabelStars(stars);
  expect(labelColor(0)).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
});

it('removes every tint when the view is turned off', () => {
  setLabelRegionTints(stars, true);
  setLabelRegionTints(stars, false);
  expect(labelColor(0)).toBe(LABEL_CONFIG.untinted);
  expect(labelColor(51)).toBe(LABEL_CONFIG.untinted);
});
```

`labelColor(id)` is a local helper: find the star with that id and return `star.label.material.color.getHex()`.

- [ ] **Step 2: Run to verify each fails**

Run: `npm test -- tests/unit/label-region-tints.test.js`
Expected: FAIL, `setLabelRegionTints` is not exported.

- [ ] **Step 3: Implement `setLabelRegionTints` in `stars.js`**

- [ ] **Step 4: Run to verify it passes**

Run: `npm test -- tests/unit/label-region-tints.test.js tests/unit/star-labels-french.test.js tests/unit/update-labels.test.js tests/unit/label-opacity-visibility.test.js && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/game/engine/stars.js src/game/render-config.js tests/unit/label-region-tints.test.js
git commit -m "feat(starmap): tint star labels by region" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
```

---

### Task 3: Tint the lanes

**Files:**
- Modify: `src/game/engine/wormholes.js`
- Test: `tests/unit/wormhole-rendering.test.js` (new `describe('Regions view')`, reusing the file's `mockGame`)

**Interfaces:**
- Consumes: `laneTint` and `VISUAL_CONFIG.regionNeutralLane` from Task 1.
- Produces: `updateConnectionColors(game, regionsView = false)`. Only the branch for lanes that do not touch the current star changes. With `regionsView` true, such a lane takes `laneTint(conn.star1.data, conn.star2.data)` at `VISUAL_CONFIG.connectionOpacity.default`, or, when there is no tint, `regionNeutralLane.color` at `regionNeutralLane.opacity`. With it false the branch is as today.

- [ ] **Step 1: Write the failing tests, one at a time**

Fixture: stars with ids 0 (Sol), 4 (Barnard's Star, Sol Sphere), 1 (Alpha Centauri), 15 (Ross 128, Centauri Cluster), all `r: 1`; connections `[0, 4]`, `[0, 1]`, `[1, 15]`, `[4, 15]`. `lane(a, b)` is a local helper returning that connection's `line.material`.

```js
it('tints a lane inside one region and dims a lane between regions', () => {
  updateConnectionColors(mockGame(0, 100), true);
  expect(lane(1, 15).color.getHex()).toBe(VISUAL_CONFIG.regionTints.centauri_cluster);
  expect(lane(1, 15).opacity).toBe(VISUAL_CONFIG.connectionOpacity.default);
  expect(lane(4, 15).color.getHex()).toBe(VISUAL_CONFIG.regionNeutralLane.color);
  expect(lane(4, 15).opacity).toBe(VISUAL_CONFIG.regionNeutralLane.opacity);
});

it("keeps fuel colours on the current star's lanes", () => {
  updateConnectionColors(mockGame(0, 100), true);
  expect(lane(0, 4).color.getHex()).toBe(VISUAL_CONFIG.connectionColors.sufficient);
  expect(lane(0, 1).color.getHex()).toBe(VISUAL_CONFIG.connectionColors.sufficient);
  expect(lane(0, 4).opacity).toBe(VISUAL_CONFIG.connectionOpacity.active);
});

it('re-tints the lanes of the star just left after a jump', () => {
  const game = mockGame(0, 100);
  updateConnectionColors(game, true);
  game.currentSystem = 1;
  updateConnectionColors(game, true);
  expect(lane(0, 4).color.getHex()).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
  expect(lane(1, 15).color.getHex()).toBe(VISUAL_CONFIG.connectionColors.sufficient);
});

it('returns every lane to the default when the view is turned off', () => {
  const game = mockGame(0, 100);
  updateConnectionColors(game, true);
  updateConnectionColors(game, false);
  for (const [a, b] of [[1, 15], [4, 15]]) {
    expect(lane(a, b).color.getHex()).toBe(VISUAL_CONFIG.connectionColors.default);
    expect(lane(a, b).opacity).toBe(VISUAL_CONFIG.connectionOpacity.default);
  }
});

it('dims a lane whose stars are in no region instead of throwing', () => {
  // the file's original fixture: ids 0, 1, 2, where 2 is in no region list
  updateConnectionColors(mockGame(1, 100), true);
  expect(originalLane(0, 2).color.getHex()).toBe(VISUAL_CONFIG.regionNeutralLane.color);
});
```

- [ ] **Step 2: Run to verify each fails**

Run: `npm test -- tests/unit/wormhole-rendering.test.js`
Expected: the first new test FAILS with the default lane colour `0x00ccff`.

- [ ] **Step 3: Add the `regionsView` parameter and the branch**

- [ ] **Step 4: Run to verify it passes**

Run: `npm test -- tests/unit/wormhole-rendering.test.js && npm run typecheck`
Expected: PASS, including every test that was already in the file.

- [ ] **Step 5: Commit**

```bash
git add src/game/engine/wormholes.js tests/unit/wormhole-rendering.test.js
git commit -m "feat(starmap): tint lanes by region, leaving fuel colours on the current star" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
```

---

### Task 4: The Regions toggle

**Files:**
- Modify: `src/features/navigation/CameraControls.jsx`
- Modify: `src/features/navigation/MobileCameraToolbar.jsx` (one entry in `TOGGLE_LABELS`)
- Modify: `src/features/navigation/StarMapCanvas.jsx`
- Modify: `src/i18n/locales/en/navigation.js`, `src/i18n/locales/fr/navigation.js`
- Test: `tests/unit/camera-controls-regions.test.jsx` (new), `tests/unit/starmap-regions-toggle.test.jsx` (new)
- Modify: every existing test that renders `CameraControls` (find with `grep -rln "cameraState=" tests`): add `regionsVisible: false` to `cameraState` and pass `onToggleRegions={() => {}}`.

**Interfaces:**
- Consumes: `setLabelRegionTints` (Task 2); `updateConnectionColors(game, regionsView)` (Task 3).
- Produces:
  - Catalog key `navigation.cameraControls.regions`: English `Regions`, French `Régions`.
  - `CameraControls` props: `cameraState: { boundaryVisible: boolean, regionsVisible: boolean }` and `onToggleRegions: () => void`.
  - Mobile toggle key `showRegions`.
  - In `StarMapCanvas`: `const [regionsVisible, setRegionsVisible] = useState(false)`, which Task 5 reads. (Superseded: it reads the `regionsVisible` preference.)

- [ ] **Step 1: Write the failing tests for the controls, one at a time**

In `tests/unit/camera-controls-regions.test.jsx`, set up as `tests/unit/camera-controls-mobile-switch.test.jsx` does.

```jsx
it('desktop: the Regions switch reports a click and shows its state', async () => {
  const onToggleRegions = vi.fn();
  renderControls({ isMobile: false, regionsVisible: true, onToggleRegions });
  fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
  const box = screen.getByRole('checkbox', { name: 'Regions' });
  expect(box.checked).toBe(true);
  fireEvent.click(box);
  expect(onToggleRegions).toHaveBeenCalledTimes(1);
});

it('mobile: the Regions switch is in the settings popover', async () => {
  const onToggleRegions = vi.fn();
  renderControls({ isMobile: true, regionsVisible: false, onToggleRegions });
  fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
  const box = screen.getByRole('checkbox', { name: 'Regions' });
  expect(box.checked).toBe(false);
  fireEvent.click(box);
  expect(onToggleRegions).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run to verify each fails**

Run: `npm test -- tests/unit/camera-controls-regions.test.jsx`
Expected: FAIL, no checkbox named "Regions".

- [ ] **Step 3: Add the catalog key in both languages, the desktop toggle row after Boundary, and the mobile `showRegions` toggle after `showBoundary`**

- [ ] **Step 4: Update the existing `CameraControls` test renders, then run**

Run: `npm test -- tests/unit/camera-controls-regions.test.jsx tests/unit/camera-controls-mobile-switch.test.jsx tests/unit/mobile-camera-toolbar.test.jsx tests/unit/settings-panel.test.jsx tests/unit/navigation-french.test.jsx tests/property/camera-controls.property.test.jsx`
Expected: PASS.

- [ ] **Step 5: Write the failing test for the canvas wiring**

In `tests/unit/starmap-regions-toggle.test.jsx`, reuse the mock-scene setup of `tests/unit/starmap-drag-click.test.jsx`, with one change: give each mock star a real label, `new THREE.Sprite(new THREE.SpriteMaterial())`, and use star ids 0 and 51. Spy on `wormholes.updateConnectionColors` as that file does.

```jsx
it('turning Regions on tints labels and recolours lanes; off undoes both', () => {
  renderCanvas();
  openSettingsAndClick('Regions');
  expect(labelColor(0)).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
  expect(updateSpy.mock.lastCall[1]).toBe(true);

  openSettingsAndClick('Regions');
  expect(labelColor(0)).toBe(LABEL_CONFIG.untinted);
  expect(updateSpy.mock.lastCall[1]).toBe(false);
});
```

- [ ] **Step 6: Run to verify it fails**

Run: `npm test -- tests/unit/starmap-regions-toggle.test.jsx`
Expected: FAIL, the label is still untinted.

- [ ] **Step 7: Wire `StarMapCanvas`**

- Add the `regionsVisible` state.
- `handleToggleRegions`: compute the next value, set the state, and, if the scene exists, call `setLabelRegionTints(sceneRef.current.stars, next)`. The tint is applied in the handler because it answers a user action.
- The existing effect that calls `updateConnectionColors(game)` passes `regionsVisible` and lists it in its deps, so lanes recolour on a toggle and stay right after a jump or refuel.
- Pass `cameraState={{ boundaryVisible, regionsVisible }}` and `onToggleRegions={handleToggleRegions}`.

- [ ] **Step 8: Run to verify it passes**

Run: `npm test -- tests/unit/starmap-regions-toggle.test.jsx tests/unit/starmap-drag-click.test.jsx tests/unit/starmap-input-lock.test.jsx tests/unit/scene-init-failure.test.jsx && npm run typecheck`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/features/navigation src/i18n/locales tests
git commit -m "feat(starmap): add a Regions toggle to the map settings" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
```

---

### Task 5: The legend

**Files:**
- Create: `src/features/navigation/RegionLegend.jsx`, `src/features/navigation/RegionLegend.module.css`
- Modify: `src/features/navigation/StarMapCanvas.jsx`
- Modify: `src/i18n/locales/en/navigation.js`, `src/i18n/locales/fr/navigation.js`
- Test: `tests/unit/region-legend.test.jsx` (new); add one test to `tests/unit/starmap-regions-toggle.test.jsx`

**Interfaces:**
- Consumes: `regionLegend()` (Task 1); `regionsVisible` (Task 4); the existing `region.<id>.name` catalog keys.
- Produces:
  - Catalog keys: `navigation.regionLegend.label` (`Regions` / `Régions`) and `navigation.regionLegend.untinted` (`not tinted` / `non teinté`).
  - `RegionLegend()`: no props. A `<ul aria-label={t('navigation.regionLegend.label')}>` with one `<li>` per `regionLegend()` entry: a swatch `<span aria-hidden="true">` whose background is the entry's `css`, then the region's name. An entry with `css: null` has no swatch colour and its name is followed by the "not tinted" text in parentheses.

- [ ] **Step 1: Write the failing tests, one at a time**

```jsx
it('names all five regions in order', () => {
  render(<RegionLegend />);
  const items = within(screen.getByRole('list', { name: 'Regions' })).getAllByRole('listitem');
  expect(items.map((li) => li.textContent)).toEqual([
    'Sol Sphere',
    'Centauri Cluster',
    'Sirius Compact',
    'Eridani Federation',
    'Outer Reach (not tinted)',
  ]);
});

it('gives each tinted region a swatch of its colour', () => {
  render(<RegionLegend />);
  const swatch = screen.getByText('Sol Sphere').closest('li').querySelector('span[aria-hidden]');
  expect(swatch.style.backgroundColor).toBe('rgb(143, 184, 232)'); // #8fb8e8
});
```

And in `tests/unit/starmap-regions-toggle.test.jsx`:

```jsx
it('shows the legend only while Regions is on and the map is shown', () => {
  const { rerender } = renderCanvas();
  expect(screen.queryByRole('list', { name: 'Regions' })).toBeNull();
  openSettingsAndClick('Regions');
  expect(screen.getByRole('list', { name: 'Regions' })).toBeTruthy();
  rerender(canvasElement({ hidden: true }));
  expect(screen.queryByRole('list', { name: 'Regions' })).toBeNull();
});
```

- [ ] **Step 2: Run to verify each fails**

Run: `npm test -- tests/unit/region-legend.test.jsx tests/unit/starmap-regions-toggle.test.jsx`
Expected: FAIL, the component does not exist.

- [ ] **Step 3: Build `RegionLegend` and render it from `StarMapCanvas`**

Render `{regionsVisible && !props.hidden && <RegionLegend />}` beside the container. Style it with the tokens the other map overlays use (`CameraControls.module.css` is the model): bottom centre of the map on desktop, and above the mobile toolbar on a phone. It takes no pointer events, so it never blocks a click on a star. The swatch colour is the one inline style, because it comes from the render config.

- [ ] **Step 4: Run to verify it passes**

Run: `npm test -- tests/unit/region-legend.test.jsx tests/unit/starmap-regions-toggle.test.jsx && npm run typecheck && make lint-css`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/navigation src/i18n/locales tests
git commit -m "feat(starmap): show a legend while the Regions view is on" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
```

---

### Task 6: Tune by eye, cross-reference the spec, full check

**Files:**
- Modify: `src/game/render-config.js` (only if tuning changes a value; then update the hex strings in `tests/unit/region-tint.test.js` and `tests/unit/region-legend.test.jsx` first, as the RED step)
- Modify: `docs/superpowers/specs/2026-12-21-cultural-regions-design.md`

- [ ] **Step 1: Look at it in the running game**

Run `npm run dev`, start a game, and turn Regions on. Check each of these and fix what fails:

- The four tints are told apart at a glance, on labels and on lanes, and none reads as a fuel colour.
- A border reads as a dim lane between two tinted groups; the dim lanes are still visible.
- From Sol, the lanes out of Sol are green, yellow, or red, not tinted.
- Jump once: the lanes of the star just left take their tint.
- Switch to French and back: labels stay tinted; the legend is translated.
- Turn Regions off: the map looks as it did before.
- Dock: the legend is gone. Undock: it is back.
- At a phone width (under 600px), the legend overlaps neither the toolbar nor the HUD.
- With Antimatter on, the legend's swatches still match the labels. If they don't, record it in `docs/backlog.md` and leave it.

- [ ] **Step 2: Note the change in the regions spec**

In `docs/superpowers/specs/2026-12-21-cultural-regions-design.md`, at the non-goal "Colouring the starmap by region", add: `*Later (2026-12-22):* an on-demand Regions view tints labels and lanes; see 2026-12-22-starmap-regions-view-design.md.`

- [ ] **Step 3: Run the full check**

Run: `make all`
Expected: exit 0. Capture the exit code directly; do not pipe it through `tail` or `grep`.

- [ ] **Step 4: Commit**

```bash
git add -A docs src tests
git commit -m "docs(regions): record that the map now has a Regions view" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
```

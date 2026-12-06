# Timers and Effects Hardening Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove the jump-animation watchdog safely, gate jumps while one is animating, and fix the stale closures, unowned timers and needless effects found in the timers/effects audit.

**Architecture:** Design is `docs/plans/2026-12-06-timers-effects-design.md`; read it first. rAF frame callbacks reject on a throw so `playJumpAnimation`'s `catch`/`finally` always runs, which makes the 10 s `setTimeout` watchdog unnecessary (and harmful in background tabs). Jumps are gated in two places: the star map ignores picks while input is locked, and `GameCoordinator.executeJump` refuses while `animationSystem.isAnimating`. The React changes follow existing repo patterns (ref updated in `useLayoutEffect`, direct `game.subscribe`, adjusting state during render).

**Tech Stack:** React 18, Three.js, Vitest + Testing Library, JS with JSDoc checked by `tsc`.

**Ground rules for every task**
- Work on branch `ovid/timeouts` (already checked out).
- TDD: one failing test, watch it fail, minimal code, watch it pass. Tasks marked **refactor** have no new RED test; existing tests are the guard and must stay green.
- Run a single file with `npm test -- <path>`. Never `npm test --run`.
- Commits: plain `-m` strings only, no `$(`, backticks or heredocs (a hook blocks them). End each commit with a second `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Comments explain WHY; never mention task numbers.
- Before the final commit, run `make all` (not `npm run all`).

---

### Task 1: A throwing camera frame settles `playJumpAnimation`

**Files:**
- Create: `tests/unit/jump-animation-frame-errors.test.js`
- Modify: `src/game/engine/game-animation.js` (`animateCameraTransition`, ~line 413)

**Step 1: Write the failing test**

```js
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { JumpAnimationSystem } from '../../src/game/engine/game-animation';
import { STAR_DATA } from '../../src/game/data/star-data';

function makeSystem() {
  const controls = {
    enabled: true,
    target: new THREE.Vector3(),
    update: () => {},
  };
  return new JumpAnimationSystem(
    new THREE.Scene(),
    new THREE.PerspectiveCamera(),
    controls,
    STAR_DATA,
    () => false
  );
}

// A frame callback that throws used to leave its phase promise pending, so
// playJumpAnimation's finally never ran and input stayed locked.
describe('JumpAnimationSystem frame errors', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (cb) =>
      setTimeout(() => cb(performance.now()), 0)
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a camera frame that throws settles the jump with input unlocked', async () => {
    const system = makeSystem();
    // Throws once: cleanup calls controls.update again, and a stub that
    // always throws would make cleanup throw too
    let broken = true;
    system.controls.update = () => {
      if (broken) {
        broken = false;
        throw new Error('frame broke');
      }
    };

    await system.playJumpAnimation(0, 1);

    expect(system.isAnimating).toBe(false);
    expect(system.inputLockManager.isInputLocked()).toBe(false);
  });
});
```

**Step 2: Run it to verify it fails**

Run: `npm test -- tests/unit/jump-animation-frame-errors.test.js`
Expected: FAIL, `Test timed out in 5000ms` (the promise never settles; the 10 s watchdog is too slow to rescue it). Vitest also reports the `frame broke` throw as an unhandled error from the rAF callback.

**Step 3: Minimal implementation**

In `animateCameraTransition`, change `return new Promise((resolve) => {` to `return new Promise((resolve, reject) => {` and wrap the whole body of `animateCameraFrame` in `try`/`catch`:

```js
      const animateCameraFrame = () => {
        try {
          const elapsed = (performance.now() - startTime) / MS_PER_SECOND;
          // ...existing body unchanged, including the rAF-or-resolve branch...
        } catch (error) {
          // Without this a throw leaves the phase pending and finally never runs
          reject(error);
        }
      };
```

**Step 4: Run it to verify it passes**

Run: `npm test -- tests/unit/jump-animation-frame-errors.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/unit/jump-animation-frame-errors.test.js src/game/engine/game-animation.js
git commit -m "fix(animation): a camera frame that throws ends the jump and unlocks input" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: A throwing ship-travel frame rejects

**Files:**
- Modify: `tests/unit/jump-animation-frame-errors.test.js`
- Modify: `src/game/engine/game-animation.js` (`animateShipTravel`, ~line 484)

**Step 1: Write the failing test** (add inside the `describe`)

```js
  it('a ship travel frame that throws rejects its phase', async () => {
    const system = makeSystem();
    system.shipReticle.lookAt = () => {
      throw new Error('frame broke');
    };

    await expect(
      system.animateShipTravel(
        new THREE.Vector3(),
        new THREE.Vector3(1, 0, 0),
        1,
        null
      )
    ).rejects.toThrow('frame broke');
  });
```

**Step 2: Run it to verify it fails**

Run: `npm test -- tests/unit/jump-animation-frame-errors.test.js`
Expected: the new test FAILS with a 5000 ms timeout; the Task 1 test still passes.

**Step 3: Minimal implementation**

In `animateShipTravel`, change `return new Promise((resolve) => {` to `return new Promise((resolve, reject) => {` and wrap the body of `animateShipFrame` the same way:

```js
      const animateShipFrame = () => {
        try {
          // ...existing body unchanged...
        } catch (error) {
          // Without this a throw leaves the phase pending and finally never runs
          reject(error);
        }
      };
```

**Step 4: Run it to verify it passes**

Run: `npm test -- tests/unit/jump-animation-frame-errors.test.js`
Expected: PASS (2 tests)

**Step 5: Commit**

```bash
git add tests/unit/jump-animation-frame-errors.test.js src/game/engine/game-animation.js
git commit -m "fix(animation): a ship travel frame that throws ends its phase" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Delete the watchdog (refactor)

In a background tab rAF pauses but the throttled watchdog still fires, unlocking input mid-sequence. Tasks 1–2 made it unnecessary.

**Files:**
- Modify: `src/game/engine/game-animation.js`
- Modify: `src/game/constants.js:1057-1058`

**Step 1: Edit `playJumpAnimation`**
- Delete the `// Set up timeout ...` comment and the whole `const timeoutId = setTimeout(...)` block (~lines 612–620).
- Delete every `clearTimeout(timeoutId);` and its comment (after `_restoreCameraState()`, in `catch`, in `finally`).
- Keep `catch` → `console.error` + `this._cleanup()`, and `finally` → `unlock()` + `isAnimating = false`.

**Step 2: Edit doc comments**
- `playJumpAnimation` JSDoc: delete the line `Includes timeout mechanism to force completion if animation hangs.`
- `_cleanup` JSDoc: `Called on error or timeout to ensure ...` → `Called on error to ensure ...`.

**Step 3: Edit constants**
Delete from `ANIMATION_CONFIG` in `src/game/constants.js`:

```js
  // Animation timeout for error recovery
  ANIMATION_TIMEOUT: 10000, // milliseconds - force completion if animation hangs
```

**Step 4: Verify**

Run: `grep -rn "ANIMATION_TIMEOUT\|timeoutId" src` → no output.
Run: `npm test -- tests/unit/jump-animation-frame-errors.test.js tests/unit/jump-animation-reduced-motion.test.js tests/unit/encounter-animation-timing.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add src/game/engine/game-animation.js src/game/constants.js
git commit -m "refactor(animation): drop the jump watchdog; frame errors now end the jump themselves" -m "A background tab paused rAF but still fired the timer, unlocking input mid-jump." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: `executeJump` refuses while a jump is animating

**Files:**
- Create: `tests/unit/execute-jump-gate.test.js`
- Modify: `src/game/state/game-coordinator.js:1069` (`executeJump`)

**Step 1: Write the failing test**

```js
import { describe, it, expect, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The UI gates star picks, but executeJump commits fuel, location and day
// before the animation starts, so it must refuse on its own.
describe('executeJump while a jump animation plays', () => {
  it('refuses and commits nothing', async () => {
    const game = createRealGame({ navigation: true });
    const playJumpAnimation = vi.fn();
    game.setAnimationSystem({ isAnimating: true, playJumpAnimation });
    const state = game.getState();
    const location = state.player.currentSystem;
    const fuel = state.ship.fuel;
    const day = state.player.daysElapsed;

    const result = await game.executeJump(1);

    expect(result).toEqual({ success: false, reason: 'Already jumping' });
    expect(state.player.currentSystem).toBe(location);
    expect(state.ship.fuel).toBe(fuel);
    expect(state.player.daysElapsed).toBe(day);
    expect(playJumpAnimation).not.toHaveBeenCalled();
  });
});
```

(Jumping Sol → system 1 succeeds on a new game; it was checked while writing this plan. So a failure here comes from the gate, not from validation.)

**Step 2: Run it to verify it fails**

Run: `npm test -- tests/unit/execute-jump-gate.test.js`
Expected: FAIL, `result` is `{ success: true }` and location is 1.

**Step 3: Minimal implementation**

At the top of `executeJump`:

```js
  async executeJump(targetSystemId) {
    // A second jump would commit state and share the running animation's
    // camera state and scratch vectors
    if (this.animationSystem?.isAnimating) {
      return { success: false, reason: 'Already jumping' };
    }
    const fromSystemId = this.requireState().player.currentSystem;
```

Add a sentence to the JSDoc: `Refuses while a jump animation is playing.`

**Step 4: Run it to verify it passes**

Run: `npm test -- tests/unit/execute-jump-gate.test.js tests/unit/failure-reason-convention.test.js`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/unit/execute-jump-gate.test.js src/game/state/game-coordinator.js
git commit -m "fix(navigation): a jump is refused while another is animating" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: The star map ignores clicks while input is locked

**Files:**
- Create: `tests/unit/starmap-input-lock.test.jsx`
- Modify: `tests/unit/starmap-drag-click.test.jsx` (`afterEach`, ~line 137)
- Modify: `src/features/navigation/StarMapCanvas.jsx` (mount effect; `handleCanvasClick` ~line 275)

**Step 1: Write the failing test**

This file is self-contained so it can mock `createStarSelection`. The real one clones sprite materials, and the mock scene has none.

```jsx
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/context/MobileContext', () => ({
  useMobile: () => ({ isMobile: false }),
}));

vi.mock('../../src/game/engine/scene', () => {
  const components = {
    scene: { background: null, fog: null, add: vi.fn(), traverse: vi.fn() },
    camera: {
      aspect: 1,
      position: { set: vi.fn() },
      lookAt: vi.fn(),
      updateProjectionMatrix: vi.fn(),
    },
    renderer: {
      domElement: document.createElement('canvas'),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
    },
    controls: { update: vi.fn() },
    lights: {
      ambientLight: {},
      directionalLight: {
        position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
      },
    },
    stars: [
      {
        data: { id: 1 },
        position: { x: 0, y: 0, z: 0 },
        sprite: { material: { color: { setHex: vi.fn() } } },
        originalColor: 0xffffff,
      },
    ],
    sectorBoundary: { visible: true },
  };
  return { initScene: vi.fn(() => components), onWindowResize: vi.fn() };
});

vi.mock('../../src/game/engine/game-animation', () => ({
  JumpAnimationSystem: vi.fn().mockImplementation(() => ({
    isAnimating: false,
    inputLockManager: {
      isInputLocked: vi.fn(() => false),
      lock: vi.fn(),
      unlock: vi.fn(),
    },
    playJumpAnimation: vi.fn(),
  })),
}));

vi.mock('../../src/game/engine/interaction', () => ({
  createStarSelection: () => ({
    selectStar: vi.fn(),
    deselectStar: vi.fn(),
    getSelectedStar: () => null,
    updateCurrentSystemIndicator: vi.fn(),
    // The render loop calls these every frame
    getCurrentSystemStar: () => null,
    getCurrentSystemIndicator: () => null,
    updateSelectionRingAnimations: vi.fn(),
  }),
}));

vi.mock('../../src/game/engine/wormholes', () => ({
  updateConnectionColors: vi.fn(),
}));

// The real isDrag runs; picking always misses, so a click means "deselect"
vi.mock('../../src/game/engine/starmap-math', async (importOriginal) => ({
  ...(await importOriginal()),
  pickStar: vi.fn(() => null),
}));

async function renderCanvas() {
  const game = createRealGame();
  const props = {
    onSystemSelected: vi.fn(),
    onSystemDeselected: vi.fn(),
    onStarmapMethodsReady: vi.fn(),
  };
  const ui = (p) => (
    <GameProvider game={game}>
      <StarmapProvider value={noopStarmap}>
        <StarMapCanvas {...p} />
      </StarmapProvider>
    </GameProvider>
  );
  const { rerender } = render(ui(props));

  const { initScene } = await import('../../src/game/engine/scene');
  const canvas = initScene.mock.results.at(-1).value.renderer.domElement;
  const { JumpAnimationSystem } =
    await import('../../src/game/engine/game-animation');
  const animation = JumpAnimationSystem.mock.results.at(-1).value;
  const lockInput = () =>
    animation.inputLockManager.isInputLocked.mockReturnValue(true);
  const click = () => {
    canvas.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 100, clientY: 100 })
    );
    canvas.dispatchEvent(
      new MouseEvent('click', { clientX: 100, clientY: 100 })
    );
  };
  const methods = () => props.onStarmapMethodsReady.mock.calls.at(-1)[0];
  return {
    props,
    click,
    lockInput,
    methods,
    rerender: (p) => rerender(ui(p)),
  };
}

// During a jump the Jump button must stay unreachable: a pick would open the
// system panel mid-animation
describe('StarMapCanvas while input is locked', () => {
  afterEach(cleanup);

  it('a click selects and deselects nothing', async () => {
    const { props, click, lockInput } = await renderCanvas();
    lockInput();

    click();

    expect(props.onSystemSelected).not.toHaveBeenCalled();
    expect(props.onSystemDeselected).not.toHaveBeenCalled();
  });
});
```

**Step 2: Run it to verify it fails**

Run: `npm test -- tests/unit/starmap-input-lock.test.jsx`
Expected: FAIL, `onSystemDeselected` was called once.

**Step 3: Minimal implementation**

In the mount effect, before the handlers are defined, add:

```js
        // Locked while a jump animates; the scene isn't stored until later in
        // this effect, but handlers only run after it has been
        const isInputLocked = () =>
          sceneRef.current?.animationSystem.inputLockManager.isInputLocked() ??
          false;
```

At the top of `handleCanvasClick`:

```js
          handleCanvasClick = (event) => {
            if (isInputLocked()) return;
```

In `tests/unit/starmap-drag-click.test.jsx`, delete `vi.restoreAllMocks();` from the `afterEach` (keep `cleanup()`). In Vitest 1.6 it wipes the mocked `JumpAnimationSystem`'s implementation, so from the second test on the canvas gets an `undefined` animation system and `isInputLocked()` throws. Nothing in that file needs it: its only spy is on a canvas created fresh for each test, and `tests/setup.js` already runs `vi.clearAllMocks()`.

**Step 4: Run it to verify it passes**

Run: `npm test -- tests/unit/starmap-input-lock.test.jsx tests/unit/starmap-drag-click.test.jsx`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/unit/starmap-input-lock.test.jsx tests/unit/starmap-drag-click.test.jsx src/features/navigation/StarMapCanvas.jsx
git commit -m "fix(starmap): clicks do nothing while a jump animates" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: `selectStarById` does nothing while input is locked

**Files:**
- Modify: `tests/unit/starmap-input-lock.test.jsx`
- Modify: `src/features/navigation/StarMapCanvas.jsx` (`selectStarById`, ~line 338)

**Step 1: Write the failing test** (add inside the `describe`)

```jsx
  it('selecting by id does nothing', async () => {
    const { props, lockInput, methods } = await renderCanvas();
    lockInput();

    methods().selectStarById(1);

    expect(props.onSystemSelected).not.toHaveBeenCalled();
  });
```

**Step 2: Run it to verify it fails**

Run: `npm test -- tests/unit/starmap-input-lock.test.jsx`
Expected: FAIL, `onSystemSelected` was called with `1`.

**Step 3: Minimal implementation**

```js
        const selectStarById = (systemId) => {
          if (disposed || isInputLocked()) return;
```

**Step 4: Run it to verify it passes**

Run: `npm test -- tests/unit/starmap-input-lock.test.jsx`
Expected: PASS (2 tests)

**Step 5: Commit**

```bash
git add tests/unit/starmap-input-lock.test.jsx src/features/navigation/StarMapCanvas.jsx
git commit -m "fix(starmap): selecting a star by id does nothing while a jump animates" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: StarMapCanvas reads current props, not the first render's

**Files:**
- Modify: `tests/unit/starmap-input-lock.test.jsx`
- Modify: `src/features/navigation/StarMapCanvas.jsx`

**Step 1: Write the failing test**

Add a second `describe` to the same file (it reuses `renderCanvas`):

```jsx
// The scene is built once on mount, so its handlers must read callbacks
// through a ref or they call the first render's forever
describe('StarMapCanvas callbacks', () => {
  afterEach(cleanup);

  it('a click calls the latest onSystemDeselected', async () => {
    const { props, click, rerender } = await renderCanvas();
    const latest = { ...props, onSystemDeselected: vi.fn() };
    rerender(latest);

    click();

    expect(latest.onSystemDeselected).toHaveBeenCalledTimes(1);
    expect(props.onSystemDeselected).not.toHaveBeenCalled();
  });
});
```

**Step 2: Run it to verify it fails**

Run: `npm test -- tests/unit/starmap-input-lock.test.jsx`
Expected: FAIL, `latest.onSystemDeselected` was not called.

**Step 3: Minimal implementation**

1. Add `useLayoutEffect` to the `react` import.
2. Near the other refs at the top of the component:

```js
    // The scene is built once, so its handlers read callbacks through this
    const propsRef = useRef(props);
    useLayoutEffect(() => {
      propsRef.current = props;
    });
```

3. Inside the mount effect, replace every `props.` with `propsRef.current.`. There are five places: the click handler's `onSystemSelected`/`onSystemDeselected`, `selectStarById`, `deselectStarMethod`, and the `onStarmapMethodsReady` block. Check with `grep -n "props\.on" src/features/navigation/StarMapCanvas.jsx`, which should list only `propsRef.current.on...` lines.
4. Leave the mount effect's `[]` deps and its `exhaustive-deps` suppression alone.

**Step 4: Run it to verify it passes**

Run: `npm test -- tests/unit/starmap-input-lock.test.jsx tests/unit/starmap-drag-click.test.jsx`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/unit/starmap-input-lock.test.jsx src/features/navigation/StarMapCanvas.jsx
git commit -m "fix(starmap): the scene calls the latest selection callbacks, not the first render's" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: StarMapCanvas's other scene refs update in `useLayoutEffect` (refactor)

**Files:**
- Modify: `src/features/navigation/StarMapCanvas.jsx:88-96`

**Step 1:** Change the two effects that update `autoRotationPrefRef` and `reducedMotionRef` from `useEffect` to `useLayoutEffect` (keep their deps). That way every ref the scene reads follows one rule.

**Step 2: Verify**

Run: `npm test -- tests/unit/starmap-drag-click.test.jsx tests/unit/starmap-input-lock.test.jsx tests/property/starmap-scene-initialization.property.test.jsx`
Expected: PASS

**Step 3: Commit**

```bash
git add src/features/navigation/StarMapCanvas.jsx
git commit -m "refactor(starmap): every ref the scene reads updates in a layout effect" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: `handleEncounterTriggered` is stable (refactor)

**Files:**
- Modify: `src/hooks/useEncounterOrchestration.js`

**Step 1: Make it stable**

```js
  const handleEncounterTriggered = useCallback(
    /** @param {EncounterData} encounterData */
    (encounterData) => {
      setCurrentEncounter(encounterData);
      setEncounterPhase('initial');
      setViewModeRef.current?.(VIEW_MODES.ENCOUNTER);
    },
    []
  );
```

**Step 2: Remove both suppressions**
- The encounter-event effect (~line 296): delete the two explanatory comment lines and `// eslint-disable-next-line react-hooks/exhaustive-deps`; deps become `[encounterEvent, currentEncounter, handleEncounterTriggered]`.
- The near-end subscription effect (~line 318): delete its two comment lines and the disable line; deps become `[game, handleEncounterTriggered]`.

**Step 3: Verify**

Run: `npx eslint src/hooks/useEncounterOrchestration.js --max-warnings 0` → clean.
Run: `npm test -- tests/integration/encounter-buffering.integration.test.jsx tests/integration/two-step-encounter-flow.integration.test.jsx tests/unit/encounter-animation-timing.test.js`
Expected: PASS

**Step 4: Commit**

```bash
git add src/hooks/useEncounterOrchestration.js
git commit -m "refactor(encounters): stable encounter trigger, so its effects need no lint suppressions" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: `useNotification` clears its timers on unmount

**Files:**
- Create: `tests/unit/notification-unmount.test.jsx`
- Modify: `src/hooks/useNotification.js`

**Step 1: Write the failing test**

```jsx
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useNotification } from '../../src/hooks/useNotification';

// React 18 ignores setState after unmount, so "nothing throws" can't fail;
// the pending timer count is what shows the cleanup ran
describe('useNotification unmount', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('leaves no timer pending', () => {
    const { result, unmount } = renderHook(() => useNotification());
    act(() => result.current.showError('Save failed'));

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
```

**Step 2: Run it to verify it fails**

Run: `npm test -- tests/unit/notification-unmount.test.jsx`
Expected: FAIL, expected 1 to be 0.

**Step 3: Minimal implementation**

Add `useEffect` to the `react` import. After `clearNotifications` is defined:

```js
  // Pending dismiss and fade timers would otherwise outlive the provider
  useEffect(() => clearNotifications, [clearNotifications]);
```

**Step 4: Run it to verify it passes**

Run: `npm test -- tests/unit/notification-unmount.test.jsx tests/property/notification-queueing.property.test.jsx`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/unit/notification-unmount.test.jsx src/hooks/useNotification.js
git commit -m "fix(notifications): unmounting clears pending toast timers" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Delete the unused coordinator/manager `clearSave` (refactor)

**Files:**
- Modify: `src/game/state/game-coordinator.js` (delete `clearSave() { return this.saveLoadManager.clearSave(); }`, ~line 1928)
- Modify: `src/game/state/managers/save-load.js` (delete the `clearSave` method with its JSDoc, ~lines 200–207, and the `clearSave as clearSaveFromStorage,` import line)
- Modify: `tests/unit/manager-coverage-gaps.test.js:94-99` (delete the `describe('clearSave', ...)` block)

Keep `clearSave` in `src/game/state/save-load.js`; tests use it for setup.

**Step 1:** Make the three deletions.

**Step 2: Verify**

Run: `grep -rn "\.clearSave()" src tests` → no output.
Run: `npm test -- tests/unit/manager-coverage-gaps.test.js tests/property/import-resolution.property.test.js`
Expected: PASS

**Step 3: Commit**

```bash
git add src/game/state/game-coordinator.js src/game/state/managers/save-load.js tests/unit/manager-coverage-gaps.test.js
git commit -m "refactor(save): drop the uncalled coordinator and manager clearSave" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: App shows save and unexpected-error toasts by subscribing directly (refactor)

**Files:**
- Modify: `src/App.jsx` (lines 72, 74, 148–158)

**Step 1: Edit**
- Delete `const saveFailedEvent = useGameEvent(EVENT_NAMES.SAVE_FAILED);` and `const unexpectedError = useGameEvent(EVENT_NAMES.UNEXPECTED_ERROR);`.
- Replace the two effects under `// Surface save failures to the player` with:

```js
  // Subscribed directly, like the scanner toasts: these carry their data in
  // the event, and a hook would re-render all of App for each one
  useEffect(() => {
    if (!game || !showError) return;
    /** @param {unknown} data */
    const handleErrorNotice = (data) => {
      const { message } = /** @type {{message: string}} */ (data);
      if (message) showError(message);
    };
    game.subscribe(EVENT_NAMES.SAVE_FAILED, handleErrorNotice);
    game.subscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleErrorNotice);
    return () => {
      game.unsubscribe(EVENT_NAMES.SAVE_FAILED, handleErrorNotice);
      game.unsubscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleErrorNotice);
    };
  }, [game, showError]);
```

**Step 2: Verify**

Run: `npm test -- tests/integration/app-notifications.integration.test.jsx tests/integration/unexpected-error-notice.integration.test.jsx tests/unit/error-reporting.test.jsx`
Expected: PASS (these emit the real events, so they guard the behaviour)

**Step 3: Commit**

```bash
git add src/App.jsx
git commit -m "refactor(app): error toasts subscribe directly instead of re-rendering App" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: TitleScreen reads the save state with lazy initializers (refactor)

**Files:**
- Modify: `src/features/title-screen/TitleScreen.jsx:10,30-38`

**Step 1: Edit**

```js
  const [hasSave, setHasSave] = useState(() => game.hasSavedGame());
  const [loadError, setLoadError] = useState(
    /** @type {() => string|null} */ (() => game.getLoadError())
  );
```

Delete the `// Check for saved game on mount` effect, and remove `useEffect` from the import (it is the file's only effect).

**Step 2: Verify**

Run: `npm test -- tests/property/continue-button-visibility.property.test.jsx tests/unit/load-error-safety-net.test.jsx tests/property/new-game-confirmation.property.test.jsx`
Expected: PASS

**Step 3: Commit**

```bash
git add src/features/title-screen/TitleScreen.jsx
git commit -m "refactor(title): read the save state during the first render, not after it" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 14: SystemPanel decides the critical-damage modal during render (refactor)

**Files:**
- Modify: `tests/integration/critical-damage-jump-feedback.integration.test.jsx`
- Modify: `src/features/navigation/SystemPanel.jsx:91-113`

**Step 1: Add a guard test**

This is a refactor, so the test passes before and after the change. Add a third star (`id: 2`, any name, same shape) to the `useStarData` mock, then add:

```jsx
  it('opens the modal for the first damaged target only', () => {
    mockValidation = {
      valid: false,
      code: 'critical_damage',
      reason: 'Hull (5%) critically damaged. Repairs required before departure.',
      distance: 4.3,
      fuelCost: 15,
      jumpTime: 1,
    };
    const panel = (id) => (
      <SystemPanel
        viewingSystemId={id}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    const { rerender } = render(panel(1));
    expect(screen.getByText('Ship Damaged')).toBeTruthy();

    rerender(panel(2));
    expect(screen.queryByText('Ship Damaged')).toBeNull();
  });
```

Run: `npm test -- tests/integration/critical-damage-jump-feedback.integration.test.jsx` → PASS.

**Step 2: Replace the ref and effect**

Delete `criticalDamageShownRef` and its `useEffect`, and put this in their place (keep the comment above them):

```js
  const [criticalDamageShown, setCriticalDamageShown] = useState(false);
  const modalKey = `${viewingSystemId}:${currentSystemId}:${isCriticalDamageError}`;
  const [prevModalKey, setPrevModalKey] = useState(
    /** @type {string|null} */ (null)
  );
  if (modalKey !== prevModalKey) {
    setPrevModalKey(modalKey);
    const isTargetSystem = viewingSystemId !== currentSystemId;
    if (isTargetSystem && isCriticalDamageError && !criticalDamageShown) {
      setCriticalDamageShown(true);
      setShowCriticalDamageModal(true);
    } else {
      setShowCriticalDamageModal(false);
    }
  }
```

If `useRef` is no longer used, remove it from the import (it is still used for `headingRef`, so check first).

**Step 3: Verify**

Run: `npm test -- tests/integration/critical-damage-jump-feedback.integration.test.jsx`
Expected: PASS (all tests)

**Step 4: Commit**

```bash
git add tests/integration/critical-damage-jump-feedback.integration.test.jsx src/features/navigation/SystemPanel.jsx
git commit -m "refactor(navigation): the critical-damage modal is decided during render" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 15: CLAUDE.md guidance

**Files:**
- Modify: `CLAUDE.md`

**Step 1:** Under **React Patterns**, replace the line `- Three.js scenes initialize once in \`useEffect\` with empty deps; dispose on unmount` with these five bullets, copied verbatim from section 4 of the design doc:

```markdown
- Three.js scenes initialize once in `useEffect` with empty deps; dispose on unmount. Read props and callbacks inside the scene through a ref updated in `useLayoutEffect`, never from the first render's closure.
- Effects are for syncing with something outside React (game events, DOM, browser APIs). Compute derived state during render; respond to a user action in its handler.
- Every timer, listener, or subscription an effect or hook creates is removed in its cleanup, including hooks that live at the app root.
- A suppressed `react-hooks/exhaustive-deps` needs a comment saying why each omitted dep is stable. If you can't say, use a ref or `useCallback` instead.
- A `requestAnimationFrame`-driven Promise must `reject` when a frame throws, or its `finally` never runs. Don't add a `setTimeout` safety net around rAF work: background tabs pause rAF but still fire timers.
```

**Step 2:** Under **Architecture**, directly after the `- **Managers.** ...` bullet, add:

```markdown
- Gate a game action in its `GameCoordinator`/manager method, not only in the UI that triggers it — a UI-only gate leaves every other caller open.
```

**Step 3: Commit**

```bash
git add CLAUDE.md
git commit -m "docs(claude): rules for effects, timers, rAF promises and gating game actions" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 16: Full verification

**Step 1:** Run `make all`.
Expected: lint (incl. CSS), format, typecheck, build, tests, knip and dup all pass. Knip may flag something left unused by Tasks 3 or 11; delete it rather than suppressing.

**Step 2:** If formatting changed files, commit them:

```bash
git add -A
git commit -m "style: format" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

**Step 3: Manual check (UAT)**
- Start a jump, switch tabs for more than 10 s, then come back. Input stays locked until the zoom-out finishes, and the camera returns to its original view.
- Mid-jump, click stars and empty space. Nothing gets selected and no panel opens.
- With OS reduced motion on, jumps still complete and encounters still show.

# Timers and Effects Hardening: Design

## Why

An audit of every `setTimeout`/`setInterval` and every `useEffect` in `src` found one real race and several traps that haven't fired yet. The component timers are cleaned up properly. The problems are timers that nothing owns, a timer racing `requestAnimationFrame`, and callbacks a mount-only effect captures from the first render.

The watchdog decision was checked with `/rethink`. The record is in `paad/logs/rethink.md` (2026-12-06).

## 1. Jump animation and jump gate

### Problem
- `playJumpAnimation` (`src/game/engine/game-animation.js`) starts a 10 s watchdog `setTimeout`. In a background tab, rAF pauses but the throttled timer still fires. `_cleanup()` then unlocks input and clears `isAnimating` while the async sequence is still suspended. On return:
  - only the current phase finishes instantly; later phases run their full 1-3 s with input unlocked;
  - `_cleanup` has nulled `originalCameraState`, so zoom-out is skipped and the camera stays at the side view;
  - a second jump can overlap the first, sharing scratch vectors and `originalCameraState`.
- The frame callbacks (`animateCameraFrame`, `animateShipFrame`) only get `resolve`. A throw inside one leaves the phase promise pending forever, so `finally` never runs. Today the watchdog is the only recovery.
- Jumps are not gated by the animation. `GameCoordinator.executeJump` commits fuel, location and day before the animation starts. Star picks and the SystemPanel Jump button ignore the input lock.

### Design
- Delete the watchdog, `ANIMATION_CONFIG.ANIMATION_TIMEOUT`, and the doc lines that mention a timeout.
- Wrap each frame body in `try { ... } catch (e) { reject(e) }`, so a throw reaches `playJumpAnimation`'s existing `catch`/`finally`.
- StarMapCanvas's click handler and `selectStarById` return early while `inputLockManager.isInputLocked()`. The Jump button can then not be reached mid-animation.
  - This keeps SystemPanel's `onJumpComplete` from running for a rejected second jump. Running it would reveal the first jump's buffered encounter mid-animation.
- Backstop: `GameCoordinator.executeJump` returns `{ success: false, reason: 'Already jumping' }` if `this.animationSystem?.isAnimating`, before committing anything.

### Tests
- A frame callback that throws makes `playJumpAnimation` settle, with input unlocked and `isAnimating` false.
- `executeJump` while animating returns failure and leaves fuel, location and day unchanged.
- A canvas click while input is locked selects nothing and calls no callback.

## 2. Stale closures and leftover timers

- **StarMapCanvas.** Add `propsRef`, updated in `useLayoutEffect` (the pattern DialoguePanel and useClickOutside already use). The scene's handlers read `propsRef.current.*`. The mount-only effect and its suppression stay.
  - Move `autoRotationPrefRef` and `reducedMotionRef` to `useLayoutEffect` too, so every ref the scene reads follows the rule in section 4.
  - Test: rerender with a new `onSystemSelected`, click a star, and assert the new callback fired.
- **useEncounterOrchestration.** `handleEncounterTriggered` becomes `useCallback(..., [])` and calls `setViewModeRef.current?.(...)` directly. Remove both `exhaustive-deps` suppressions (`:296`, `:318`). Behaviour stays the same; the lint rule is the guard.
  - Removing them exposed `react-hooks/set-state-in-effect` on the encounter-event effect. An `exhaustive-deps` suppression makes the React Compiler skip the whole hook, which hides every compiler-based rule. That effect copied `useGameEvent`'s value into state, so the hook now subscribes to `ENCOUNTER_TRIGGERED` itself and App no longer passes the event in (rethink log, 2026-12-06).
  - An encounter announced while another is showing still waits until that one closes. Every way an encounter ends now goes through one function, which also clears the combat context when a failed resolution abandons an encounter.
- **useNotification.** `useEffect(() => clearNotifications, [clearNotifications])` clears pending timers on unmount.
  - Test: show a notification, unmount, and assert `vi.getTimerCount() === 0`. Asserting "nothing throws" can't fail: React 18 ignores a `setState` after unmount.
- **clearSave.** Delete `SaveLoadManager.clearSave` and `GameCoordinator.clearSave`; they have no callers outside their coverage test (`tests/unit/manager-coverage-gaps.test.js:94`). Keep the storage-level `clearSave` in `src/game/state/save-load.js`, which tests use for setup.

## 3. Effects that don't need to be effects

- **`App.jsx` SAVE_FAILED and UNEXPECTED_ERROR toasts.** Replace the `useGameEvent` + effect pair with a direct `game.subscribe`, like the scanner and passenger toasts.
  - Behaviour stays the same: these are direct-data events, so `useGameEvent` never replays a pre-mount value.
  - It removes an App-wide re-render per error.
- **`TitleScreen.jsx`.** Lazy `useState` initializers instead of a mount effect.
- **`SystemPanel.jsx` critical-damage modal.** Adjust state during render, keyed on (`viewingSystemId`, `currentSystemId`, `isCriticalDamageError`). The "shown once" flag becomes state.
  - Test: two damaged targets in a row open the modal once.
- **Not changed:**
  - `EndCredits.jsx:105`: calling `onCreditsComplete` from `onfinish` would make the scroll effect depend on the prop and restart the scroll on a parent re-render.
  - `DialoguePanel.jsx:147`: it reacts to an external-store transition. Dialogue can end from inside the game, not only from a click.

## 4. CLAUDE.md guidance

Under **React Patterns**, replace the Three.js bullet and add four bullets:

```markdown
- Three.js scenes initialize once in `useEffect` with empty deps; dispose on unmount. Read props and callbacks inside the scene through a ref updated in `useLayoutEffect`, never from the first render's closure.
- Effects are for syncing with something outside React (game events, DOM, browser APIs). Compute derived state during render; respond to a user action in its handler.
- Every timer, listener, or subscription an effect or hook creates is removed in its cleanup, including hooks that live at the app root.
- A suppressed `react-hooks/exhaustive-deps` needs a comment saying why each omitted dep is stable. If you can't say, use a ref or `useCallback` instead.
- A `requestAnimationFrame`-driven Promise must `reject` when a frame throws, or its `finally` never runs. Don't add a `setTimeout` safety net around rAF work: background tabs pause rAF but still fire timers.
```

The `exhaustive-deps` bullet was later removed from CLAUDE.md. A suppression of that rule makes the React Compiler skip the whole component or hook, which hides every compiler-based lint rule there. So a comment explaining the omitted deps can't make the suppression safe (rethink log, 2026-12-06).

Under **Architecture → Managers**, add:

```markdown
- Gate a game action in its `GameCoordinator`/manager method, not only in the UI that triggers it — a UI-only gate leaves every other caller open.
```

There is no blanket timer ban and no new lint rule. The codebase's timers are fine; the bugs came from who owns a timer and from timers racing rAF.

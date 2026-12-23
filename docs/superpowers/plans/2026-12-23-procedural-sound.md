# Procedural Sound Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The game makes its own sounds for clicks, jumps, docking, encounters, and backgrounds, and a Sound dialog lets the player choose which ones they hear.

**Architecture:** `src/sound/` holds a browser-stored settings store, the sound recipes, an engine that plays them through Web Audio, and a small module (`index.js`) that checks the settings before anything plays. One hook at the app root feeds it clicks, dock events, the current screen, and tab visibility. The star map feeds it jumps.

**Tech Stack:** React 18, the browser's Web Audio API, Vitest with Testing Library, the project's i18n catalogs. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-23-procedural-sound-design.md`. Its appendix holds every recipe number.

## Global Constraints

- No audio files and no new dependency.
- Defaults: everything on except Background; volume 50.
- Settings live in `localStorage` under `trampFreighterSound`, never in the game save.
- Create no audio context until there is something to play.
- Sound never breaks the game: if Web Audio is missing or throws, even in a timer or an `onended` callback, stop every sound and carry on silently.
- Every timer, listener, subscription, and audio node is released.
- `src/sound/` imports nothing from `@components`, `@features`, `@hooks`, or `@context`.
- No `Math.random`. Use `SeededRandom` from `@game/utils/seeded-random.js`.
- All player-facing text comes from the `en`, `es`, and `fr` catalogs.
- TDD: write one failing test, make it pass, then write the next. A step that lists several tests means that cycle for each.
- While working, run only the affected tests and `npm run typecheck`. `make all` runs once, in Task 7.
- Commit messages are plain `-m` strings, each ending with `-m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"`.

## Two departures from the spec

- **The encounter alert is played where an encounter is revealed, not when the view mode becomes `ENCOUNTER`.** A player can jump away while the last outcome is still on screen. The view mode is then already `ENCOUNTER`, so a second encounter would open in silence.
- **The recipes file is the config module.** The recipes are about 150 numbers that mean nothing apart from the call they sit in, so `src/sound/recipes.js` keeps them inline and joins the lint list of config modules.

## Review Focus

1. **The tab is hidden while docked with Background on:** audio time stops but timers don't, so clanks would pile up and play together on return. None may be scheduled while the context isn't running (Task 2).
2. **A second encounter opens over the first one's outcome:** the alert must play again (Task 4).
3. **Only Background is on when the page loads:** the browser blocks sound until a click, so that click must start it although clicks make no tick (Task 3).
4. **The screen changes faster than the crossfade:** only the last background may keep playing (Task 2).
5. **Stored settings are damaged, such as `volume: 900` or `click: "yes"`:** bad fields get their default and good ones are kept (Task 1).

## File Structure

| File | Responsibility |
|---|---|
| `src/sound/recipes.js` | Every number, the defaults, and one function per sound |
| `src/sound/sound-settings.js` | The stored choices and their subscribers |
| `src/sound/sound-engine.js` | The audio context, playing and stopping voices, crossfades |
| `src/sound/index.js` | The only module others import to make sound; checks settings and catches errors |
| `src/sound/jump-sound.js` | Lines the jump sound up with the animation |
| `src/hooks/useGameSound.js` | Connects clicks, docking, screen, and visibility |
| `src/features/sound/SoundModal.jsx`, `.module.css` | The dialog |
| `src/components/styles/toggle.module.css` | The switch styles, moved out of `CameraControls.module.css` |
| `src/i18n/locales/{en,es,fr}/sound.js` | The dialog's text |
| `tests/fake-audio-context.js` | A recording stand-in for the browser's `AudioContext` |

---

### Task 1: Settings store

**Files:**
- Create: `src/sound/recipes.js` (constants only for now), `src/sound/sound-settings.js`
- Modify: `eslint.config.mjs` (add `src/sound/recipes.js` to the config-module `files` list and to the `NUMERIC_HOME` message)
- Test: `tests/unit/sound-settings.test.js`, `tests/unit/lint-locks.test.js`

**Interfaces — Produces:**

```js
// recipes.js
export const SOUND_DEFAULTS = Object.freeze({
  click: true, jump: true, docking: true, alert: true, background: false,
  volume: 50, // percent
});
export const MAX_VOLUME = 100;

// sound-settings.js
/** @typedef {'click'|'jump'|'docking'|'alert'|'background'} SoundSwitch */
/** @typedef {Record<SoundSwitch, boolean> & {volume: number}} SoundSettings */
export function getSoundSettings()            // Readonly<SoundSettings>, same object until a change
export function setSoundSetting(key, value)   // saves, then notifies
export function subscribeSound(listener)      // returns an unsubscribe function
```

- [ ] **Step 1: Write the tests.** Copy the `vi.resetModules()` and dynamic `import()` pattern in `tests/unit/i18n-core.test.js`, because the store reads storage when it loads. `load(stored)` below sets `trampFreighterSound` and imports a fresh module.

```js
it('starts with everything on except background', async () => {
  const s = await load(null);
  expect(s.getSoundSettings()).toEqual({
    click: true, jump: true, docking: true, alert: true,
    background: false, volume: 50,
  });
});
it('remembers a change for the next visit', async () => {
  const s = await load(null);
  s.setSoundSetting('jump', false);
  vi.resetModules();
  const again = await import('@/sound/sound-settings.js');
  expect(again.getSoundSettings().jump).toBe(false);
});
it('replaces damaged fields and keeps good ones', async () => {
  const s = await load('{"click":"yes","volume":900,"jump":false,"junk":1}');
  expect(s.getSoundSettings()).toEqual({
    click: true, jump: false, docking: true, alert: true,
    background: false, volume: 50,
  });
});
it.each(['not json', 'null', '[]', '3'])('uses the defaults for %s', async (raw) => {
  const s = await load(raw);
  expect(s.getSoundSettings()).toEqual(SOUND_DEFAULTS);
});
it('still changes when storage throws', async () => {
  const s = await load(null);
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new Error('full');
  });
  s.setSoundSetting('volume', 20);
  expect(s.getSoundSettings().volume).toBe(20);
});
it('tells subscribers until they unsubscribe', async () => {
  const s = await load(null);
  const listener = vi.fn();
  const off = s.subscribeSound(listener);
  s.setSoundSetting('click', false);
  off();
  s.setSoundSetting('click', true);
  expect(listener).toHaveBeenCalledTimes(1);
});
```

In `lint-locks.test.js`, add `['src/sound/recipes.js', 'export const X = 7;\n']` beside the passing `src/game/constants/economy.js` case.

- [ ] **Step 2: Run them and see them fail.** `npm test -- tests/unit/sound-settings.test.js tests/unit/lint-locks.test.js`
- [ ] **Step 3: Implement.** A volume is valid when it is a finite number from 0 to `MAX_VOLUME`; a switch is valid when it is a boolean. Type the parsed value as `unknown` and narrow it. Comment why the choices aren't in the save, as `src/i18n/index.js` does.
- [ ] **Step 4: Run them again, and `npm run typecheck`.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(sound): remember which sounds the player wants`

---

### Task 2: Engine and recipes

**Files:**
- Modify: `src/sound/recipes.js`
- Create: `src/sound/sound-engine.js`, `tests/fake-audio-context.js`
- Test: `tests/unit/sound-engine.test.js`

**Interfaces — Produces:**

```js
// recipes.js. `kit` holds gain, filt, osc, noise, lfo, env, tone, and burst from
// the spec's appendix, all ending at the voice's own output, `kit.out`.
/** @type {Record<SoundName, (kit: Kit, t: number) => void>} */
export const RECIPES   // click, dock, undock, alert, jump, thump
/** @type {Record<BackgroundName, {level: number, start: (kit, t) => void,
 *   repeat?: {first?: number, every: number, play: (kit, now, random) => void}}>} */
export const BACKGROUNDS // orbit, station, encounter
export const JUMP_THUMP_AT = 2;       // seconds into the jump sound
export const ENGINE_CONFIG            // limiter, noise length and offset range, fade constants

// sound-engine.js
/** @typedef {'click'|'dock'|'undock'|'alert'|'jump'|'thump'} SoundName */
/** @typedef {'orbit'|'station'|'encounter'} BackgroundName */
// createContext: () => AudioContext; onError: (error: unknown) => void
export function createSoundEngine(createContext, onError)
// → {
//   unlock(): void                     create the context if needed, and resume it
//   play(name, delay = 0): () => void  returns a function that fades it out
//   stop(name): void                   fades out every playing voice of that name
//   setBackground(name | null): void
//   setVolume(percent): void           remembered if there is no context yet
//   setHidden(hidden): void
//   close(): void                      clear the timers and close the context, if there is one
// }

// tests/fake-audio-context.js
export class FakeAudioContext {
  static instances = [];   // reset with FakeAudioContext.reset()
  currentTime = 0;
  state = 'running';       // suspend(), resume(), and close() change it and return promises
  sources = [];            // {kind: 'osc'|'noise', type, frequency, startedAt, offset, stoppedAt, onended}
  // createGain, createBiquadFilter, createOscillator, createBufferSource,
  // createBuffer, and createDynamicsCompressor return nodes with connect
  // (returning its argument), disconnect, and recording AudioParams
  playing(at = this.currentTime) // sources started and not stopped by `at`; none once closed
}
export function installFakeAudio() // vi.stubGlobal('AudioContext', FakeAudioContext), then reset
// installFakeAudio(), vi.resetModules(), then the result of importAll()
export async function loadWithFakeAudio(importAll) // importAll: () => Promise<T>
```

**Decisions**
- Each `play` or background is one voice: its own output gain into the master gain, plus the list of sources it started. Stopping fades that gain and stops the sources. When the last source ends, disconnect the voice and forget it.
- The master gain is `percent / 100`, into the limiter, then the destination. Change it with `setTargetAtTime`, time constant 0.05.
- `play` and `setBackground` create the context if there isn't one. `setBackground(null)`, `stop`, `setVolume`, and `setHidden` never create it.
- `setBackground` with the name already playing does nothing.
- `thump` is the last two sounds of the jump recipe, shared by both. In `thump` it starts at `t`.
- Noise comes from `new SeededRandom('sound-noise')`, filled once per context. The station's repeats use `new SeededRandom('sound-station')`.
- Each noise source starts at a random point in the first 3 seconds of the buffer, drawn from one `new SeededRandom('sound-offset')` per engine. Without this every click is the same sample, and the station's voices share their noise in step.
- `repeat` runs on a `setInterval` that skips its turn unless `context.state === 'running'`, and is cleared with the voice. The station has `every: 4`. The encounter has `first: 1, every: 3.5`.
- `resume()`, `suspend()`, and `close()` can reject, so catch all three. Don't resume while hidden.
- Timer and `onended` callbacks run outside any caller's `try`, so each catches its own errors and passes them to `onError`. Uncaught, they would reach the window's `error` listener, which shows the player an error notice.

- [ ] **Step 1: Write the fake context and the tests,** with `vi.useFakeTimers()` for the repeats.

```js
it.each(['click', 'dock', 'undock', 'alert', 'jump', 'thump'])('%s starts and ends', (name) => {
  engine.play(name);
  const { sources } = FakeAudioContext.instances[0];
  expect(sources.length).toBeGreaterThan(0);
  expect(sources.every((s) => Number.isFinite(s.stoppedAt))).toBe(true);
});
it('makes no context until something plays', () => {
  engine.setVolume(30);
  engine.setHidden(false);
  engine.setBackground(null);
  engine.stop('jump');
  expect(FakeAudioContext.instances).toHaveLength(0);
});
it('uses the volume set before the first sound', () => { /* master gain is 0.3 after setVolume(30), play('click') */ });
it('delays a sound', () => {
  engine.play('jump', 1.5);
  expect(Math.min(...ctx().sources.map((s) => s.startedAt))).toBe(1.5);
});
it('puts the thump two seconds into the jump', () => {
  engine.play('jump');
  // The thump's 130 Hz sine
  expect(ctx().sources.find((s) => s.frequency === 130).startedAt).toBe(2);
});
it('leaves only the last background after fast changes', () => {
  engine.setBackground('orbit');
  engine.setBackground('station');
  engine.setBackground('encounter');
  const left = ctx().playing(60);
  expect(left.some((s) => s.frequency === 65.4)).toBe(true); // encounter
  expect(left.some((s) => s.frequency === 55 || s.frequency === 100)).toBe(false);
});
it('does not restart the background already playing', () => { /* source count is unchanged by a second setBackground('orbit') */ });
it('stores up no clanks while the tab is hidden', () => {
  engine.setBackground('station');
  engine.setHidden(true);
  const before = ctx().sources.length;
  vi.advanceTimersByTime(10 * 60 * 1000);
  expect(ctx().sources).toHaveLength(before);
});
it('ends the repeats with the background', () => {
  engine.setBackground('encounter');
  engine.setBackground(null);
  expect(vi.getTimerCount()).toBe(0);
});
it('reports a throw in a repeat instead of letting it escape', () => {
  engine.setBackground('encounter');
  ctx().createOscillator = () => { throw new Error('no audio'); };
  expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
  expect(onError).toHaveBeenCalledTimes(1);
});
it('closes without a context, and ends everything with one', () => { /* close() first: no throw, no instances. Then setBackground('station') and close(): state is 'closed', no timers */ });
it('starts each noise at its own place in the buffer', () => { /* play('click') twice: the two noise sources have different offsets, both from 0 to 3 */ });
it('stops one kind of sound and leaves the others', () => { /* play jump and dock; stop('jump'); only the dock sources keep their own stop times */ });
it('does not resume while hidden', () => { /* setHidden(true), unlock(): state stays 'suspended'; setHidden(false): 'running' */ });
```

Write the tests given as a comment out in full, asserting exactly what the comment says.

- [ ] **Step 2: Run them and see them fail.** `npm test -- tests/unit/sound-engine.test.js`
- [ ] **Step 3: Implement.** Copy the recipes and helper definitions from the spec's appendix without changing a number. `lfo` connects an oscillator through a gain of `depth` to the parameter. `env` sets 0 at `t0`, ramps linearly to `peak` at `t0 + a`, then exponentially to 0.0001 at `t0 + a + d`.
- [ ] **Step 4: Run them again, and `npm run typecheck`.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(sound): synthesize the game's sounds`

---

### Task 3: The sound module

**Files:**
- Create: `src/sound/index.js`
- Test: `tests/unit/sound-module.test.js`

**Interfaces**
- Consumes: Tasks 1 and 2.
- Produces:

```js
export function playSound(name, delay = 0) // () => void, always safe to call
export function setSoundScreen(background) // BackgroundName | null for the current screen
export function unlockSound()              // call from a click or key press
export function setSoundHidden(hidden)
export function previewSound(key)          // SoundSwitch | 'volume'
export { getSoundSettings, setSoundSetting, subscribeSound }
```

**Decisions**
- Names map to switches: `click` to `click`; `jump` and `thump` to `jump`; `dock` and `undock` to `docking`; `alert` to `alert`.
- Nothing plays, and no context is created, when the switch is off or the volume is 0. `unlockSound` creates a context only if the volume is above 0 and at least one switch is on.
- The module subscribes to the settings once, when it loads. A change sets the volume, stops the sounds of every switch that is off, and starts or stops the background.
- `previewSound('volume')` plays the tick even when Button clicks is off, because the player is asking to hear the level. At volume 0 it plays nothing.
- For a switch, `previewSound` plays `click`, `jump`, `dock`, or `alert`. For `background` it does nothing if the current screen has one, because the switch has just started it. Otherwise it plays `orbit` for 4 seconds (`BACKGROUND_PREVIEW_MS` in `recipes.js`), then returns to the current screen's background. A screen or settings change cancels the timer.
- Every call into the engine is caught, including the functions `playSound` returns. If one throws, the engine calls `onError`, or `AudioContext` is missing, log it once through `devLog`, cancel the preview timer, close the engine, and make no more attempts. Closing matters: otherwise a background already playing could no longer be switched off.

- [ ] **Step 1: Write the tests.** Load a fresh module for each with `loadWithFakeAudio(() => import('@/sound/index.js'))`.

```js
it('plays nothing for a switch that is off', () => {
  sound.setSoundSetting('jump', false);
  sound.playSound('jump');
  sound.playSound('thump');
  expect(FakeAudioContext.instances).toHaveLength(0);
});
it('makes no context when every switch is off', () => { /* all five off; unlockSound() and playSound of every name: no instances */ });
it('makes no context at volume 0', () => { /* volume 0; unlockSound() and playSound('click'): no instances */ });
it('starts a remembered background on the first click', () => {
  // Only Background is on, as remembered from the last visit
  sound.setSoundScreen('orbit');
  ctx().state = 'suspended'; // the browser is waiting for a click
  sound.unlockSound();
  expect(ctx().state).toBe('running');
  expect(ctx().playing().length).toBeGreaterThan(0);
});
it('keeps the background off by default', () => { /* setSoundScreen('orbit'): no instances */ });
it('follows the screen once background is on', () => { /* on, then 'orbit', then 'station': playing(60) has 100 Hz and no 55 Hz */ });
it('stops a sound when its switch goes off', () => { /* playSound('jump', 5), switch jump off: nothing is playing at 6 */ });
it('previews the background on a silent screen for four seconds', () => { /* previewSound('background') with screen null: 55 Hz playing; after 4000 ms, nothing at 60 */ });
it('cancels the background preview when a screen takes over', () => { /* preview, setSoundScreen('station'), 4000 ms: station still playing */ });
it('ticks for the volume even with clicks off, but not at 0', () => { /* click off; previewSound('volume'): one noise source; volume 0, again: still one */ });
it('stops everything after a failure', () => {
  // Background on, screen 'station', then the alert throws
  ctx().createOscillator = () => { throw new Error('no audio'); };
  expect(() => sound.playSound('alert')).not.toThrow();
  expect(ctx().playing(60)).toEqual([]);
  expect(vi.getTimerCount()).toBe(0);
  sound.playSound('click');
  expect(FakeAudioContext.instances).toHaveLength(1);
});
it.each(['missing', 'throwing'])('stays quiet when AudioContext is %s', (how) => {
  vi.stubGlobal('AudioContext', how === 'missing' ? undefined : class { constructor() { throw new Error('no audio'); } });
  expect(() => { sound.unlockSound(); sound.playSound('click')(); }).not.toThrow();
});
```

Write the commented tests out in full.

- [ ] **Step 2: Run them and see them fail.** `npm test -- tests/unit/sound-module.test.js`
- [ ] **Step 3: Implement `src/sound/index.js`.**
- [ ] **Step 4: Run them again, and `npm run typecheck`.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(sound): play only the sounds the player has on`

---

### Task 4: Clicks, docking, encounters, and backgrounds

**Files:**
- Create: `src/hooks/useGameSound.js`
- Modify: `src/App.jsx` (call the hook; alert when resuming an encounter), `src/hooks/useEncounterOrchestration.js` (alert in `reveal`)
- Test: `tests/unit/use-game-sound.test.jsx`, `tests/integration/app-sound.integration.test.jsx`

**Interfaces**
- Consumes: Task 3.
- Produces: `useGameSound(game, viewMode): void`

**Decisions**
- The click listener is on `document`, in the capture phase. It calls `unlockSound()` for every click, then plays `click` if the target is inside `button, a[href], input[type="checkbox"], [role="option"]` and that element is not disabled. A `keydown` listener calls only `unlockSound()`.
- Backgrounds by view mode: `ORBIT` to `orbit`, `STATION` to `station`, `ENCOUNTER` to `encounter`, anything else to `null`.
- `DOCKED` plays `dock`. `UNDOCKED` plays `undock` unless `game.isJumping()`. Comment why: a jump from the dock undocks first, and the two sounds would overlap.
- `visibilitychange` calls `setSoundHidden(document.hidden)`, and so does mounting.
- Cleanup removes every listener and subscription, and calls `setSoundScreen(null)`.
- The alert plays in `reveal()`, and in `handleStartGame` when `game.getOpenEncounter()` sends Continue to the encounter.

The sound module keeps one engine and one context for as long as it is loaded. So every test here, and in Tasks 5 and 6 wherever sound plays, gets fresh modules from `loadWithFakeAudio`. Import everything the test renders inside its callback, including `App`, the context providers, and the project's own test helpers, so they share one copy. Otherwise a later test plays into the first test's context, and "no `AudioContext` instances" passes whatever the code does.

- [ ] **Step 1: Write the hook tests,** with `renderHook`, `createRealGame()`, and `loadWithFakeAudio()`. Count ticks by their recipe: one new noise source per tick.

```js
it('ticks once for a button, and once for a switch clicked by its label', ...)
it('ticks when a handler stops propagation', ...)
it('does not tick for plain text, a disabled button, or a canvas', ...)
it('plays the docking and undocking sounds', ...)       // game.undock(), then game.dock()
it('plays no undocking sound when a jump leaves the dock', ...)
// game.setJumpAnimator(() => new Promise(() => {})), docked, game.executeJump(1):
// no 80 Hz source (the undocking push)
it('removes its listeners on unmount', ...)              // a click after unmount: no new sources
it('works after StrictMode mounts it twice', ...)        // one click, one tick
it('pauses while the tab is hidden', ...)                // document.hidden stubbed, visibilitychange dispatched
```

- [ ] **Step 2: Write the app tests.** Render `<App />` as `tests/unit/app-french.test.jsx` does, but with fresh modules for each test. Count alerts by their three 622 Hz sources.

```js
it('plays no docking sound when Continue resumes a docked game', ...) // no 95 Hz source
it('alerts when Continue returns to an open encounter', ...)          // three 622 Hz sources
it('alerts again for a second encounter opened over the last outcome', ...)
// Reveal one, choose an option so its outcome shows, then trigger another
// without continuing: six 622 Hz sources
it('makes no sound when every switch is off', ...)                    // no AudioContext instances
// Check this one can fail: with Button clicks on, the same steps make an instance
```

- [ ] **Step 3: Run both and see them fail.** `npm test -- tests/unit/use-game-sound.test.jsx tests/integration/app-sound.integration.test.jsx`
- [ ] **Step 4: Implement.** Call `useGameSound(game, viewMode)` in `App` right after `viewMode` is computed.
- [ ] **Step 5: Run them again,** with every test that names `useEncounterOrchestration` or renders `<App` (grep `tests/`), and `npm run typecheck`. Expected: PASS.
- [ ] **Step 6: Commit.** `feat(sound): hear clicks, docking, encounters, and where the ship is`

---

### Task 5: The jump

**Files:**
- Create: `src/sound/jump-sound.js`
- Modify: `src/game/engine/game-animation.js` (`JumpAnimationSystem`), `src/features/navigation/StarMapCanvas.jsx` (the `setJumpAnimator` call)
- Test: `tests/unit/jump-sound.test.js`, `tests/unit/jump-animation-reduced-motion.test.js`

**Interfaces**
- Consumes: `playSound(name, delay)` and `JUMP_THUMP_AT` (2).
- Produces:

```js
// JumpAnimationSystem: seconds from the start of the animation until the ship
// arrives, or null when no animation will play (reduced motion, unknown star)
secondsToArrival(originSystemId, destinationSystemId) // number | null

// jump-sound.js
/** @template T @param {number|null} arrival @param {() => Promise<T>} animate @returns {Promise<T>} */
export async function withJumpSound(arrival, animate)
```

**Decisions**
- `secondsToArrival` is `calculateZoomDuration() + calculateTravelDuration(distance)`, using the same star positions as `playJumpAnimation`.
- With a number, `withJumpSound` plays `jump` delayed by `arrival - JUMP_THUMP_AT` and stops it in a `finally`.
- With `null`, it plays `thump` and never stops it. The animation call returns at once, so stopping it would cut the thump off.
- `src/game/` must not import `src/sound/`. `StarMapCanvas` joins the two:

```js
game.setJumpAnimator((from, to, onNearEnd) =>
  withJumpSound(animationSystem.secondsToArrival(from, to), () =>
    animationSystem.playJumpAnimation(from, to, onNearEnd)
  )
);
```

- [ ] **Step 1: Write the tests.** Load `jump-sound.js` with `loadWithFakeAudio` for each test in `jump-sound.test.js`.

```js
// jump-animation-reduced-motion.test.js
it('gives no arrival time with reduced motion', () => {
  expect(makeSystem(true).secondsToArrival(0, 1)).toBeNull();
});
it('counts the zoom and the travel until arrival', () => {
  const system = makeSystem(false);
  // The same star is distance 0, the shortest travel: 1 s zoom + 1 s
  expect(system.secondsToArrival(0, 0)).toBe(2);
  expect(system.secondsToArrival(0, 1)).toBeGreaterThan(2);
});

// jump-sound.test.js
it.each([[2, 0], [4, 2]])('arriving at %s s starts the sound at %s s', ...) // earliest source's startedAt
it('stops the sound when the animation fails, and passes the error on', ...)
// animate rejects: the promise rejects with the same error, and nothing plays at 60
it('lets the arrival thump finish with reduced motion', async () => {
  await withJumpSound(null, async () => {});
  const thump = ctx().sources.find((s) => s.frequency === 130);
  expect(thump.startedAt).toBe(0);
  expect(thump.stoppedAt).toBeGreaterThan(0.8);
});
it('returns what the animation returns when Jump is off', ...) // and creates no context
```

- [ ] **Step 2: Run them and see them fail.** `npm test -- tests/unit/jump-sound.test.js tests/unit/jump-animation-reduced-motion.test.js`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** with every test that names `JumpAnimationSystem` or `setJumpAnimator` (grep `tests/`), and `npm run typecheck`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(sound): land the jump sound on the ship's arrival`

---

### Task 6: The Sound dialog

**Files:**
- Create: `src/features/sound/SoundModal.jsx`, `src/features/sound/SoundModal.module.css`, `src/components/styles/toggle.module.css`, `src/i18n/locales/{en,es,fr}/sound.js`
- Modify: `src/i18n/locales/{en,es,fr}/index.js`, `src/features/navigation/CameraControls.jsx` and `.module.css`, `src/features/navigation/MobileCameraToolbar.jsx`, `src/features/title-screen/TitleScreen.jsx` and `.module.css`
- Test: `tests/unit/sound-modal.test.jsx`, `tests/unit/mobile-camera-toolbar.test.jsx`

**Interfaces**
- Consumes: `getSoundSettings`, `setSoundSetting`, `subscribeSound`, and `previewSound` from `@/sound/index.js`; the shared `Modal`.
- Produces: `SoundModal({ isOpen, onClose })`, and `onShowSound?: () => void` on `MobileCameraToolbar`.

**Text**

| Key | en | es | fr |
|---|---|---|---|
| `sound.open` | Sound... | Sonido… | Son… |
| `sound.title` | Sound | Sonido | Son |
| `sound.volume` | Volume | Volumen | Volume |
| `sound.volumeValue` | `{percent, number}%` | `{percent, number} %` | `{percent, number} %` |
| `sound.click` | Button clicks | Clics de los botones | Clics des boutons |
| `sound.jump` | Jump | Salto | Saut |
| `sound.docking` | Docking and undocking | Atraque y desatraque | Arrivée et départ des stations |
| `sound.alert` | Encounter alert | Aviso de encuentro | Alerte de rencontre |
| `sound.background` | Background | Ambiente | Ambiance |

Use the no-break space before `%` that the language guide and typography tests ask for.

**Decisions**
- Read the settings with `useSyncExternalStore(subscribeSound, getSoundSettings)`.
- A switch calls `setSoundSetting(key, checked)`, then `previewSound(key)` if it was turned on. This happens in the change handler, not an effect.
- The volume is `<input type="range" min={0} max={MAX_VOLUME} step={5}>`, with the step in `recipes.js` and `aria-valuetext` from `sound.volumeValue`. Its change handler calls `setSoundSetting('volume', value)`, then `previewSound('volume')`, so the player hears each new level.
- Move the `settings-toggle-row`, `-label`, `-input`, and `-slider` rules to `toggle.module.css` as `toggle-row`, `toggle-label`, `toggle-input`, and `toggle-slider`, and use them in both places. Desktop Settings must look the same.
- Desktop Settings gets the button after Instructions. The phone popover gets it after Instructions and closes when it is pressed, as Instructions does. The title screen gets it below the language picker.

- [ ] **Step 1: Write the tests.** Load fresh modules for each test in `sound-modal.test.jsx` with `loadWithFakeAudio`, which also puts the settings back to their defaults.

```js
it('shows every sound on except background, at 50%', ...)
// five checkboxes by label; the slider has value 50 and aria-valuetext '50%'
it('saves a change at once', ...)               // Jump off: getSoundSettings().jump is false
it('plays a sample when a switch goes on', ...)  // Encounter alert off, then on: 622 Hz sources
it('plays no sample when a switch goes off', ...)
it('changes the volume and ticks at the new level', ...)
// Button clicks off, fireEvent.change to 20: the setting is 20, one noise source
it('opens from desktop Settings', ...)           // CameraControls, click Sound..., find the dialog
it('opens from the title screen', ...)           // TitleScreen, the same
// mobile-camera-toolbar.test.jsx
it('calls onShowSound and closes the popover', ...)
```

- [ ] **Step 2: Run them and see them fail.** `npm test -- tests/unit/sound-modal.test.jsx tests/unit/mobile-camera-toolbar.test.jsx`
- [ ] **Step 3: Implement.** Follow `CameraControls`' `showInstructions` state for opening and closing.
- [ ] **Step 4: Run them again,** with `tests/unit/i18n-*.test.*`, `tests/unit/camera-controls-*`, `tests/unit/mobile-camera-toolbar-css.test.js`, `tests/unit/title-screen-*`, `make lint-css`, and `npm run typecheck`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(sound): let the player choose which sounds to hear`

---

### Task 7: Documentation and final checks

**Files:**
- Modify: `DEVELOPMENT.md`, `CLAUDE.md`, and `docs/adding-a-language.md` if it lists the catalog files

- [ ] **Step 1: Update the documents.**
  - `DEVELOPMENT.md`: a short "Sound" section covering what `src/sound/` does, that everything goes through `@/sound/index.js`, how to add a sound, and that the choices live in `localStorage` under `trampFreighterSound`. Add `sound/`, `features/sound/`, and `useGameSound.js` to the file tree, and `src/sound/recipes.js` to the config-module list.
  - `CLAUDE.md`: add `src/sound/recipes.js` to the config modules under Constants.
- [ ] **Step 2: Run `make all`.** Expected: every stage passes. Fix what fails; don't suppress it.
- [ ] **Step 3: Check it in the running game,** in Chrome with the dev server. Expected, with no console errors:
  - the first click on the title screen ticks
  - docking, undocking, and a short and a long jump each play, with the thump on arrival
  - turning Background on starts it, and the screen changes crossfade
  - the Sound dialog opens from desktop Settings, the phone layout, and the title screen
- [ ] **Step 4: Commit.** `docs: describe the sound module`
- [ ] **Step 5: Ask the user to listen,** on headphones and on small speakers. How it sounds is theirs to approve.

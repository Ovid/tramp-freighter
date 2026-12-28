# Procedural Sound

## Why

The game is silent. Sound should make it feel like a place the player inhabits: docking should sound like arriving, a jump like a jump. Players must be able to choose which sounds they hear.

## Goals

- Every sound is generated in code with the Web Audio API. No audio files and no new dependency.
- A Sound dialog lets the player switch each kind of sound on or off and set the volume.
- By default everything is on except Background.
- The sounds match the ones chosen by ear, listed in the appendix.

## Non-goals

- Music, voices, or a volume control for each sound.
- Sounds that change with engine wear, or that differ between safe and dangerous stations. The background design leaves room for this later.
- Sounds for trades, achievements, or notifications.

## What would make this a failure

- A sound the player finds annoying and can't quickly turn off.
- An encounter that sounds like a horror film.
- A sound error that interrupts the game.
- Information available only through sound.

## Approaches

1. **Live synthesis in one sound module (chosen).** One module makes every sound as it plays. It is driven by existing game events, the current screen, and one page-wide click listener. Crossfades are simple, and new buttons click without extra work. It costs a little processor time while a background plays.
2. **Clips rendered at startup and looped.** This is lighter while playing, but ambient loops can repeat noticeably.
3. **Each component plays its own sounds.** This gives fine control, but buttons appear in 44 component files, and any new button that skips it would be silent.

## The sounds

| Setting | Default | When it plays |
|---|---|---|
| Button clicks | on | The soft tick, on any enabled button, link, checkbox, or list option |
| Jump | on | During the jump animation |
| Docking and undocking | on | When the ship docks, and when it undocks |
| Encounter alert | on | When the encounter screen appears |
| Background | **off** | Continuously; see below |

### Background

One switch covers three backgrounds, with a crossfade when the screen changes:

| Screen | Background |
|---|---|
| Orbit | Ship hum |
| Station, including the map opened while docked and the colony after the credits | Vents, distant voices, an occasional clank or chime |
| Encounter, including its outcome | Ship hum slightly higher, with a soft sensor ping |
| Title, ship naming, Pavonis run, epilogue | Silence |

### Jump

The jump sound is always the 3-second version. It has a thump 2 seconds in, which must land when the ship arrives. The ship arrives after the zoom in (1 s) and the travel (1 to 3 s), so the sound starts `travel - 1` seconds after the animation does: at once on the shortest jump and 2 seconds in on the longest.

- Take the timing from `AnimationTimingCalculator`; don't repeat its numbers.
- Trigger it where `StarMapCanvas` hands the jump to `playJumpAnimation`. That code knows both systems, while `JUMPING_CHANGED` carries only a boolean.
- With reduced motion there is no animation, so only the arrival thump plays, at once.
- If the animation ends or fails before the sound does, fade the sound out quickly. This doesn't apply with reduced motion, where the animation call returns at once and would cut off the thump. A normal arrival leaves the zoom out (1 s) for the tail to finish.
- If the tab is hidden during a jump, the jump sound stops for good. Audio time stands still while the tab is hidden but the animation's clock doesn't, so a resumed thump would land after the ship.
- An encounter opens at 75% of the travel, so its alert plays up to 0.75 s before the thump. That overlap is accepted.

### Docking

Subscribe to `DOCKED` and `UNDOCKED`. `DOCKED_CHANGED` also fires on load and would play a docking sound on Continue.

Jumping straight from the dock (through the map) undocks the ship first, so `UNDOCKED` fires just before the jump. Skip the undocking sound when `game.isJumping()` is true, or it would overlap the jump sound. If the map has crashed there is no jump animation and `isJumping()` is false, so the undocking sound plays and the jump sound doesn't.

### Encounter alert

Play it when the view mode becomes `ENCOUNTER`. `ENCOUNTER_TRIGGERED` fires at the start of the jump, too early. Continuing a save with an open encounter plays it too.

### Button clicks

One `click` listener on `window`, in the capture phase, so a handler that stops propagation can't silence it, and neither can `first-click.js`, which drops stray second clicks there. Pressing a button with the keyboard also fires `click`, so it is covered. The exception is the custom dropdown (`CustomSelect`), which handles Enter and Space itself and fires no click; choosing from it by keyboard stays silent. A click on a `<label>` fires a second click on its input: match the input and not the label, so one press gives one tick. The star map's canvas makes no tick.

## The Sound dialog

```
SOUND                               x
  Volume                 ----o----
  Button clicks               [on]
  Jump                        [on]
  Docking and undocking       [on]
  Encounter alert             [on]
  Background                 [off]
```

- A "Sound..." button opens it from desktop Settings, phone Settings, and the title screen (beside the language picker). It uses the shared `Modal`, opened the way Instructions is. *Later (2026-12-28):* the button is in the New Game dialog instead of on the title screen, and in the colony after the credits on a phone.
- Switches are labelled checkboxes, styled like the ones in Settings. The volume slider announces a percentage.
- Changes apply at once. There is no Save button.
- Turning a switch on plays a sample of that sound once: the tick, the 3-second jump, the docking sound, or the alert. Turning Background on starts the current screen's background; on a silent screen it plays the orbit hum for 4 seconds and fades out.
- Turning a switch off stops that sound if it is playing.
- Volume runs from 0% to 100% and starts at 50%, the level the sounds were balanced at. At 0% everything is silent. Changing it plays the tick at the new level, even when Button clicks is off. A quick drag ticks once, when it pauses or ends.
- All text goes through the English, Spanish, and French catalogs.

## Saving the choices

The choices belong to the browser, not the save, like the language. They live under their own `localStorage` key, `trampFreighterSound`, and survive a new game.

- Treat the stored value as untrusted. Use the default for any missing or invalid field, and keep the valid ones.
- A change made in one tab reaches the others at once, so none saves over it with an old copy.
- If storage is unavailable, the choices still work until the page closes.
- Use the pattern in `src/i18n/index.js`: a small module-level store with `subscribe`, read in React through `useSyncExternalStore`. This does not touch game state, `DEFAULT_PREFERENCES`, or the save version.

## Structure

- `src/sound/`: the settings store, the synthesis engine, and the numbers. The engine takes an audio context and knows nothing of React or the game.
- One hook at the app root connects the engine to the view mode, the game events, the click listener, and page visibility. It removes everything it added in its cleanup, and must survive StrictMode's double mount.
- One Sound dialog component.

Numbers go in one config module, added to the ESLint list of config modules. Use `SeededRandom` with fixed seeds for the noise and the station's occasional sounds, because lint bans `Math.random`.

## Constraints

- **Browsers block sound until the player interacts with the page.** Create or resume the audio context from a click, a key press, or a lifted finger (dragging the volume slider by touch ends in no click).
- **Create no audio context until there is something to play.**
- **Pause sound while the tab is hidden,** and resume it on return.
- **Sound never breaks the game.** If Web Audio is missing or throws, the game carries on silently.
- **Nodes and timers are released** when a sound ends or a background is replaced, including during rapid screen changes.
- **Every sound accompanies something already visible.**

## Testing

Tests follow the project's TDD rules and don't mock our own modules. jsdom has no Web Audio, so tests supply a fake `AudioContext`, which is a browser API and not our module. Cover:

- settings: defaults, partly invalid stored data, and unavailable storage
- each trigger plays its sound when on and nothing when off
- Continue on a docked save plays no docking sound
- one tick for each press, including label clicks; none for a disabled button
- the jump's start time for the shortest and longest jumps, and the uncut thump with reduced motion
- a jump from the dock plays no undocking sound
- the background for each screen, and that the previous one is stopped
- no audio context when every sound is off
- a throwing `AudioContext` leaves the game working

How it sounds is checked by ear in the running game, on headphones and on small speakers.

## Documentation

Update `DEVELOPMENT.md` (architecture and file layout) and the config-module list in `CLAUDE.md`. Update `docs/adding-a-language.md` only if this changes how text is handled.

## Calls made without asking

- The title screen gets the Sound button, since it has no Settings. *Later (2026-12-28):* it moved to the New Game dialog, to keep the title screen clean.
- The volume slider is overall, not for each sound.
- The colony after the credits uses the station background.
- Links, checkboxes, and list options tick as well as buttons.
- On a phone, Settings is hidden on the docked screen, so Sound is reached from the map. The colony after the credits has no map button, so there the player returns to the title screen first. Encounter panels may cover Settings too. Neither gets its own Sound button: the only continuous sound is one the player turned on. *Later (2026-12-28):* the title screen no longer has the button, so on a phone the colony has its own, with the form of address beside it.
- Jumping from the dock plays only the jump sound.
- Choosing from a dropdown by keyboard makes no tick.

## Left to the builder

File and function names, how the engine is split, and how the fake audio context is built.

## Appendix: the sound recipes

These come from the throwaway page `scratch/sound-spike/index.html`, which is gitignored. They define how each sound should turn out, not how the code should be arranged. Times are in seconds, `t` is the start, and gains are before the master volume (50% by default).

Output chain: master gain, then a compressor used as a limiter (threshold -9 dB, ratio 12), then the destination. Noise is a 4-second looped buffer of white noise, and each noise source starts at a random point in its first 3 seconds, so no two clicks are identical and the station's voices don't share their noise in step.

```js
// Helpers. gain, filt, osc, and noise each build a node connected to `to`.
//   gain(value, to)   filt(type, frequency, Q, to)
//   osc(type, frequency, to, start, stop?)   noise(to, start, stop?)
//   lfo(rate, depth, param, start)  a sine oscillator added to `param`

// Linear rise to `peak` over `a`, then an exponential fall to 0.0001 over `d`
const env = (peak, t0, a, d, to) => { /* ... */ };
const tone = (type, f, peak, t0, a, d, to = master) =>
  osc(type, f, env(peak, t0, a, d, to), t0, t0 + a + d + 0.05);
const burst = (ftype, f, q, peak, t0, a, d, to = master) =>
  noise(filt(ftype, f, q, env(peak, t0, a, d, to)), t0, t0 + a + d + 0.05);

// Button click
burst('bandpass', 1800, 1.5, 0.9, t, 0.002, 0.05);

// Dock: thrusters ease off, clamps catch, pressure equalises
burst('lowpass', 500, 0.5, 0.16, t, 0.08, 0.5);
const clamp = tone('sine', 95, 0.45, t + 0.5, 0.005, 0.35);
clamp.frequency.exponentialRampToValueAtTime(50, t + 0.8);
[310, 497, 811].forEach((f) => tone('sine', f, 0.05, t + 0.5, 0.003, 0.4));
burst('highpass', 2600, 0.5, 0.05, t + 0.8, 0.1, 0.8);

// Undock: vent, release, push away
burst('highpass', 2600, 0.5, 0.05, t, 0.05, 0.5);
[497, 311].forEach((f) => tone('sine', f, 0.05, t + 0.45, 0.003, 0.25));
tone('sine', 80, 0.35, t + 0.45, 0.005, 0.25);
burst('lowpass', 420, 0.5, 0.22, t + 0.6, 0.3, 1.1);

// Encounter alert: three two-note calls
[0, 0.28, 0.56].forEach((d) => {
  tone('triangle', 622, 0.16, t + d, 0.01, 0.2);
  tone('triangle', 440, 0.12, t + d + 0.1, 0.01, 0.16);
});

// Jump; the ship arrives at t + 2
const arrive = t + 2;
const out = ctx.createGain(); // to master
out.gain.setValueAtTime(0.0001, t);
out.gain.exponentialRampToValueAtTime(0.12, t + 1);
out.gain.exponentialRampToValueAtTime(0.3, arrive);
out.gain.exponentialRampToValueAtTime(0.0001, arrive + 0.25);
const lp = filt('lowpass', 200, 3, out);
lp.frequency.setValueAtTime(200, t);
lp.frequency.exponentialRampToValueAtTime(2200, arrive);
[1, 1.01, 1.5].forEach((m) => {
  const o = osc('sawtooth', 50 * m, gain(0.3, lp), t, arrive + 0.3);
  o.frequency.setValueAtTime(50 * m, t);
  o.frequency.exponentialRampToValueAtTime(210 * m, arrive);
});
const bp = filt('bandpass', 300, 1.2, out);
bp.frequency.setValueAtTime(300, t);
bp.frequency.exponentialRampToValueAtTime(3000, arrive);
noise(bp, t, arrive + 0.3);
// Arrival thump; these two lines alone are the reduced-motion version
const thump = tone('sine', 130, 0.5, arrive, 0.01, 0.8); // falls to 42 Hz by arrive + 0.4
burst('lowpass', 700, 0.5, 0.18, arrive, 0.01, 0.95);

// Backgrounds. Each fades in to its level with setTargetAtTime, time constant
// 0.4; the old one fades to 0 the same way and its nodes stop after 3.2 s.
const level = { orbit: 0.7, station: 2.2, encounter: 0.8 };

// Orbit
const olp = filt('lowpass', 260, 0.7, out);
const obody = gain(0.16, olp);
const air = gain(0.05, out);
osc('sawtooth', 55, obody, t);
osc('sawtooth', 55.35, obody, t);
osc('triangle', 110.2, gain(0.1, out), t);
lfo(0.07, 90, olp.frequency, t);
lfo(0.11, 0.015, air.gain, t);
noise(filt('lowpass', 420, 0.3, air), t);

// Station
noise(filt('lowpass', 500, 0.3, gain(0.07, out)), t);
osc('sine', 100, gain(0.05, out), t);
osc('sine', 200.4, gain(0.02, out), t);
// Voices through a bulkhead: noise in speech bands, swelling out of step
[[310, 0.43, 1.9], [520, 0.31, 2.7], [830, 0.57, 3.3]].forEach(([f, slow, quick]) => {
  const g = gain(0.1, out);
  noise(filt('bandpass', f, 5, g), t);
  lfo(slow, 0.05, g.gain, t);
  lfo(quick, 0.035, g.gain, t);
});
// Every 4 s: a clank (35%), an announcement chime (15%), or nothing (50%)
[410, 663, 1071].forEach((f) => tone('sine', f, 0.012, now, 0.004, 0.7, out)); // clank
tone('sine', 660, 0.02, now, 0.02, 0.6, out); // chime
tone('sine', 528, 0.02, now + 0.35, 0.02, 0.8, out);

// Encounter
const elp = filt('lowpass', 340, 0.7, out);
const ebody = gain(0.13, elp);
osc('sawtooth', 65.4, ebody, t);
osc('sawtooth', 65.8, ebody, t);
osc('triangle', 98, gain(0.1, out), t);
lfo(0.1, 70, elp.frequency, t);
noise(filt('lowpass', 420, 0.3, gain(0.04, out)), t);
// Sensor ping and its echo, 1 s in and then every 3.5 s
tone('sine', 740, 0.05, at, 0.01, 0.9, out);
tone('sine', 740, 0.015, at + 0.45, 0.01, 0.7, out);
```

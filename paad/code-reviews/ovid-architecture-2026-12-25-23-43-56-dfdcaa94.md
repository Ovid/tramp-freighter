# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-25 23:43:56
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** dfdcaa9475228dd0ff69bdc1f745aabc2dca5e10
* **Files changed:** 150 | **Lines changed:** +4710 / -1703
* **Diff size category:** Large

## Executive Summary

There are no Critical or Important issues, and seven Suggestions. The game code is clean apart from a few ungated developer methods that nothing calls (S5). Three Suggestions are faults in the app-wide click filter: a neighboring trade button that goes dead under quick clicks (S1), map clicks lost after a click on HUD text (S2), and a third quick click that can confirm a purchase the player never read (S3, a regression from 8ea40847). One tested patch fixes all three. Confidence is high: all three were reproduced in real browsers.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

S1, S2, and S3 share one tested patch, in the [appendix](#appendix-the-patch-for-s1-s2-and-s3). Each earlier fix judged a click against the one just before it, and so left another sequence open. The patch judges a click against the start of its run instead.

- **[S1]** `src/components/first-click.js:187` (`repeatClicks`), with the listener at `:110-134`: after moving quickly to a neighboring trade button, every quick press there is refused until a 500 ms pause. A refused press never takes over the run, but it does extend it.
  - **Example:** Buy 10 near its left edge, then Buy 1 five times near its right edge, 230 ms apart, gives 10 units instead of 15. Each click still ticks, and there is no message.
  - **When it happens:** the two clicks must be under 40 px apart. The gap between the buttons is 8 px, and their centers are 80 px apart. At 32 or 38 px every press was lost, and at the two centers all of them worked. Chromium, Firefox, and WebKit gave the same result at 1280 px with a mouse and at 390 px with touch.
  - **Also affected:** Sell All, then Sell 1 (desktop) or Fence 5 (phone), when a trade message is already showing (browsers); and Pay, then the Pay button next to it (jsdom only). Accept in neighboring job rows is not: the buttons are at least 300 px apart.
  - **Why a Suggestion:** it needs two clicks near a shared edge, nothing is spent wrongly, and a short pause clears it. It is a regression from `main`, though.
  - **Fix (tested):** the patch. The first press that crosses to a guarded neighbor is still refused, which stops a sloppy double-tap on Buy 1 from pressing Buy Max. The next ones act. Reword `DEVELOPMENT.md:392` and the JSDoc of `repeatClicks` to say so.
  - **Test gap:** the crossover cases in `row-action-double-click.test.jsx` don't reach this guard, because jsdom puts every button at 0,0 and the app-wide filter drops the click first.
  - Bug class: Concurrency. Confidence: High. Found by: Concurrency & State, Error Handling & Edge Cases, Contract & Integration (`claude-opus-5-6`).
- **[S2]** `src/components/first-click.js:94` (`isStray`): quick clicks on the map just after a click on HUD text are all dropped. Any quick click after one on a non-button counts as stray, and the comment there wrongly assumes that the new target is a button.
  - **Example:** click "Credits:" in the HUD, then a star 25 px away three times. No click reaches the map, so no star is selected. This happened in all three browsers on desktop, and in Chromium and Firefox at phone size. The WebKit phone run doesn't count, because its first tap hit the map.
  - **History:** older than 8ea40847, but `main` has no such filter.
  - **Fix (tested):** the patch. All three clicks then arrive.
  - Bug class: Logic. Confidence: High. Found by: Logic & Correctness (`claude-opus-5-6`).
- **[S3]** `src/components/first-click.js:73-80` (`followsMiss`), used at `:116`: a third quick click can confirm a purchase the player never read. A click on the new dialog's text counts as a harmless miss, even when the same run opened that dialog, so the next click passes the confirm button's guard.
  - **Example:** with the upgrade list scrolled so that Purchase sits just right of where Confirm Purchase appears, click Purchase, the dialog's edge, and Confirm Purchase, 250 ms apart and within 40 px of each other. The upgrade is bought. This happened in Chromium and WebKit on desktop. At phone size it didn't, because the second tap landed on Confirm and was refused. Firefox was not tried.
  - **Also affected:** Pay, the gap beside it, then Pay again pays twice (jsdom). The jump warning and the other confirm dialogs share the code but were not tried in a browser.
  - **History:** a regression from 8ea40847. Its parent passes both cases.
  - **Why a Suggestion:** the purchase is permanent and paid, but it takes three drifting clicks and a particular scroll position.
  - **Fix (tested):** the patch. Nothing was bought in any run.
  - Bug class: Logic. Confidence: High. Found by: Logic & Correctness (`claude-opus-5-6`).
- **[S4]** `tests/unit/modal-component.unit.test.jsx:59` (guard at `src/components/Modal.jsx:90`) and `tests/unit/double-tap-choices.test.jsx:138` (guard at `src/features/upgrades/UpgradesPanel.jsx:268`): both tests pass with their guard removed, because the app-wide filter drops the click first. Pay All's guard (`src/features/finance/FinancePanel.jsx:259`) has no test that fails without it either. So a later change could let a double-tap close a modal just opened, or buy an upgrade, and no test would fail.
  - **Fix (tested):** tap a button with a real position, then just beside it. For Upgrades, give Purchase a `DOMRect(0, 0, 10, 20)`, click it at x 5, then click confirm at x 20. For the overlay, use the steps in `tapBesideOpener`, which could move to `tests/react-test-utils.jsx`. Removing either guard then fails exactly one test. Pay All needs a case of its own (not written).
  - Bug class: Contract. Confidence: High. Found by: Contract & Integration (`claude-opus-5-6`).
- **[S5]** `src/game/state/game-coordinator.js:1160` (`applyMarketRecovery`) and `:1185` (`recalculatePricesForKnownSystems`), also `:2232` (`removeCargoForMission`) and `:1320` (`registerQuest`): the class comment at `:73-75` and `DEVELOPMENT.md:338` say that such raw writers throw in a production build, but these don't. Nothing in `src` calls them, so no player is affected. 7b4fd722 says that it gated "the last three".
  - **Fix (tested):** call `requireDevBuild` first in each of the four, with a row for each in `CALLS` in `dev-build-only-methods.test.js`. `registerQuest` is borderline, but only tests use it.
  - **`modifyRepRaw` (`:1309`):** dialogue reaches the coordinator's copy at `:329`, though the comment says that game code uses the managers' copies. Point `:329` at `this.npcManager.modifyRepRaw`, name its owner in `dialogue-api-narrow.test.js`, and gate it, or name it as an exception in the comment (neither was run).
  - **No other method needs a gate:** the other ungated methods with no caller in `src` were read too. `modifyRep`, `applyTradeWithholding`, `checkLoanDefaults`, `checkMissionDeadlines`, and `applyEncounterOutcome` apply a game rule, and `assignShipQuirks`, `checkDistressCall`, `registerEvents`, and `saveGame` don't write game state.
  - **To stop it coming back:** this is the second review in a row to find some, because `CALLS` is a hand-written list. Add a test that finds every ungated method with no caller in `src` and requires it to be on a named list of exceptions (not written).
  - Bug class: Contract. Confidence: High. Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`); `removeCargoForMission` and `registerQuest` are the verifier's.
- **[S6]** `docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md:127`: says the focus trap stops a held Enter, but 645befa8 moved that to `src/components/first-click.js`. dfdcaa94 corrected the other places and missed this one. Fix: "`src/components/first-click.js` drops its repeats for the whole app, because every dialog had the same fault." No other current text says it. Bug class: Spec Compliance. Confidence: High. Found by: Spec Compliance (`claude-opus-5-6`).
- **[S7]** `paad/architecture-reviews/2026-12-21-tramp-freighter-architecture-report.md:151` and `:357`, and `paad/logs/fix-architecture.md:464`, `:466`, and `:620`: the records for F-1 and F-19 leave out later fix commits. F-1 lists only 4ba68fe3, though 7b4fd722 gated three more setters, and the log says "The count of eleven held", which it didn't. F-19 describes closing a story that throws, but doesn't list 78bb7adf, which did it. Fix: add 7b4fd722 and the commit for S5 to F-1, and 78bb7adf to F-19, in both files, and correct the count in the log. Optionally, list the follow-up commits for F-4 (af07fe57), F-5 (7a40e6e9), and F-21 (d408ccb1, 02eea9ef). Bug class: Spec Compliance. Confidence: High. Found by: Spec Compliance (`claude-opus-5-6`).

## Review Metadata

- **Agents dispatched:** 14, and then the verifier. The six lenses ran twice each, once per half of the diff (A: `src/game`, `scripts`, the ESLint config, `DEVELOPMENT.md`, and their tests; B: UI, its tests, docs, and records), and the language reviewers once each. All were told to read the six commits after 26082d35 most closely, because three earlier reviews covered the rest. Diffs and file contents were given as files to read, not pasted into the prompts, and several reviewers said that they read some test or records changes only in part.
  - Logic & Correctness: findings (2)
  - Error Handling & Edge Cases: findings (1)
  - Contract & Integration: findings (3)
  - Concurrency & State: findings (1)
  - Security: findings (0); its B half bailed: no-boundary
  - Spec Compliance: findings (4)
  - Language (es): bailed: no-changed-text
  - Language (fr): bailed: no-changed-text
- **How the verifier checked:** it ran two disposable copies of the commit outside the repo, and drove a production build of the app in headless Chromium, Firefox, and WebKit, at 1280x800 with a mouse and at 390x844 with touch. A real phone, a trackpad, and `make all` were not run.
- **Scope:** the 150 changed files, plus adjacent files:
  - 33 that use a changed function: `src/features/achievements/StatsSection.jsx`, `src/features/navigation/CameraControls.jsx`, `src/features/navigation/SystemPanel.jsx`, `src/features/refuel/RefuelPanel.jsx`, `src/features/repair/RepairPanel.jsx`, `src/features/station/StationPeople.jsx`, `src/features/title-screen/TitleScreen.jsx`, `src/game/data/dialogue/captain-vasquez.js`, `src/game/data/dialogue/dr-sarah-kim.js`, `src/game/data/dialogue/lucky-liu.js`, `src/game/data/dialogue/rusty-rodriguez.js`, `src/game/data/dialogue/station-master-kowalski.js`, `src/game/data/dialogue/storage-dialogue.js`, `src/game/data/dialogue/tanaka-dialogue.js`, `src/game/data/dialogue/whisper.js`, `src/game/data/dialogue/zara-osman.js`, `src/game/state/managers/achievements.js`, `src/game/state/managers/events.js`, `src/game/state/managers/time.js`, `src/hooks/useGameEvent.js`, `src/hooks/useJumpValidation.js`, `src/i18n/locales/en/app.js`, `src/i18n/locales/en/dialogue-cole.js`, `src/i18n/locales/en/dialogue-station.js`, `src/i18n/locales/en/dialogue-traders.js`, `src/i18n/locales/es/app.js`, `src/i18n/locales/es/dialogue-cole.js`, `src/i18n/locales/es/dialogue-station.js`, `src/i18n/locales/es/dialogue-traders.js`, `src/i18n/locales/fr/app.js`, `src/i18n/locales/fr/dialogue-cole.js`, `src/i18n/locales/fr/dialogue-station.js`, `src/i18n/locales/fr/dialogue-traders.js`
  - 28 that handle clicks or keys, which the click filter reaches: `src/components/BootFailure.jsx`, `src/components/Button.jsx`, `src/components/ErrorBoundary.jsx`, `src/components/NotificationList.jsx`, `src/error-reporting.js`, `src/features/danger/DoubleClickGuard.jsx`, `src/features/dev-admin/DevPanelPreview.jsx`, `src/features/endgame/EndCredits.jsx`, `src/features/endgame/Epilogue.jsx`, `src/features/endgame/PostCreditsStation.jsx`, `src/features/hud/MobileHUD.jsx`, `src/features/matrix/matrix-scene.js`, `src/features/matrix/MatrixPanel.jsx`, `src/features/matrix/SplitView.jsx`, `src/features/navigation/CameraControls.jsx`, `src/features/navigation/MobileCameraToolbar.jsx`, `src/features/navigation/StarMapCanvas.jsx`, `src/features/navigation/SystemPanel.jsx`, `src/features/refuel/RefuelPanel.jsx`, `src/features/repair/RepairPanel.jsx`, `src/features/ship-status/ShipStatusPanel.jsx`, `src/features/station/PanelContainer.jsx`, `src/features/station/StationPeople.jsx`, `src/features/title-screen/TitleScreen.jsx`, `src/hooks/useClickOutside.js`, `src/hooks/useMediaQuery.js`, `src/persistence-lifecycle.js`, `src/sound/sound-settings.js`
- **Raw findings:** 11 (before verification)
- **Verified findings:** 7 (after verification)
- **Filtered out:** 4 (all merged into another finding; no whole finding was rejected, but some sub-claims and proposed fixes were; reasons in `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md` and `.github/copilot-instructions.md` (their changes), `DEVELOPMENT.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** the architecture report of 2026-12-21, `paad/logs/fix-architecture.md`, `paad/logs/rethink.md`, the three previous reviews of this branch, commit messages, and the branch name
- **Verifier warnings:** none

## Appendix: the patch for S1, S2, and S3

Tested by the verifier on dfdcaa94. The full test suite passes with it, with no existing test edited (910 files, 9618 tests), and so do the typecheck and ESLint and Prettier on the file. The exports and their callers don't change.

It leaves two cases as they are. If the first button left the page, quick clicks near it are still dropped until a pause. From reading the code, Fence 5 and then Fence All is also still refused until a pause.

```diff
--- a/src/components/first-click.js
+++ b/src/components/first-click.js
@@ -25,12 +25,18 @@
 const BUTTON_SELECTOR = 'button, a, input, [role="option"]';
 
 /**
- * The control the last click of the run pressed, where it was then, and the
- * buttons there were.
- * @type {{control: Element, rect: DOMRect, buttons: NodeListOf<Element>}|null}
+ * The control the last click pressed, and where it was then.
+ * @type {{control: Element, rect: DOMRect}|null}
  */
 let pressed = null;
 
+/**
+ * The buttons on the screen when the run began, the first button it pressed,
+ * and the last other one it moved to.
+ * @type {{buttons: Element[], first: Element|null, movedTo: Element|null}}
+ */
+let run = { buttons: [], first: null, movedTo: null };
+
 /** @type {WeakSet<Event>} */
 const laterClicks = new WeakSet();
 
@@ -63,19 +69,17 @@
 }
 
 /**
- * Whether the click before this one only just missed `control`: it landed on the
- * map, or bare background, when `control` was already on the screen. The press
- * is then the first of its own run, or its guard would refuse it and every
- * quick one after it.
+ * Whether a quick click on `control` is the first of a run of its own. It is
+ * when the run has only missed so far, on the map or bare background, and when
+ * the run has already moved to `control` once, or a guard would refuse every
+ * quick press there. It never is for a button that the run brought up.
  *
  * @param {Element} control
  */
-function followsMiss(control) {
+function startsRun(control) {
   return (
-    pressed !== null &&
-    pressed.control.isConnected &&
-    !pressed.control.matches(BUTTON_SELECTOR) &&
-    [...pressed.buttons].includes(control)
+    run.buttons.includes(control) &&
+    (run.first === null || run.movedTo === control)
   );
 }
 
@@ -90,8 +94,10 @@
 function isStray(click, control) {
   if (!pressed || pressed.control === control) return false;
   if (!pressed.control.isConnected) return true;
-  // The map, or bare background, which followsMiss says brought up the button
-  if (!pressed.control.matches(BUTTON_SELECTOR)) return true;
+  // The map, or bare background, is stray only when it brought up the button
+  if (!pressed.control.matches(BUTTON_SELECTOR)) {
+    return control.matches(BUTTON_SELECTOR) && !run.buttons.includes(control);
+  }
   const { rect } = pressed;
   const now = pressed.control.getBoundingClientRect();
   // Centers, because a button that grows under the pointer shrinks back after
@@ -113,24 +119,30 @@
     // A keyboard press, which belongs to no run
     if (click.detail === 0) return;
     const control = controlOf(click.target);
-    const later = continuesRun(click) && !(control && followsMiss(control));
+    const continues = continuesRun(click);
     lastClick = click;
-    if (later) {
+    if (continues && control && isStray(click, control)) {
       laterClicks.add(click);
-      if (control && isStray(click, control)) {
-        click.stopPropagation();
-        // Or the browser would still follow a link or send a form
-        click.preventDefault();
-        return;
-      }
+      click.stopPropagation();
+      // Or the browser would still follow a link or send a form
+      click.preventDefault();
+      return;
+    }
+    if (continues && !(control && startsRun(control))) {
+      laterClicks.add(click);
     } else {
       runButton = null;
+      run = {
+        buttons: [...document.querySelectorAll(BUTTON_SELECTOR)],
+        first: null,
+        movedTo: null,
+      };
     }
-    pressed = control && {
-      control,
-      rect: control.getBoundingClientRect(),
-      buttons: document.querySelectorAll(BUTTON_SELECTOR),
-    };
+    if (control?.matches(BUTTON_SELECTOR)) {
+      run.first ??= control;
+      if (control !== run.first) run.movedTo = control;
+    }
+    pressed = control && { control, rect: control.getBoundingClientRect() };
   },
   { capture: true }
 );
```

These eight probe cases use real button positions. Without the patch five fail, and with it all pass. Tidy them before adopting them; they go in `tests/unit/`.

```jsx
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { firstClickOnly } from '../../src/components/first-click.js';
import { FinancePanel } from '../../src/features/finance/FinancePanel.jsx';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { clickAt, createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';
const Q = { after: 250 };
const place = (e, l, r) => { e.getBoundingClientRect = () => new DOMRect(l, 0, r - l, 20); return e; };
let game;
beforeEach(() => { vi.spyOn(console, 'log').mockImplementation(() => {}); game = createRealGame({ seed: 's' }); game.updateCredits(50000); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const show = (x) => render(x, { wrapper: createWrapper(game) });
const btn = (n, i = 0) => screen.getAllByRole('button', { name: n })[i];
const held = () => game.getShip().cargo.reduce((n, s) => n + s.qty, 0);
describe('new', () => {
  it('neighbor loses at most the crossing press', () => {
    game.updateCargo([]); show(<TradePanel onClose={() => {}} />);
    place(btn(/^Buy 10\b/), 68, 145); place(btn(/^Buy 1$/), 0, 60);
    clickAt(btn(/^Buy 10\b/), { x: 75 });
    for (let i = 0; i < 5; i++) clickAt(btn(/^Buy 1$/), { ...Q, x: 50 });
    expect(held()).toBe(14);
  });
  it('sell all then sell 1 next row: hammering same Sell 1 keeps next stack', () => {
    const st = (good, qty) => ({ good, qty, buyPrice: 10, buySystem: 34, buyDate: 0 });
    game.updateCargo([st('grain', 3), st('ore', 3)]); show(<TradePanel onClose={() => {}} />);
    place(btn(/^Sell 1$/), 0, 60);
    for (let i = 0; i < 7; i++) clickAt(btn(/^Sell 1$/), { ...(i ? Q : {}), x: 50 });
    expect(game.getShip().cargo.map((s) => s.qty)).toEqual([3]);
  });
  it('jitter from Sell All onto Sell 1 of the next stack is refused', () => {
    const st = (good, qty) => ({ good, qty, buyPrice: 10, buySystem: 34, buyDate: 0 });
    game.updateCargo([st('grain', 3), st('ore', 3)]); show(<TradePanel onClose={() => {}} />);
    place(btn(/^Sell 1$/), 0, 60); place(btn(/^Sell All/), 68, 140);
    clickAt(btn(/^Sell All/), { x: 70 }); clickAt(btn(/^Sell 1$/), { ...Q, x: 58 });
    expect(game.getShip().cargo.map((s) => s.qty)).toEqual([3]);
  });
  it('Pay, then its neighbor three times, pays the neighbor once', () => {
    game.state.player.debt = 20000; const pay = vi.spyOn(game, 'makeDebtPayment'); show(<FinancePanel onClose={() => {}} />);
    place(btn(/^Pay ₡/, 0), 0, 150); place(btn(/^Pay ₡/, 1), 160, 310);
    clickAt(btn(/^Pay ₡/, 0), { x: 145 });
    for (let i = 0; i < 3; i++) clickAt(btn(/^Pay ₡/, 1), { ...Q, x: 165 });
    expect(pay).toHaveBeenCalledTimes(2);
  });
  it('Pay, gap, Pay pays once', () => {
    game.state.player.debt = 20000; const pay = vi.spyOn(game, 'makeDebtPayment'); show(<FinancePanel onClose={() => {}} />);
    place(btn(/^Pay ₡/), 0, 150);
    clickAt(btn(/^Pay ₡/), { x: 145 }); clickAt(document.body, { ...Q, x: 155 }); clickAt(btn(/^Pay ₡/), { ...Q, x: 145 }); clickAt(btn(/^Pay ₡/), { ...Q, x: 145 });
    expect(pay).toHaveBeenCalledTimes(1);
  });
  it('two misses then Buy 1 twice', () => {
    game.updateCargo([]); show(<TradePanel onClose={() => {}} />);
    clickAt(document.body); clickAt(document.body, Q); clickAt(btn(/^Buy 1$/), Q); clickAt(btn(/^Buy 1$/), Q);
    expect(held()).toBe(2);
  });
  it('triple tap does not confirm', () => {
    const act = vi.fn();
    const add = (tag, l, r) => place(document.body.appendChild(document.createElement(tag)), l, r);
    const opener = add('button', 0, 10); let text, ok;
    opener.addEventListener('click', () => { text = add('p', 11, 20); ok = add('button', 21, 60); const h = firstClickOnly(act); ok.addEventListener('click', (e) => h({ nativeEvent: e })); }, { once: true });
    clickAt(opener, { x: 5 }); clickAt(text, { ...Q, x: 15 }); clickAt(ok, { ...Q, x: 25 }); clickAt(ok, { ...Q, x: 25 });
    expect(act).not.toHaveBeenCalled(); clickAt(ok, { x: 25 }); expect(act).toHaveBeenCalledTimes(1);
    [opener, text, ok].forEach((e) => e.remove());
  });
  it('text then map', () => {
    const act = vi.fn(); render(<><p>hud</p><canvas data-testid="m" onClick={act} /></>);
    clickAt(screen.getByText('hud')); for (let i = 0; i < 3; i++) clickAt(screen.getByTestId('m'), { ...Q, x: 20 });
    expect(act).toHaveBeenCalledTimes(3);
  });
});
```

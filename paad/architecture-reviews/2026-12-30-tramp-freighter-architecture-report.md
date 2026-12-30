# Architecture Report — tramp-freighter

* **Date:** 2026-12-30
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Commit:** 582e7d3e4e9742a3126ef2a5db43ee4b6d122d39
* **Languages:** JavaScript (ES modules, JSDoc checked by `tsc` with `strict`), React 18, Three.js 0.188, Vite, Vitest + fast-check
* **Key directories:** `src/game/state/` (coordinator, save pipeline), `src/game/state/managers/` (domain managers), `src/game/` (pure calculators, event names, save format), `src/game/constants/` (domain config), `src/game/utils/` (shared rules), `src/game/engine/` (star map rendering), `src/features/` (feature panels), `src/hooks/`, `src/components/`, `src/i18n/`, `src/sound/`
* **Scope:** full repository

## Repo Overview

Tramp Freighter Blues is a single-player space-trading game that runs in the browser. It has no backend, and saves are kept in `localStorage`. `src/` holds 291 source files that are not stylesheets or translation catalogs, plus catalogs for 8 languages. `tests/` holds about 990 files.

`GameCoordinator` (2,554 lines) is an imperative facade over 31 managers. Each manager owns its part of the state and receives a typed capabilities object. React reads through event hooks and getters, and writes by calling coordinator methods.

This report follows the one of 2026-12-26 (commit `e77e4498`). Since then, 632 commits have added 3D stations, losing and being rescued with the ship, a hard mode, the captain's name, several languages, and a three.js upgrade. The specialists gave that code particular attention.

At the developer's request, this run also checked every earlier architecture report for flaws that should have been fixed but weren't. See [Older flaws that should have been fixed](#older-flaws-that-should-have-been-fixed).

## Strengths

### [S-1] Losing the ship is one all-or-nothing step with a clear owner
- **Category:** S12 Resilience patterns (also S13)
- **Impact:** High
- **Explanation:** The costs, the rescue days, the failed jobs, and the tow all happen inside the undo. Only then is the rescue saved, or a dead hard-mode captain's save deleted, so a reload can't undo a loss and a throw can't leave half of one. Navigation and danger decide whether the ship is lost, and `ShipLossManager` runs the rescue through each slice's owner.
- **Evidence:** `src/game/state/game-coordinator.js:1136-1139`, excerpt: "if (result.shipLost) this._commitLoss();"; `src/game/state/managers/ship-loss.js:122` (`#rescue`). In a specialist's run, 2,484 losses in 400 seeded games showed no mismatch in debt, credits, jobs, cargo, or the saved record.
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Integration & Data

### [S-2] Every state slice has one writer, including the new ones
- **Category:** S1 Clear modular boundaries
- **Impact:** High
- **Explanation:** The ship-loss record and the captain's name were added to the ownership scheme, not around it. Each owner can write only its own field, and everything else reaches it read-only.
- **Evidence:** `src/game/state/game-coordinator.js:669`, excerpt: "getOwnState: () => liveFields(root, { shipLoss: 'world.shipLoss' }),". `slice-owner-writes.test.js` passes.
- **Found by:** Structure & Boundaries, Coupling & Dependencies

### [S-3] Previews and actions share one function
- **Category:** S6 Consistent API contracts
- **Impact:** High
- **Explanation:** The jump forecast and the jump use the same wear calculation, and the "this could lose the ship" warning uses the same rule as the loss itself. F-5 is the one exception found.
- **Evidence:** `src/game/state/managers/navigation.js:171, 241` (`#wearAfter`); `src/game/state/managers/danger.js:502, 511, 546, 717` (`systemLostTo`). In a specialist's run, 4,000 rounds of service quotes matched what was charged.
- **Found by:** Integration & Data, Structure & Boundaries

### [S-4] Dependency direction is enforced by lint and tests
- **Category:** S4 Dependency direction is stable
- **Impact:** High
- **Explanation:** `src` has no runtime import cycles, no manager names the coordinator, and `src/game` never imports the UI directly. F-16 is the one indirect route.
- **Evidence:** `eslint.config.mjs:87` (`UI_IN_GAME`); `no-import-cycles.test.js` passes.
- **Found by:** Coupling & Dependencies

### [S-5] Saves from old builds still load, and new fields follow one pattern
- **Category:** S6 Consistent API contracts
- **Impact:** High
- **Explanation:** One table both checks and fills optional fields, and a migration chain that stops short throws. A specialist played 17 builds from the past year, covering save formats 2.1.0 to 7.1.0, and every save they wrote loaded in the current game. Formats 1.0.0 and 2.0.0 were not tested.
- **Evidence:** `src/game/state/save-structure.js:523` (`OPTIONAL_SAVE_FIELDS`), `:473` (`isValidRescue`); `src/game/state/save-migrations.js` (`applyMigrations`), excerpt: "Migration chain stopped at"
- **Found by:** Integration & Data, Error Handling & Observability, Security & Code Quality

### [S-6] Save writes survive failure, a second tab, and a deleted career
- **Category:** S12 Resilience patterns
- **Impact:** High
- **Explanation:** A failed write stays pending and is tried again. A tab that has lost the save to another tab stops writing, and can't delete it either. A refused save is copied before anything overwrites it.
- **Evidence:** `src/game/state/managers/save-load.js:63-67` (`endCareer`), excerpt: "if (!this._suspended) deleteSave();"; `src/game/state/save-load.js:101` (`keepRejectedSave`). `delete-save.test.js` passes.
- **Found by:** Integration & Data, Error Handling & Observability

### [S-7] A throw in a jump, encounter, emergency patch, or story choice is undone
- **Category:** S7 Robust error handling
- **Impact:** High
- **Explanation:** The state goes back to what it was before the action, and the encounter or story is closed, so a reload can't bring it back broken. A crashed encounter panel drops its encounter.
- **Evidence:** `src/game/state/game-coordinator.js:941` (`_undoIfThrows`), used at `:443, 1136, 1861, 2455`; `src/hooks/useEncounterOrchestration.js:201` (`handleEncounterCrash`)
- **Found by:** Error Handling & Observability, Security & Code Quality

### [S-8] The new critical paths have tests that can fail
- **Category:** S11 Testability & coverage
- **Impact:** High
- **Explanation:** Ship loss, save deletion, the captain's name, and the 3D fallback are tested against a real game, with seeded randomness and a fake WebGL. Coverage floors guard the build, and tests catch unused CSS classes and messages.
- **Evidence:** `tests/unit/ship-rescue.test.js`, `ship-loss-triggers.test.js`, `delete-save.test.js`, and `station-3d-fallback.test.js` pass; `vitest.config.js:55` (coverage thresholds)
- **Found by:** Security & Code Quality

### [S-9] 3D stations are isolated and fall back to the painting
- **Category:** S1 Clear modular boundaries (also S3, S12)
- **Impact:** Medium
- **Explanation:** The rest of the app reaches the renderer through one dynamic import. A failed download, a rejected shader, a lost graphics context, and a slow device all bring the painting back. A marker catches a tab crash at the next launch and turns the setting off. F-3 is the exception.
- **Evidence:** `src/features/station-3d/station-files.js:11`, excerpt: "export const loadRenderer = () => import('./station-scene.js');"; `src/features/station-3d/station-show.js:143` (`giveUp`); `src/features/station-3d/crash-marker.js`
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Integration & Data, Error Handling & Observability

### [S-10] Unexpected errors have one rate-limited route, and the logging policy is written down
- **Category:** S8 Observability present
- **Impact:** Medium
- **Explanation:** Uncaught errors, rejected promises, and failing event subscribers all lead to one player notice with a cooldown. F-4 lists the places that break the policy.
- **Evidence:** `src/error-reporting.js:16-19`, excerpt: "const notify = () => game.reportUnexpectedError();"; `src/game/state/game-coordinator.js:981` (`reportUnexpectedError`); `DEVELOPMENT.md:336`
- **Found by:** Error Handling & Observability

### [S-11] Few runtime dependencies, and configuration held by domain
- **Category:** S5 Dependency management hygiene (also S9)
- **Impact:** Medium
- **Explanation:** Five runtime packages, all used. Game numbers live in constants files by domain, and each browser setting has one owner module with a safe default.
- **Evidence:** `package.json` (`dependencies`); `src/game/constants/`; `src/features/station-3d/station-3d-setting.js`
- **Found by:** Coupling & Dependencies, Error Handling & Observability

2 security finding(s) written to paad/security/agentic-architecture-2026-12-30-tramp-freighter.md

## Flaws/Risks

Ranked by impact. Within Low, flaws with an outcome a player or developer can see come first; the rest are marked "structural only". "Repeat of" gives the earlier report and its ID.

### [F-1] The Job Failed notice always says 30 days, however late it is read
- **Category:** 25 Business logic in the UI
- **Impact:** Medium
- **Explanation:** The notice prints the length of the ban. The game stores the day the ban lifts and already works out the days left, which the job board shows. The notice waits until the player docks, so the two disagree after any delay. Commit `89ec2759` (2026-12-28) corrected the same error on the ship-loss screen only.
- **Failure scenario:** A job runs out in flight and the player docks days later. The notice says 30 days and the job board says fewer. Reproduced. In 150 simulated games of 30 jumps at each setting:

| Player docks at | Ban notices | Wrong | Largest error |
|---|---|---|---|
| every arrival | 2,392 | 86 (3.6%) | 2 days |
| 75% of arrivals | 2,259 | 499 (22%) | 18 days |
| 50% of arrivals | 1,912 | 682 (36%) | 18 days |
| 30% of arrivals | 1,397 | 688 (49%) | 18 days |

- **Evidence:** `src/features/station/StationMenu.jsx:218-225` (`StationMenu`), excerpt: "days: MISSION_CONFIG.BOARD_BAN_DAYS,"; compare `src/game/state/managers/mission.js:689` and `:765` (`getBoardBanDaysRemaining`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** The notice asks the game for the days left at the station that closed its board, so it always agrees with the job board, and says nothing about a ban that is over.
- **Status date:** 2026-12-30 16:37 UTC
- **Status commit:** 94998aad

### [F-2] One roll decides all three breakdowns, so damage to one system hides another's failure
- **Category:** 3 Tight coupling (three separate rules share one draw and depend on the order they are checked)
- **Impact:** Medium, at the low end: the odds in play are wrong, but no wrong number is shown.
- **Explanation:** The same random value is compared with the hull, engine, and life support chances in turn, and the first match wins. The life support chance is the smallest and comes last, so it can never be reached when another system is also below its threshold. Repeat of 2026-05-03-19-19-05 F-03, and already in `docs/backlog.md:613`.
- **Failure scenario:** A player who neglects every system never meets a life support emergency. Repairing only the hull triples engine failures, from 5% to 15%. Reproduced through `checkMechanicalFailure()`:

| Below threshold | Hull breach | Engine failure | Life support |
|---|---|---|---|
| life support only | – | – | 5% |
| engine only | – | 15% | – |
| engine and life support | – | 15% | 0% |
| hull and life support | 10% | – | 0% |
| hull and engine | 10% | 5% | – |
| all three | 10% | 5% | 0% |

- **Evidence:** `src/game/state/managers/mechanical-failure.js:65` (`checkMechanicalFailure`), excerpt: "const failure = this._rollFailure(rng.next());"; compared at `:88-110` (`_rollFailure`)
- **Found by:** Earlier-report check (March and May)
- **Status:** Fixed
- **Status reason:** Each jump draws a separate roll for every system below its threshold and stops at the first that fails, so each has the chance `FAILURE_CONFIG` gives it. A ship neglected all round now breaks down on about 27% of jumps instead of 15%. A ship with one worn system rolls exactly as before.
- **Status date:** 2026-12-30 16:39 UTC
- **Status commit:** a3be6475

### [F-3] A stalled 3D station download leaves the station's picture blank
- **Category:** 20 Weak error handling strategy
- **Impact:** Low. It is cosmetic, and only with a setting that is off by default.
- **Explanation:** Only a failed request brings the painting back, and a stalled one never fails. The painting is hidden while the model loads. The language loader treats the same case with a timeout.
- **Failure scenario:** With 3D stations on, the player docks on a connection that stalls. The space stays empty, with nothing logged, until the browser gives up or the player docks again. The menu still works. A specialist reproduced it by rendering the real station menu with a request that never ends.
- **Evidence:** `src/features/station-3d/station-scene.js:260-270` (`loadModel`), excerpt: "fetch(fileUrl(`station_${id}.bin`), { signal })"; `src/features/station-3d/station-show.js:204`, excerpt: "start().catch(giveUp);"; `src/features/station-3d/Station3d.module.css:20-24`; compare `src/i18n/index.js:183`, excerpt: "A stalled download never rejects by itself"
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** The model, its pictures, and the renderer each count as failed after 20 seconds, which brings the painting back and logs why. They share the language loader's check, `rejectIfStalled`.
- **Status date:** 2026-12-30 16:46 UTC
- **Status commit:** b0d74702

### [F-4] Three places break the logging policy
- **Category:** 34 Inconsistent error/logging conventions
- **Impact:** Low
- **Explanation:** `DEVELOPMENT.md:336` says real problems use `console.warn` or `console.error` "so production leaves a trace", and that each failure is logged once. Sound failures and failed language switches leave no log in production. That part is a repeat of 2026-12-26 F-6. New: a 3D frame that throws, or a rejected shader, is logged twice.
- **Failure scenario:** An audio error turns sound off for the session. The player isn't told, and a bug report has nothing to go on. A specialist reproduced this with an audio context that throws. A failed language switch tells the player but discards the error.
- **Evidence:** `src/sound/index.js:44-54` (`fail`), excerpt: "devLog('Sound is off after an error', error);"; `src/components/LanguageSelect.jsx:35` (`handleChange`), excerpt: "} catch {"; `src/features/station-3d/station-scene.js:420` and `station-show.js:145`
- **Found by:** Error Handling & Observability, earlier-report checks
- **Status:** Fixed
- **Status reason:** Sound failures and failed language switches now warn in every build, with the error. A 3D frame that throws or a rejected shader is logged once, by `giveUp`, with its cause and the driver's reason.
- **Status date:** 2026-12-30 16:53 UTC
- **Status commit:** 6207f3bd

### [F-5] The life support failure card doesn't mention the 5 points it costs
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low
- **Explanation:** `encounter-costs.js` says a preview names every cost its result has, but this card shows only advice and a general risk line. Repeat of 2026-12-26 F-4.
- **Failure scenario:** The player presses the only button, and life support drops by up to 5 points that the card never named. No decision depends on it.
- **Evidence:** `src/features/danger/MechanicalFailurePanel.jsx:414-436`; `src/game/state/managers/mechanical-failure.js:295` (`resolveLifeSupportEmergency`), excerpt: "lifeSupport: FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST,"
- **Found by:** Structure & Boundaries, earlier-report check
- **Status:** Fixed
- **Status reason:** The card has an Immediate Effects line with what the failure takes, in all eight languages. The card and the resolver read the cost from one `lifeSupportEmergencyCosts` in `encounter-costs.js`, as the other failures do.
- **Status date:** 2026-12-30 16:40 UTC
- **Status commit:** d233fa1e

### [F-6] A crash in the rescue screen or the docked screen offers only Reload, which shows the same screen again
- **Category:** 20 Weak error handling strategy
- **Impact:** Low, structural only. No such crash is known.
- **Explanation:** Only the root error boundary is above these screens, and both the rescue and being docked are saved. Encounters, side panels, the map, and the tutorial each have a way out. A hard-mode loss is not a trap, because its save is already deleted. Repeat: the part left out of the fix for 2026-12-18 F-23, now joined by the new ship-loss screen. `docs/backlog.md:9` covers only the story panel.
- **Evidence:** `src/App.jsx:843-849` (`ShipLossScreen`), `:657-672` (`PostCreditsStation`, `StationMenu`); root boundary at `:556`
- **Found by:** Error Handling & Observability, earlier-report check
- **Status:** Fixed
- **Status reason:** Closing a crashed station undocks (or, after the credits, returns to the title). Closing a crashed loss screen docks the rescued captain, or returns a dead one to the title.
- **Status date:** 2026-12-30 16:56 UTC
- **Status commit:** 5fd893fd

### [F-7] The star map says nothing when the browser drops its graphics context
- **Category:** 20 Weak error handling strategy
- **Impact:** Low
- **Explanation:** The 3D stations and the code viewer listen for a lost context. The star map doesn't. Three.js then stops drawing without an error, so the map's "closed" fallback never appears. Concluded from the code, not reproduced in a browser.
- **Failure scenario:** A graphics driver resets and the browser doesn't restore the context. The player has a blank or frozen map and no message. If the browser does restore it, three.js recovers.
- **Evidence:** no `webglcontextlost` listener in `src/features/navigation/StarMapCanvas.jsx` or the star map code in `src/game/engine/`; compare `src/features/station-3d/station-scene.js:212` and `src/features/matrix/matrix-scene.js:848`; `mapFailed` at `src/App.jsx:170`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** A map on screen that stays without its graphics context for five seconds shows the error message, whose Close leaves the game playable without the map. A context the browser restores in that time carries on as before.
- **Status date:** 2026-12-30 16:57 UTC
- **Status commit:** b2fc1ed2

### [F-8] Loading a game doesn't cancel the save already scheduled
- **Category:** 26 Poor transactional boundaries
- **Impact:** Low
- **Explanation:** `loadGame` never drops the pending save, though `endCareer`, `suspendSaves`, `flushSave`, and `saveGame` do. Repeat of 2026-12-26 F-12.
- **Failure scenario:** Pressing Continue on the title screen within 500 ms of a change, or after a failed write, loses that change. Two agents reproduced it in the game layer. In play it needs a return to the title after the credits.
- **Evidence:** `src/game/state/managers/save-load.js:233` (`loadGame`); compare `:64` (`endCareer`), which calls `_dropPendingSave()`
- **Found by:** Integration & Data, earlier-report check
- **Status:** Fixed
- **Status reason:** `loadGame` writes any unsaved change before it reads the save, so Continue brings back the latest state. If that write fails, it keeps the game being played.
- **Status date:** 2026-12-30 17:01 UTC
- **Status commit:** a9b2ae30

### [F-9] Severity colors are copied, and some of the CSS copies can never apply
- **Category:** 9 Shotgun surgery (also 31)
- **Impact:** Low
- **Explanation:** The same color scale is written out in several danger panels, the danger constants, and the CSS variables. The copies that are used agree. In two panels an inline style always overrides the CSS color, and there the values differ: "serious" is `#ff6b6b` in CSS and `#ff4444` in JavaScript. The copies are a repeat of 2026-05-03-16-34-16 F-15 and 2026-05-03-19-19-05 F-07; the dead rules are new.
- **Failure scenario:** A developer changes the color in the CSS and nothing happens.
- **Evidence:** `src/features/danger/MechanicalFailurePanel.jsx:112-113`, excerpt: "style={{ color: severityColor }}"; `src/features/danger/MechanicalFailurePanel.module.css:97-116`; `src/features/danger/PirateEncounterPanel.jsx:130-131`
- **Found by:** Security & Code Quality, earlier-report check
- **Status:** Fixed
- **Status reason:** The danger panels name design tokens from `css/variables.css`, in their components and, since the code review of the branch, in their stylesheets too. A test checks both, and allows only shades of black and white. The rules that an inline style always overrode are gone, the warning dialog's zone color now comes from its stylesheet alone, and the distress palette is out of the game constants. No color on screen changed.
- **Status date:** 2026-12-30 16:42 UTC
- **Status commit:** 01b1108a

### [F-10] ShipLossManager restates DebtManager's rule for a missed check-in
- **Category:** 10 Feature envy / anemic domain model
- **Impact:** Low, structural only. The two agreed in all 3,000 losses a specialist ran.
- **Explanation:** The time tick discards the check-in's result, so the rescue works it out again by comparing finance records from before and after. A change to what counts as missed needs both files, or the loss screen would misreport it.
- **Evidence:** `src/game/state/managers/ship-loss.js:230` (`checkIn`), excerpt: "missed: held && finance.totalRepaid <= finance.lastCheckpointRepaid,"; `src/game/state/managers/debt.js:525`, excerpt: "const madePayments = finance.totalRepaid > finance.lastCheckpointRepaid;"
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** One `paidSinceCheckpoint` in `debt.js` decides whether a check-in counts as missed. The check-in, the finance panel's preview, and the rescue bill all call it.
- **Status date:** 2026-12-30 17:04 UTC
- **Status commit:** 34a19819

### [F-11] App-wide settings live in the star map's controls, with separate desktop and phone markup
- **Category:** 9 Shotgun surgery
- **Impact:** Low, structural only. The two menus offer the same settings today.
- **Explanation:** Sound, language, the captain's name, and 3D stations sit in the map's camera controls, so `App.jsx` draws a second copy when the map crashes. A new toggle needs an edit in several places. A missing label throws, but a missing handler does nothing.
- **Evidence:** `src/features/navigation/CameraControls.jsx:205`, excerpt: "handlers[key]?.();"; `src/features/navigation/MobileCameraToolbar.jsx:24` (`TOGGLE_LABELS`); `src/App.jsx:613-619`
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Both menus draw their switches from one list in `CameraControls`, which holds each one's label, state, and handler. A new switch is one entry. The app-wide settings stay in the map's controls, which already work without a map.
- **Status date:** 2026-12-30 17:07 UTC
- **Status commit:** fbea9d8a

### [F-12] The general `DoubleClickGuard` lives in the danger feature and is missing from the docs
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:** It now protects encounters, the code viewer, and the ship-loss screen. Its header doesn't mention the last of these, and `DEVELOPMENT.md` never names it. Repeat of 2026-12-26 F-9, with a third user since.
- **Evidence:** `src/App.jsx:843`; `src/features/matrix/MatrixDialog.jsx:19`; `src/features/danger/DoubleClickGuard.jsx:1-4`, excerpt: "Protects encounter choices, and the code viewer, from clicks"
- **Found by:** Structure & Boundaries, earlier-report checks
- **Status:** Fixed
- **Status reason:** `DoubleClickGuard` is in `src/components/`, and `DEVELOPMENT.md` says when a screen needs it.
- **Status date:** 2026-12-30 17:04 UTC
- **Status commit:** 79fbbc7c

### [F-13] No test confirms abandoning a job, or pauses, resumes, or dismisses a notice
- **Category:** 32 Missing or inadequate test coverage for critical paths
- **Impact:** Low, structural only. No bug was found in the code.
- **Explanation:** The tests open the Abandon dialog but never press Confirm. The coverage data of 2026-12-30 shows 0 calls for these functions. Repeat of 2026-12-26 F-13.
- **Evidence:** `src/features/hud/ActiveMissions.jsx:68` (`handleAbandonConfirm`); `src/hooks/useNotification.js:148-202`; `src/components/NotificationList.jsx:50-53, 61`
- **Found by:** Security & Code Quality, earlier-report check
- **Status:** Fixed
- **Status reason:** Tests now cover confirming and canceling an abandoned job, and a notice's pause, resume, and dismissal: `active-missions-abandon.test.jsx` and `notification-timing.test.jsx`.
- **Status date:** 2026-12-30 17:04 UTC
- **Status commit:** 832dd9a4

### [F-14] The loan conversation is copied into seven dialogue files
- **Category:** 9 Shotgun surgery
- **Impact:** Low, structural only. The copies agree today.
- **Explanation:** Each file repeats the loan offer, the repay step, and a trust check that `canRequestFavor` already makes. Repeat of 2026-12-26 F-7.
- **Evidence:** in all seven, excerpt: "if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;". Under `src/game/data/dialogue/`: `captain-vasquez.js:146`, `dr-sarah-kim.js:85`, `station-master-kowalski.js:90`, `rusty-rodriguez.js:77`, `whisper.js:128`, `zara-osman.js:85`, `lucky-liu.js:81`. Rule owner: `src/game/state/managers/npc-favors.js:173` (`canRequestFavor`)
- **Found by:** Structure & Boundaries, earlier-report check
- **Status:** Fixed
- **Status reason:** `buildLoanDialogue` in `loan-dialogue.js` holds the loan's conversation, and each lender's file supplies only its lines and flags. Standing is checked by `canRequestFavor` alone.
- **Status date:** 2026-12-30 17:09 UTC
- **Status commit:** a62b4246

### [F-15] A purchase joins a cargo stack without checking whether it belongs to a job
- **Category:** 9 Shotgun surgery
- **Impact:** Low, structural only. It goes wrong only at a price of 0, which play doesn't produce.
- **Explanation:** The rule for joining stacks is written three times, and this copy leaves out the job. Repeat of 2026-12-26 F-8.
- **Evidence:** `src/game/game-trading.js:394-399` (`recordCargoPurchase`); compare `src/game/state/managers/ship.js:685` (`addToCargoArray`), excerpt: "stack.missionId === sourceStack.missionId &&"
- **Found by:** Structure & Boundaries, earlier-report check
- **Status:** Fixed
- **Status reason:** One `sameStack` in `cargo-space.js` decides whether units may join a stack. Purchases, moves between holds, and salvage all use it, so none can join a job's cargo.
- **Status date:** 2026-12-30 17:04 UTC
- **Status commit:** 0584a423

### [F-16] The translation layer imports UI configuration, so game code depends on the UI indirectly
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only. One constant is involved, and there is no cycle.
- **Explanation:** Lint bans `src/game` from importing components, but it checks only direct imports. `src/game` imports `src/i18n`, which imports a components file.
- **Evidence:** `src/i18n/index.js:9`, excerpt: "import { LANGUAGE_TIMEOUT_MS } from '@components/ui-config.js';"; `eslint.config.mjs:87` (`UI_IN_GAME`)
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** The language timeout is in `src/i18n/i18n-config.js`, and lint now stops `src/i18n` from importing the UI or the game. The stall check itself moved to `src/download.js`, below every layer, for F-3 to use.
- **Status date:** 2026-12-30 16:44 UTC
- **Status commit:** a14e11f1

### [F-17] `App.jsx` keeps gaining responsibilities
- **Category:** 11 Low cohesion
- **Impact:** Low, structural only. Nothing was found left open today.
- **Explanation:** It handles view modes, focus, five kinds of notice, panel state, crash fallbacks, and every overlay. It never unmounts, so each overlay has to be reset by whatever leaves the screen. Repeat of 2026-05-03-16-34-16 F-5: 601 lines then, 878 now, with 14 `useState` and 9 `useEffect` calls.
- **Evidence:** `src/App.jsx:492-499` (`resetPanels`), excerpt: "App never unmounts, so a panel still open"
- **Found by:** Structure & Boundaries, earlier-report check
- **Status:** Fixed
- **Status reason:** Notices (`useGameNotices`), focus, title, and language (`usePageForView`), and the choice of encounter panel (`EncounterScreen`) moved out. `App.jsx` went from 878 lines to 681, and its effects from 9 to 3. What is left is one job, deciding which screen, panel, and overlay shows, and it still holds 14 `useState` calls for that. Panels are still reset by hand in `resetPanels`.
- **Status date:** 2026-12-30 17:21 UTC
- **Status commit:** 74ca2f75

### [F-18] Nothing reads some stored data, or one capability
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low, structural only
- **Explanation:** Nothing reads three quest fields and two saved finance rates, so editing them changes nothing. `QuestManager` is given a `getCurrentSystem` it never uses. Repeat of 2026-12-26 F-14 and F-15. Newly noted: a quest's `startedDay` and an NPC's `lastInteraction` are also written and never read by play.
- **Evidence:** `src/game/data/quest-definitions.js:17-92` (`unlockConditions`, `dialogueNode`, `victoryStage`); `src/game/state/managers/debt.js:152-153` (`lienRate`, `interestRate`); `src/game/state/managers/quest-manager.js:27`, excerpt: "@property {function(): number} getCurrentSystem", and `:159` (`startedDay`); `src/game/state/managers/npc.js:149` (`lastInteraction`)
- **Found by:** Security & Code Quality, Coupling & Dependencies, earlier-report check
- **Status:** Fixed
- **Status reason:** Gone: `unlockConditions`, `dialogueNode`, `victoryStage`, the two finance rates, and `QuestManager`'s `getCurrentSystem`. `startedDay` and `lastInteraction` stay, and their types say why: they record dates that nothing else in the save holds.
- **Status date:** 2026-12-30 17:17 UTC
- **Status commit:** 342d3c22

### [F-19] The `giveArrivalGift` comment names the wrong manager
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:** The gift belongs to `NPCFavorsManager`, but the capability's description sends the reader to `NPCManager`. Repeat of 2026-12-26 F-16.
- **Evidence:** `src/game/state/managers/navigation.js:37`, excerpt: "Delegates to NPCManager: Father Okonkwo's medicine at Ross 154"; `src/game/state/game-coordinator.js:230`, excerpt: "this.npcFavorsManager.giveOkonkwoGift(systemId),"
- **Found by:** Structure & Boundaries, earlier-report check
- **Status:** Fixed
- **Status reason:** The comment names `NPCFavorsManager`.
- **Status date:** 2026-12-30 17:04 UTC
- **Status commit:** 54428c84

### [F-20] The save-format comment gives half the recipe for a new field
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low, structural only. Today's new fields follow the full pattern.
- **Explanation:** The comment asks only for a default. `DEVELOPMENT.md` and ADR 0014 also ask for a check.
- **Evidence:** `src/game/save-format.js:9`, excerpt: "a new field needs just a default in addStateDefaults"
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** The comment asks for a check and a load default, and names `OPTIONAL_SAVE_FIELDS`.
- **Status date:** 2026-12-30 17:04 UTC
- **Status commit:** e70b3100

### [F-21] The React types used by the type check are not a declared dependency
- **Category:** 4 High/unstable dependencies
- **Impact:** Low, structural only
- **Explanation:** They are installed only because a test library brings them in. If an upgrade dropped them, `npm run typecheck` would fail across the application code. Repeat of 2026-12-26 F-17.
- **Evidence:** `npm ls @types/react`: `@testing-library/react@14.3.1` → `@types/react-dom@18.3.7` → `@types/react@18.3.27`; absent from `package.json`
- **Found by:** Coupling & Dependencies, earlier-report check
- **Status:** Fixed
- **Status reason:** `@types/react` and `@types/react-dom` are declared in devDependencies.
- **Status date:** 2026-12-30 17:04 UTC
- **Status commit:** 83e8ffa4

### [F-22] `useClickOutside` names nine parts of the app it must ignore
- **Category:** 3 Tight coupling
- **Impact:** Low, structural only. No missing surface was found today.
- **Explanation:** A new surface that works beside a panel has to be added here, or clicking it closes the panel. Repeat of 2026-12-26 F-18.
- **Evidence:** `src/hooks/useClickOutside.js:34-50`, excerpt: "if (target.closest('[data-panel]')) return;"
- **Found by:** Coupling & Dependencies, earlier-report check
- **Status:** Fixed
- **Status reason:** Whatever works beside a panel says so with `data-beside-panels`, and the hook names no part of the app for clicks. Tests click the real HUD, phone HUD, tutorial, settings menu, and notices.
- **Status date:** 2026-12-30 17:06 UTC
- **Status commit:** 9d994bed

### [F-23] Four managers have wide capability lists
- **Category:** 23 Dependency injection misuse
- **Impact:** Low, structural only
- **Explanation:** Navigation is given 32 capabilities, mission 30, danger 25, and outcome 21. The largest was about 25 in May. The lists are type-checked, so the cost is breadth: these managers depend on much of the game. Repeat of 2026-05-03-16-34-16 F-9 and 2026-05-03-19-19-05 F-13.
- **Evidence:** `src/game/state/managers/navigation.js:20` (`NavigationCapabilities`), `mission.js:27`, `danger.js:39`, `outcome.js:19`
- **Found by:** Earlier-report check (March and May)
- **Status:** Won't fix
- **Status reason:** Checked by script: all 108 capabilities in the four lists are used, so none can be dropped. The lists are wide because a jump, a job, or an encounter touches fuel, credits, time, cargo, and standing. Splitting a manager would pass the same capabilities through one more layer, and the type check already catches a missing one.
- **Status date:** 2026-12-30 17:21 UTC
- **Status commit:** 2b9ebcd9

2 security finding(s) written to paad/security/agentic-architecture-2026-12-30-tramp-freighter.md

## Older flaws that should have been fixed

All 16 earlier architecture reports were checked against today's code. The nine from March and May 2026 hold 214 flaws and never recorded what became of them. Grouped by subject, they come to 52 topics, and most are gone. The seven from 2026-11-27 onward hold 163. No High or Medium flaw marked "Fixed" there has come back; the Low ones were checked through their tests and by spot reads.

These were reported, still exist, and have no recorded decision to leave them. They are ranked by how much they matter.

| Rank | Flaw | First reported | What happened to it |
|---|---|---|---|
| 1 | F-2: one roll for three breakdowns | 2026-05-03, rated High | The combat half was fixed. The breakdown half disappeared from later architecture reports, was found again on 2026-12-24, and has been in the backlog since. |
| 2 | F-4: sound and language failures leave no log | 2026-12-26 | Not in that report's fix batch. |
| 3 | F-5: the life support card hides its cost | 2026-12-26 | A gap in the fix for 2026-12-21 F-4. Not in the fix batch. |
| 4 | F-6: no way out of a crash in the rescue and docked screens | 2026-12-18 | The fix for F-23 said it left these out. Only the story panel reached the backlog, and the new ship-loss screen has the same gap. |
| 5 | F-8: loading doesn't cancel the scheduled save | 2026-12-26 | Not in the fix batch. |
| 6 | F-9: copied severity colors | 2026-05-03, twice | Dropped without a decision. One unused copy now disagrees. |
| 7 | F-12, F-13, F-18, F-19, F-21: small items | 2026-12-26 | Not in the fix batch. |

**Undecided, with no harm today:** F-14, F-15, and F-22 (2026-12-26); F-17 and F-23 (2026-05-03).

F-1 is not from an older report. It is the half that a fix of 2026-12-28 missed.

2 security finding(s) written to paad/security/agentic-architecture-2026-12-30-tramp-freighter.md

### Left as they are on purpose

- Undo-on-throw covers only actions that advance time (2026-12-26 F-11): the comment on `_undoIfThrows` says so. Whether job payouts, quest rewards, debt payments, and dialogue actions should be covered is still an open question.
- Text depends on one active language (2026-12-21 F-10): Won't fix. That entry says the agent made the call, not the developer.
- `game-state.d.ts` is imported widely (2026-12-21 F-16): the developer rejected splitting it.
- Event lists sit beside their getters in the managers (2026-12-12 F-11): `DEVELOPMENT.md:141`.
- Some managers read the whole state, through a read-only view (2026-12-19 F-11).
- Percentages are rounded in JSX (2026-11-27 F-14).
- `player` and `world` are split across managers (May reports): `DEVELOPMENT.md`, "State slice ownership".
- There is no remote error reporting (2026-12-12 F-23). That report called it reasonable for a game with no backend, but nobody formally decided it.

### Already in `docs/backlog.md`

Life support can't fail while the hull or engine is failing (`:613`, F-2); a crashed story returns after Reload (`:9`); warnings outside managers (`:463`); faction reward numbers in the mission generator (`:865`); `CONDITION_WARNING` has no subscribers (`:869`).

### Small leftovers with no harm found

- A dev-panel teleport counts as a jump (2026-12-12 F-8).
- Two panels import text from a file in `hooks/` that holds no hook (2026-12-12 F-17).
- Some statistics and the phone breakpoint are defined twice (2026-12-12 F-15).
- `RefuelPanel` ignores the refuel result, and preferences are written in the coordinator (2026-12-12 F-4 and F-5).
- `negotiation.js:361` keeps its own list of ship systems (2026-05-03-18-26-23 F-5).
- A full browser storage isn't named to the player as the cause of a failed save, which is still retried (2026-05-03, three reports).
- The star map keeps some render caches at module level (2026-05-03, three reports).

## Is the coordinator's constructor too big?

The developer asked this during the run. The constructor is long (654 lines, `src/game/state/game-coordinator.js:85-738`) because it is the one place that wires 31 managers together. It holds no branches, loops, or game numbers, and the app runs it once, at boot. It is not listed as a flaw.

- **Imports:** 52, of which 31 are the managers it builds. No manager imports it back.
- **Contents:** 384 capability entries, plus 40 for dialogue. 44 one-line entries repeat word for word across managers, 227 lines in all. `markDirty` alone appears 19 times.
- **Speed:** one construction took about 0.14 ms under Vitest. Starting or loading a game reuses the same object.
- **Real cost:** a new call between managers needs an edit here and in the manager's typedef. `DEVELOPMENT.md:226` and `:264` record this as intended. How much each manager needs (F-23) says more about coupling than the constructor's length does.

## Coverage Checklist

Statuses count this report's findings only; routed findings are in the security file's checklist.

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Not observed | — |
| 2 | God object | Not observed | — |
| 3 | Tight coupling | Observed | #F-2, #F-22 |
| 4 | High/unstable dependencies | Observed | #F-21 |
| 5 | Circular dependencies | Not observed | — |
| 6 | Leaky abstractions | Not observed | — |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Observed | #F-9, #F-11, #F-14, #F-15 |
| 10 | Feature envy / anemic domain model | Observed | #F-10 |
| 11 | Low cohesion | Observed | #F-17 |
| 12 | Hidden side effects | Not observed | — |
| 13 | Inconsistent boundaries | Observed | #F-5, #F-12, #F-16, #F-19 |
| 14 | Distributed monolith | Not applicable (client-only app) | — |
| 15 | Chatty service calls | Not applicable (client-only app) | — |
| 16 | Synchronous-only integration | Not applicable (client-only app) | — |
| 17 | No clear ownership of data | Not observed | — |
| 18 | Shared database across services | Not applicable (client-only app) | — |
| 19 | Lack of idempotency | Not observed | — |
| 20 | Weak error handling strategy | Observed | #F-3, #F-6, #F-7 |
| 21 | No observability plan | Not observed | — |
| 22 | Configuration sprawl | Not observed | — |
| 23 | Dependency injection misuse | Observed | #F-23 |
| 24 | Inconsistent API contracts | Observed | #F-20 |
| 25 | Business logic in the UI | Observed | #F-1 |
| 26 | Poor transactional boundaries | Observed | #F-8 |
| 27 | Temporal coupling | Not observed | — |
| 28 | Magic numbers/strings everywhere | Not observed (one known case, in the backlog) | — |
| 29 | "Utility" dumping ground | Not observed | — |
| 30 | Security as an afterthought | See security file | see paad/security/ |
| 31 | Dead code / unused dependencies | Observed | #F-9, #F-18 |
| 32 | Missing or inadequate test coverage for critical paths | Observed | #F-13 |
| 33 | Hard-coded credentials or secrets in source | See security file | see paad/security/ |
| 34 | Inconsistent error/logging conventions | Observed | #F-4 |

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-2, #S-9 |
| S2 | High cohesion | Not observed as a separate finding | — |
| S3 | Loose coupling | Observed | #S-9 |
| S4 | Dependency direction is stable | Observed | #S-4 |
| S5 | Dependency management hygiene | Observed | #S-11 |
| S6 | Consistent API contracts | Observed | #S-3, #S-5 |
| S7 | Robust error handling | Observed | #S-7 |
| S8 | Observability present | Observed | #S-10 |
| S9 | Configuration discipline | Observed | #S-11 |
| S10 | Security built-in | See security file | see paad/security/ |
| S11 | Testability & coverage | Observed | #S-8 |
| S12 | Resilience patterns | Observed | #S-1, #S-6, #S-9 |
| S13 | Domain modeling strength | Observed | #S-1 |
| S14 | Simple, pragmatic abstractions | Not observed as a separate finding | — |

## Hotspots

1. `src/game/state/managers/mechanical-failure.js` and `src/features/danger/MechanicalFailurePanel.jsx`: the shared breakdown roll, the card that hides its cost, and the unused colors meet here (F-2, F-5, F-9).
2. `src/App.jsx` and `src/features/station/StationMenu.jsx`: the late ban notice, and the screens with no way out of a crash (F-1, F-6, F-17).
3. `src/game/state/managers/ship-loss.js`: a strong core to protect. It changes most of the game's state in one step, and its order matters (S-1, F-10).

## Next Questions

1. Is a badly neglected ship meant to be safe from life support failure (F-2)?
2. What happens to a report's flaws that are not picked for a fix session? Twelve of the 13 left over on 2026-12-26 are listed again here, and none was accepted, rejected, or put in the backlog.
3. Which actions besides those that advance time should be all-or-nothing (2026-12-26 F-11)?
4. Should every notice that waits for the player to dock describe the day it happened, or the day it is read (F-1)?
5. Is there a size at which a manager's capability list should count as a warning (F-23)?

## Analysis Metadata

- **Agents dispatched:** Structure & Boundaries (flaw types 1, 2, 9, 10, 11, 13, 29; S1, S2, S13, S14); Coupling & Dependencies (3–8, 23, 27; S3–S5); Integration & Data (14–19, 24, 26; S6, S12); Error Handling & Observability (12, 20–22, 25, 28, 34; S7–S9); Security & Code Quality (30–33; S10, S11); two earlier-report checks (March and May; November and December); and one Verifier. All ran as `paad:paad-analyst` and were read-only on the repository.
- **Scope:** full repository. 291 source files, not counting stylesheets and translation catalogs. Medium scope, so one instance of each specialist.
- **Raw findings:** 94 (28 strengths, 66 flaws; 36 of the flaws came from the earlier-report checks)
- **Verified findings:** 38 (13 strengths, 25 flaws)
- **Filtered out:** 56. Most were duplicates that were merged, or older leftovers now listed as deliberate, in the backlog, or small. Two minor strengths and one harmless flaw were dropped. No flaw was dropped for false evidence.
- **By impact:** 8 high, 3 medium, 0 low among strengths; 0 high, 2 medium, 21 low among flaws (this report's findings only; routed findings are excluded)
- **Security:** 4 finding(s) written to paad/security/agentic-architecture-2026-12-30-tramp-freighter.md
- **Limits:** "reproduced" means run against the real game or a rendered component outside a browser. Nothing was checked in a browser, and `make all` was not run.
- **Steering files consulted:** CLAUDE.md, AGENTS.md, DEVELOPMENT.md, paad/adrs/, docs/backlog.md, paad/code-reviews/backlog.md, paad/logs/fix-architecture.md, all earlier reports in paad/architecture-reviews/, paad/config/paad.md, paad/config/agentic-architecture.md
- **Steering contradictions found:** `DEVELOPMENT.md` doesn't name `DoubleClickGuard` (F-12); the comment in `save-format.js` disagrees with `DEVELOPMENT.md` (F-20)

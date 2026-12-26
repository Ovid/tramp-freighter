# Architecture Report — tramp-freighter

* **Date:** 2026-12-26
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Commit:** e77e449870687e45e16e5aed30eb85f9666c1d1d
* **Languages:** JavaScript (ES modules, JSDoc checked by `tsc` with `strict`), React 18, Three.js, Vite, Vitest + fast-check
* **Key directories:** `src/game/state/` (coordinator, save pipeline), `src/game/state/managers/` (domain managers), `src/game/` (pure calculators, event names, save format), `src/game/constants/` (domain config), `src/game/utils/` (shared rules), `src/game/engine/` (Three.js), `src/features/` (feature panels), `src/hooks/`, `src/components/`, `src/i18n/`, `src/sound/`
* **Scope:** full repository

## Repo Overview

Tramp Freighter Blues is a single-player space-trading game that runs in the browser. It has no backend, and saves are kept in `localStorage`. `src/` holds 382 source files (about 71,000 lines), of which about 260 are not translation catalogs. `tests/` holds about 940 files.

`GameCoordinator` (2,450 lines) is an imperative facade over about 30 managers. Each manager owns its part of the state and receives a typed capabilities object. React reads through event hooks and getters, and writes by calling coordinator methods.

This report follows the one of 2026-12-21 (commit `329e865a`). Since then, 538 commits changed 456 files in `src/`. The specialists gave that code particular attention.

## Strengths

### [S-1] Each manager gets a narrow capability object, results come back read-only, and each slice has one writer
- **Category:** S1 Clear modular boundaries (also S3)
- **Impact:** High
- **Explanation:** `BaseManager` wraps every capability except `getOwnState`, so its result can't be written to. Ownership is split cleanly even within an NPC record: loans and stored cargo belong to `npc-favors.js`, and the rest to `npc.js`.
- **Evidence:** `src/game/state/managers/base-manager.js:31-45` (`readOnlyResults`), excerpt: "typeof cap === 'function' && name !== 'getOwnState' ? (...args) => readOnlyView(cap(...args))". Locked by `slice-owner-writes.test.js` and `domain-slice-owners.test.js`.
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Integration & Data

### [S-2] Station business is refused in orbit by the game, not only by the screen
- **Category:** S13 Domain modeling strength
- **Impact:** High
- **Explanation:** Three private helpers on the coordinator give station actions the same refusal, so no caller can trade, refuel, or talk from orbit. The known exception, quest and favor actions reached from dialogue, is already in `docs/backlog.md`.
- **Evidence:** `src/game/state/game-coordinator.js:1900-1922` (`#actionUndocked`, `#checkUndocked`, `#offerUndocked`), excerpt: "Station business is gated here, not only by the station view". Locked by `station-business-docked.test.js`.
- **Found by:** Structure & Boundaries, Error Handling & Observability

### [S-3] Game code never imports the UI, and there are no runtime import cycles
- **Category:** S4 Dependency direction is stable
- **Impact:** High
- **Explanation:** `src/game` imports only itself and `i18n`, and lint also keeps rendering code out of `src/game/state`. The 3D scene meets the game at one replaceable jump animator, passed in and cleared on teardown.
- **Evidence:** `eslint.config.mjs:463-479`, excerpt: "{ patterns: [PARENT_IMPORT, UI_IN_GAME] }"; `src/game/state/game-coordinator.js:707` (`setJumpAnimator`), used at `src/features/navigation/StarMapCanvas.jsx:244, 359`. `no-import-cycles.test.js` passes.
- **Found by:** Coupling & Dependencies

### [S-4] Order that matters is written as direct calls, and actions that advance time are undone if they throw
- **Category:** S12 Resilience patterns (also S7)
- **Impact:** High
- **Explanation:** Jumps and docks call `completeJump` and `completeDock` at a stated point instead of relying on subscription order. A jump, emergency patch, encounter choice, or story choice that throws puts the whole state back. `withTimeChecksHeld` restores the previous hold, so it nests safely.
- **Evidence:** `src/game/state/managers/navigation.js:328`, excerpt: "After DOCKED, so quest docking work is done before dock events fire"; `src/game/state/managers/encounter-trigger.js:120-128` (`withTimeChecksHeld`); `src/game/state/game-coordinator.js:901-916` (`_undoIfThrows`). `failed-action-undone.test.js` passes. F-2, F-5, and F-11 mark its limits.
- **Found by:** Coupling & Dependencies, Integration & Data, Error Handling & Observability

### [S-5] Saves survive failed writes, bad loads, and a second tab
- **Category:** S12 Resilience patterns (also S7)
- **Impact:** High
- **Explanation:** A failed write stays pending and is tried again. A refused save is classified and copied before anything can overwrite it, and a failed restore puts the old game back. A tab stops saving once another tab has saved, including after a return from the back/forward cache.
- **Evidence:** `src/game/state/managers/save-load.js:61-71` (`suspendSaves`); `:263`, excerpt: "if (message !== null) keepRejectedSave();"; `src/persistence-lifecycle.js:41`, excerpt: "if (event.persisted && readSave() !== saveAtHide) game.suspendSaves();"
- **Found by:** Integration & Data, Error Handling & Observability, Security & Code Quality

### [S-6] Save migrations must reach the current version, and loading and writing share the same rules
- **Category:** S6 Consistent API contracts
- **Impact:** High
- **Explanation:** One table drives both the check and the default of each optional field. Writes to the hold refuse any stack the loader would reject. In a specialist's run of 40 seeded games, all 3,600 saves the game wrote loaded again.
- **Evidence:** `src/game/state/save-migrations.js:96` (`applyMigrations`), excerpt: "Migration chain stopped at ${migrated.meta.version}"; `src/game/state/save-structure.js:406` (`OPTIONAL_SAVE_FIELDS`); `src/game/state/cargo-stack-check.js:78` (`refuseUnloadableStacks`). `optional-save-fields.test.js` passes.
- **Found by:** Integration & Data

### [S-7] One subscriber's error can't stop the others, and unexpected errors reach the player by one rate-limited route
- **Category:** S7 Robust error handling (also S8)
- **Impact:** High
- **Explanation:** Every event subscriber runs in its own `try`/`catch`. Window errors, unhandled rejections, trigger faults, and animation faults share one notice with a cooldown. Manager warnings and errors always print, and development notes print only in dev mode. F-6 lists the exceptions.
- **Evidence:** `src/game/state/managers/event-system.js:122-146` (`emit`, `onSubscriberError`); `src/game/state/game-coordinator.js:941` (`reportUnexpectedError`), excerpt: "UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS"; `src/error-reporting.js:16-25`; `src/game/state/managers/base-manager.js:69-93`
- **Found by:** Error Handling & Observability

### [S-8] Coverage floors, dead-code checks, and seeded randomness guard the build, with only five runtime dependencies
- **Category:** S11 Testability & coverage (also S5)
- **Impact:** High
- **Explanation:** `make all` fails below the coverage floors, which are stricter for `src/game/state`. Knip runs a second, production-only pass. Tests use a real game, because mocking the project's own modules is banned. All five runtime packages are used.
- **Evidence:** `vitest.config.js:55-61`, excerpt: "statements: 94.1" and "statements: 98.2" for `src/game/state/**`; `package.json:20`, excerpt: "\"knip\": \"knip && knip --production\""; `package.json:47-53`. `no-internal-mocks.test.js` passes.
- **Found by:** Coupling & Dependencies, Security & Code Quality

### [S-9] Encounter rules live in small topic modules shared by the resolver and the preview
- **Category:** S2 High cohesion (also S9, S14)
- **Impact:** Medium
- **Explanation:** Costs, fines, odds, and demands are decided once, by plain functions that both the manager and the panel read. F-4 is the one gap found.
- **Evidence:** `src/game/utils/encounter-costs.js:1-6`, excerpt: "The resolver and the panel both read it here"; `src/game/utils/inspection-rules.js:82` (`cooperateFine`); `src/game/utils/pirate-rules.js:36` (`cargoDemandPercent`); `src/game/utils/taken-costs.js:24` (`takenCosts`)
- **Found by:** Structure & Boundaries, Error Handling & Observability

### [S-10] Checks and actions share one rule, and pirate encounters are an explicit state machine
- **Category:** S13 Domain modeling strength
- **Impact:** Medium
- **Explanation:** Actions call their own `validate*` method before writing. The encounter's phase is saved, and a choice that doesn't belong to that phase is refused.
- **Evidence:** `src/game/state/managers/danger.js:502-555` (`_routePirate`), excerpt: "if (!PIRATE_PHASE_CHOICES[phase].includes(choice)) {"; `src/game/state/managers/repair.js:177`, excerpt: "const validation = this.validateRepair(systemType, amount);"
- **Found by:** Structure & Boundaries

### [S-11] One-time actions refuse repeats in the managers
- **Category:** S12 Resilience patterns
- **Impact:** Medium
- **Explanation:** Rewards, one-time reputation gains, job payouts, and jumps are guarded in the game itself, so the UI's click guards are not the only protection.
- **Evidence:** `src/game/state/managers/quest-manager.js:192` (`claimStageRewards`), excerpt: "if ((questState.data._rewardsClaimedStage || 0) >= currentStage) {"; `src/game/state/managers/npc.js:230-232` (`claimNPCRepGain`); `src/game/state/managers/mission.js:360-366` (`completeMission`)
- **Found by:** Integration & Data

### [S-12] Each display getter has its event list beside it, and tests check both sides
- **Category:** S6 Consistent API contracts
- **Impact:** Medium
- **Explanation:** A test records which state each getter reads and fails if no listed event covers it. A second check covers the panels. That one matches source text, so it shows that a file names the events, not that it subscribes to them.
- **Evidence:** `src/game/state/managers/navigation.js:88` (`PREVIEW_JUMP_EVENTS`), `repair.js:53` (`REPAIR_DISPLAY_EVENTS`), `trading.js:62` (`TRADE_DISPLAY_EVENTS`). `event-lists-cover-reads.test.js` passes.
- **Found by:** Coupling & Dependencies

### [S-13] A missing English message throws, and a stalled language download times out safely
- **Category:** S7 Robust error handling
- **Impact:** Medium
- **Explanation:** A real gap in the text fails loudly, while a network failure at boot falls back to English.
- **Evidence:** `src/i18n/index.js:192`, excerpt: "if (message === undefined) throw new Error(`No English message: ${key}`);"; `:106`, excerpt: "reject(new Error('Download timed out'))"
- **Found by:** Error Handling & Observability

2 security finding(s) written to paad/security/agentic-architecture-2026-12-26-tramp-freighter.md

## Flaws/Risks

Ranked by impact. Within Low, flaws with an outcome a player or developer can see come first; the rest are marked "structural only".

### [F-1] A Cole passenger job from an older save crashes the game when the player docks at its destination
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low. Reported as Medium; see the correction in the status reason.
- **Explanation:** (The first sentence is wrong: see the correction in the status reason.) Saves made between `83881cb5` (2026-02-21) and `b389a1a4` (2026-12-01) can hold a `cole_passenger` job with no `passenger`. The template was fixed for new jobs, but the load check accepts the old ones and no migration repairs them. Docking at the destination then throws while `MissionCompleteNotifier` renders. Only the root error boundary is above it, so the error screen replaces the whole game.
- **Failure scenario:** Reproduced in the game layer with a job in the old template's shape, loaded as save versions 1.0.0, 4.0.0, and 5.0.0, both as an active job and as a pending favor. All six loaded, and after docking, `getCompletableMissions` and `completeMission` both threw. Reload and Continue put the ship back in orbit, but every dock there crashes again until the job's deadline passes. The job can't be abandoned. The error screen itself is concluded from the code, not seen in a browser.
- **Evidence:** `src/game/state/save-structure.js:665-674` (`hasSoundPassenger`), excerpt: "if (!isPlainObject(job) || !job.passenger) return true;"; `src/game/state/save-migrations.js:342-367` (`dropMissionText`), excerpt: "if (!passenger) return;"; `src/game/state/managers/mission.js:520-526` (`calculatePassengerPayment`), excerpt: "if (base === undefined || !mission.passenger) {"; `src/features/missions/MissionCompleteNotifier.jsx:56`; mounted at `src/App.jsx:613` under the root boundary at `:526`
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** A save whose passenger job has no passenger is now refused at load, for a job taken or a favor still offered, as every other passenger job without one already was. **Correction:** the impact is Low, not Medium, because no player can have such a save. Every build from 83881cb5 to b389a1a4 made the favor in `checkCheckpoint` and threw the result away. The first code to store or accept one is dfba6c5d, after the template was fixed. The old code, run for 20 games of 299 days, made 280 of these jobs and saved none. The reproduction above used saves edited by hand. The error screen was since seen by rendering the app with such a save.
- **Status date:** 2026-12-26 07:19 UTC
- **Status commit:** 9d019cb9

### [F-2] Reloading during an encounter can put a low-fuel story on top of it
- **Category:** 27 Temporal coupling
- **Impact:** Low. Proposed as Medium, reduced in verification: nothing is lost, and the story could appear at the next check anyway.
- **Explanation:** `restoreState` emits `TIME_CHANGED` without holding the time checks, so a successful load runs the time and condition triggers even with an encounter open. `completeJump` avoids exactly this, and `_undoIfThrows` holds the checks for the same emit.
- **Failure scenario:** Reproduced. The player arrives low on fuel, meets a pirate, reloads the page, and presses Continue. In 12 of 205 encounters that a test bot met, `cond_low_fuel` was showing after the reload and not before. The bot rarely refuels, so real play would see it less often. From the code, the story panel is portaled at the same `--z-modal` as the encounter, so it draws on top and takes the focus until it is answered.
- **Evidence:** `src/game/state/game-coordinator.js:838-841` (`restoreState`), excerpt: "emitted = true; this._emitAllStateEvents(restoredState);"; compare `:909-912` (`_undoIfThrows`), excerpt: "The day it goes back to was already checked"; `src/game/state/managers/encounter-trigger.js:172-173` (`completeJump`), excerpt: "beside an encounter it would cover it". The backlog entry "A failed load re-runs the time trigger on the previous state" shares the emit but covers only a failed load.
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `EncounterTriggerManager.trigger` starts nothing while an encounter is open, so a load can't put a story over one. In 200 first jumps on low fuel, 80 met an encounter, and a reload covered all 80 before the fix and none after. The story is delayed, not lost: it shows at the next check that has no story of its own to show. How the two panels were drawn was not seen in a browser.
- **Status date:** 2026-12-26 07:24 UTC
- **Status commit:** b62d970f

### [F-3] Repair All can cost ₡1 more than Full repair for the same damage
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low
- **Explanation:** `getRepairCost` rounds with `ceilCredits`, which absorbs floating-point error. `getRepairAllCost` uses bare `Math.ceil`, which doesn't.
- **Failure scenario:** Reproduced. With life support at 97.3 and hull and engine at 100, Full quotes ₡135 and Repair All quotes and charges ₡136. Ordinary jumps produce 97.3. Over 1,500 states after a jump, 74 were quoted ₡1 too much.
- **Evidence:** `src/game/state/managers/repair.js:215-217` (`getRepairAllCost`), excerpt: "return Math.ceil( totalAmount * REPAIR_CONFIG.COST_PER_PERCENT"; compare `:119` (`getRepairCost`), excerpt: "return ceilCredits(baseCost * (1 - this.#discount()));"
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `getRepairAllCost` rounds with `ceilCredits`, as `getRepairCost` does, and a test compares the two at 1,000 damage levels and five discounts. Before the fix, 569 of those 5,000 prices were ₡1 too high. The four other charges that used bare `Math.ceil` (Cole's interest, market information, the half-price fuel offer, and the pirates' counter-offer) now use `ceilCredits` too. None of them overcharged.
- **Status date:** 2026-12-26 07:30 UTC
- **Status commit:** a799af5e

### [F-4] The life support failure card doesn't mention the 5 points it costs
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low
- **Explanation:** `encounter-costs.js` says a preview names every cost its result has, but this resolver reads the config directly and its card shows no figure. This is a gap in the fix for F-4 of the 2026-12-21 report.
- **Failure scenario:** The card gives general advice and a risk line, the player presses its only button, and life support drops by 5 points that the card never mentioned. No decision depends on it, because there is no other choice.
- **Evidence:** `src/features/danger/MechanicalFailurePanel.jsx:425-455`; `src/game/state/managers/mechanical-failure.js:291-300` (`resolveLifeSupportEmergency`), excerpt: "lifeSupport: FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST,"; `src/game/constants/danger.js:252`; `src/game/utils/encounter-costs.js:1-6`
- **Found by:** Structure & Boundaries

### [F-5] A story whose choice throws comes back at every dock
- **Category:** 20 Weak error handling strategy
- **Impact:** Low, structural only. No authored choice is known to throw today.
- **Explanation:** After the undo, the story is closed but recorded neither as fired nor on cooldown, so the next check picks it again. While it has the highest priority, it also holds back the others. The behavior came in with the fix for F-19 of the 2026-12-21 report. Reproduced with an injected fault: a once-only story reappeared on three docks in a row.
- **Evidence:** `src/game/state/game-coordinator.js:2349-2360` (`resolveNarrativeChoice`), excerpt: "if (this.getCurrentNarrative() === event) { this.eventEngineManager.finishHead(); }"
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** The event engine remembers, in memory only, which story's choice threw, and `checkEvents` passes it over until a game is next loaded or started. The stories behind it get their turn. It is not saved as seen, because a once-only story would then be lost for good, and `tanaka_intro` sets the flag the ending depends on. All 48 choices of the 26 stories that can be built in a new game were tried, and none throws today.
- **Status date:** 2026-12-26 07:35 UTC
- **Status commit:** d7749177

### [F-6] Sound failures and failed language switches leave no log in production
- **Category:** 34 Inconsistent error/logging conventions
- **Impact:** Low
- **Explanation:** `DEVELOPMENT.md:328` says real problems use `console.warn` or `console.error` "so production leaves a trace". Neither of these does. `initLocale` does log the same download failure at boot.
- **Failure scenario:** An audio error turns sound off for the session, and it is reported only through `devLog`, which prints nothing in production. A failed language switch tells the player but discards the error. In both cases a bug report has nothing to go on. The backlog entry "Nothing steers code outside managers to the right warning call" is related but names neither place.
- **Evidence:** `src/sound/index.js:44-54` (`fail`), excerpt: "devLog('Sound is off after an error', error);"; `src/components/LanguageSelect.jsx:29-39` (`handleChange`), excerpt: "} catch {"
- **Found by:** Error Handling & Observability

### [F-7] The loan conversation is copied into seven dialogue files
- **Category:** 9 Shotgun surgery
- **Impact:** Low, structural only. The copies agree today.
- **Explanation:** Seven NPC files each repeat the loan offer and repay conditions, the `request_loan` and `repay_loan` nodes, and a Trusted check that `canRequestFavor` already makes. A change to who may borrow would need all eight files. The storage conversation was factored out to stop this kind of drift.
- **Evidence:** in all seven, excerpt: "if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;". Under `src/game/data/dialogue/`: `captain-vasquez.js:131`, `dr-sarah-kim.js:85`, `station-master-kowalski.js:90`, `rusty-rodriguez.js:77`, `whisper.js:117`, `zara-osman.js:85`, `lucky-liu.js:81`. Rule owner: `src/game/state/managers/npc-favors.js:188-189` (`canRequestFavor`). Compare `storage-dialogue.js:4`, excerpt: "The tier check lives in canRequestFavor, not here, so it can't drift."
- **Found by:** Structure & Boundaries

### [F-8] The rule for joining cargo stacks is written three times, and one copy skips the job check
- **Category:** 9 Shotgun surgery
- **Impact:** Low, structural only. It can't go wrong today.
- **Explanation:** `addToCargoArray` and `mergeSalvage` keep job cargo apart, but `recordCargoPurchase` doesn't look at `missionId`. Only the price protects it: job stacks have a buy price of 0, and no good can sell for 0.
- **Evidence:** `src/game/game-trading.js:394-400` (`recordCargoPurchase`), excerpt: "stack.good === goodType && stack.buyPrice === price && stack.buySystem === systemId"; `src/game/state/managers/ship.js:675-692` (`addToCargoArray`), excerpt: "stack.missionId === sourceStack.missionId &&"; `src/game/state/managers/outcome.js:434` (`mergeSalvage`), excerpt: "!item.missionId"; `src/game/state/managers/mission.js:285`, excerpt: "buyPrice: 0,"
- **Found by:** Structure & Boundaries

### [F-9] The general `DoubleClickGuard` lives in the danger feature and is missing from the double-click docs
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:** The guard wraps both encounters and the code viewer, so the matrix feature imports from the danger feature. The guide's "Double-clicks and held Enter" section covers only `first-click.js`, and `DEVELOPMENT.md` never names this second mechanism.
- **Evidence:** `src/features/matrix/MatrixDialog.jsx:19`, excerpt: "import { DoubleClickGuard } from '@features/danger/DoubleClickGuard';"; `src/features/danger/DoubleClickGuard.jsx:1-4`, excerpt: "Protects encounter choices, and the code viewer, from clicks"; `DEVELOPMENT.md:390-398`
- **Found by:** Structure & Boundaries

### [F-10] `DEVELOPMENT.md` is out of date about files and finance fields
- **Category:** 13 Inconsistent boundaries (steering file contradicts code)
- **Impact:** Low, structural only
- **Explanation:** The directory tree lists `Card.jsx`, which `23111b0e` removed, and omits ten modules, several of which hold shared rules: `cargo-space`, `encounter-costs`, `taken-costs`, `ship-effects`, `ship-capabilities`, `npc-loans`, `refuel-limits`, `jump-effects`, `region-tint`, and `starmap-math`. The load rules name two finance fields that may be non-numeric, and the code allows four.
- **Evidence:** `DEVELOPMENT.md:461`, excerpt: "├── Card.jsx"; `DEVELOPMENT.md:331`, excerpt: "(apart from `borrowedThisPeriod` and `lastBorrowDay`)"; `src/game/state/save-structure.js:781-797` (`isValidFinance`), excerpt: "if (key === 'borrowedThisPeriod' || key === 'debtClearedBonusGiven')"
- **Found by:** Structure & Boundaries, Integration & Data
- **Status:** Fixed
- **Status reason:** `DEVELOPMENT.md` names all four finance fields (f4a8502e), and its directory tree matches the code. The tree also listed `src/assets/`, which is gone, and left out all of `src/i18n/`.
- **Status date:** 2026-12-26 08:13 UTC
- **Status commit:** 8979159e

### [F-11] Undo-on-throw covers four actions, so other multi-step actions can keep half their work
- **Category:** 26 Poor transactional boundaries
- **Impact:** Low, structural only. No ordinary play was found that throws partway.
- **Explanation:** Jumps, emergency patches, encounter choices, and story choices are undone on a throw. Job completion, quest rewards, debt payments, and dialogue actions aren't. The limit is deliberate and documented on `_undoIfThrows` ("For the actions that advance time"). `completeMission` and `claimStageRewards` check what could fail before they write.
- **Evidence:** `src/game/state/game-coordinator.js:901-916` (`_undoIfThrows`), used at `:427, 1096, 1790, 2351`; `src/game/game-dialogue.js:383-424`, excerpt: "actionFailed = true;"; `src/game/state/managers/quest-manager.js:200-205` (`claimStageRewards`), excerpt: "this._applyRewards(stageDef.rewards);"
- **Found by:** Integration & Data, Error Handling & Observability

### [F-12] Loading a game doesn't cancel the save already scheduled
- **Category:** 26 Poor transactional boundaries
- **Impact:** Low, structural only
- **Explanation:** `loadGame` never clears the pending save, so a change not yet written is replaced by the older save, which is then written again. This was reproduced in the game layer. In play, only the return to the title screen after the credits leads there, and the player would have to press Continue within 500 ms of a change, or after a failed write.
- **Evidence:** `src/game/state/managers/save-load.js:218-252` (`loadGame`); compare `saveGame` in the same file, excerpt: "clearTimeout(this._dirtyTimer);"; callers `src/main.jsx:36` and `src/features/title-screen/TitleScreen.jsx:72`
- **Found by:** Integration & Data

### [F-13] No test confirms abandoning a job, or pauses, resumes, or dismisses a notice
- **Category:** 32 Missing or inadequate test coverage for critical paths
- **Impact:** Low, structural only. No bug was found in the code.
- **Explanation:** The tests open the Abandon dialog but never press Confirm, so the line joining it to the game never runs. The manager's `abandonMission` is tested on its own. The coverage report of 2026-12-26 shows 0 calls for these functions.
- **Evidence:** `src/features/hud/ActiveMissions.jsx:69` (`handleAbandonConfirm`); `src/hooks/useNotification.js:142-205` (`pauseNotification`, `resumeNotification`, `dismissNotification`); `src/components/NotificationList.jsx:50-53, 61`
- **Found by:** Security & Code Quality

### [F-14] Nothing reads some quest and finance data
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low, structural only
- **Explanation:** Nothing in `src` reads a quest's `unlockConditions`, `dialogueNode`, or `victoryStage`. `finance.lienRate` and `finance.interestRate` are updated and saved, but play uses the computed `getLienRate()` and `getInterestRate()`. Editing any of these fields would change nothing. Type comments already say that several are unread.
- **Evidence:** `src/game/data/quest-definitions.js:17, 35, 48, 62, 73, 88, 92`, excerpt: "victoryStage: ENDGAME_CONFIG.VICTORY_STAGE,"; `src/game/state/managers/debt.js:151-152, 409-410`, excerpt: "finance.lienRate = this.getLienRate();"
- **Found by:** Security & Code Quality

### [F-15] QuestManager is given a `getCurrentSystem` capability it never uses
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low, structural only
- **Explanation:** The typedef line is the only mention of it in the file. `tsc` can't catch this, because the typedef and the wiring agree with each other.
- **Evidence:** `src/game/state/managers/quest-manager.js:27`, excerpt: "@property {function(): number} getCurrentSystem"; wired at `src/game/state/game-coordinator.js:555`
- **Found by:** Coupling & Dependencies

### [F-16] The `giveArrivalGift` comment names the wrong manager
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:** The gift moved to `NPCFavorsManager` in the fix for F-8 of the 2026-12-21 report, but the capability's description still sends the reader to NPCManager.
- **Evidence:** `src/game/state/managers/navigation.js:35-36`, excerpt: "Delegates to NPCManager: Father Okonkwo's medicine at Ross 154"; `src/game/state/game-coordinator.js:219-220`, excerpt: "this.npcFavorsManager.giveOkonkwoGift(systemId),"
- **Found by:** Coupling & Dependencies

### [F-17] The React types used by the type check are not a declared dependency
- **Category:** 4 High/unstable dependencies
- **Impact:** Low, structural only
- **Explanation:** `@types/react` is installed only because `@testing-library/react` brings in `@types/react-dom`. If an upgrade of that test library dropped it, `npm run typecheck` would fail across the application code. The lockfile keeps it in place today.
- **Evidence:** `npm ls @types/react`: `@testing-library/react@14.3.1` → `@types/react-dom@18.3.7` → `@types/react@18.3.27`; `package-lock.json:2048-2054`, excerpt: "\"peer\": true"; absent from `package.json`
- **Found by:** Coupling & Dependencies

### [F-18] `useClickOutside` names nine parts of the app it must ignore
- **Category:** 3 Tight coupling
- **Impact:** Low, structural only. No missing surface was found today.
- **Explanation:** A shared hook knows the ids and data attributes of the HUD, camera controls, tutorial, dev panel button, notices, and dialogs. A new surface that works beside a panel must be added here, or clicking it closes the panel.
- **Evidence:** `src/hooks/useClickOutside.js:34-47`, excerpt: "if (target.closest('#game-hud')) return;"
- **Found by:** Coupling & Dependencies

1 security finding(s) written to paad/security/agentic-architecture-2026-12-26-tramp-freighter.md

## Coverage Checklist

Statuses count this report's findings only; routed findings are in the security file's checklist.

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Not observed | — |
| 2 | God object | Not observed | — |
| 3 | Tight coupling | Observed | #F-18 |
| 4 | High/unstable dependencies | Observed | #F-17 |
| 5 | Circular dependencies | Not observed | — |
| 6 | Leaky abstractions | Not observed | — |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Observed | #F-7, #F-8 |
| 10 | Feature envy / anemic domain model | Not observed | — |
| 11 | Low cohesion | Not observed | — |
| 12 | Hidden side effects | Not observed | — |
| 13 | Inconsistent boundaries | Observed | #F-4, #F-9, #F-10, #F-16 |
| 14 | Distributed monolith | Not applicable (client-only app) | — |
| 15 | Chatty service calls | Not applicable (client-only app) | — |
| 16 | Synchronous-only integration | Not applicable (client-only app) | — |
| 17 | No clear ownership of data | Not observed | — |
| 18 | Shared database across services | Not applicable (client-only app) | — |
| 19 | Lack of idempotency | Not observed | — |
| 20 | Weak error handling strategy | Observed | #F-5 |
| 21 | No observability plan | Not observed | — |
| 22 | Configuration sprawl | Not observed | — |
| 23 | Dependency injection misuse | Not observed | — |
| 24 | Inconsistent API contracts | Observed | #F-1, #F-3 |
| 25 | Business logic in the UI | Not observed | — |
| 26 | Poor transactional boundaries | Observed | #F-11, #F-12 |
| 27 | Temporal coupling | Observed | #F-2 |
| 28 | Magic numbers/strings everywhere | Not observed | — |
| 29 | "Utility" dumping ground | Not observed | — |
| 30 | Security as an afterthought | See security file | see paad/security/ |
| 31 | Dead code / unused dependencies | Observed | #F-14, #F-15 |
| 32 | Missing or inadequate test coverage for critical paths | Observed | #F-13 |
| 33 | Hard-coded credentials or secrets in source | See security file | see paad/security/ |
| 34 | Inconsistent error/logging conventions | Observed | #F-6 |

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-1 |
| S2 | High cohesion | Observed | #S-9 |
| S3 | Loose coupling | Observed | #S-1 |
| S4 | Dependency direction is stable | Observed | #S-3 |
| S5 | Dependency management hygiene | Observed | #S-8 |
| S6 | Consistent API contracts | Observed | #S-6, #S-12 |
| S7 | Robust error handling | Observed | #S-4, #S-5, #S-7, #S-13 |
| S8 | Observability present | Observed | #S-7 |
| S9 | Configuration discipline | Observed | #S-9 |
| S10 | Security built-in | See security file | see paad/security/ |
| S11 | Testability & coverage | Observed | #S-8 |
| S12 | Resilience patterns | Observed | #S-4, #S-5, #S-11 |
| S13 | Domain modeling strength | Observed | #S-2, #S-10 |
| S14 | Simple, pragmatic abstractions | Observed | #S-9 |

## Hotspots

1. `src/game/state/game-coordinator.js`: `restoreState` and `_undoIfThrows` send out the same events under different rules (F-2), and the undo has two limits (F-5, F-11). It also holds the capability wiring and the docked gate (S-1, S-2).
2. `src/game/state/managers/mission.js` and `src/features/missions/MissionCompleteNotifier.jsx`: one bad job in a save takes down the whole screen (F-1).
3. `src/game/data/dialogue/`: seven copies of the loan conversation, beside a storage conversation that was already shared (F-7).

## Next Questions

1. How many players might still hold a save from between 2026-02-21 and 2026-12-01 with Cole's passenger job in it (F-1)? **Answered:** none. No build in that range stored one; see the correction under F-1.
2. When a content or template bug is fixed, how is it decided whether jobs already in saves need repair too (F-1)?
3. Should a load ever count as time passing, or only as state being put in place (F-2)?
4. Is a story that failed once meant to be offered again (F-5)?
5. Which actions besides the four that advance time are expected to be all-or-nothing (F-11)?

## Analysis Metadata

- **Agents dispatched:** Structure & Boundaries (flaw types 1, 2, 9, 10, 11, 13, 29; S1, S2, S13, S14); Coupling & Dependencies (3–8, 23, 27; S3–S5); Integration & Data (14–19, 24, 26; S6, S12); Error Handling & Observability (12, 20–22, 25, 28, 34; S7–S9); Security & Code Quality (30–33; S10, S11); and one Verifier. All ran as `paad:paad-analyst` and were read-only.
- **Scope:** full repository. `src/` has 382 source files, about 260 of them not translation catalogs. Medium scope, so one instance of each specialist.
- **Raw findings:** 54 (30 strengths, 24 flaws)
- **Verified findings:** 34 (15 strengths, 19 flaws)
- **Filtered out:** 20. Three flaws were dropped: the module state in `first-click.js` (documented, and no failure scenario), Tanaka's exotic-matter rule in QuestManager (recorded as deliberate under F-7 of the 2026-12-21 report), and a queued story dropped with only a console warning (documented, and the story can come up again). The other 17 were merged as duplicates: 15 strengths and 2 flaws.
- **By impact:** 8 high, 5 medium, 0 low among strengths; 0 high, 0 medium, 18 low among flaws (this report's findings only; routed findings are excluded)
- **Security:** 3 finding(s) written to paad/security/agentic-architecture-2026-12-26-tramp-freighter.md
- **Limits:** runtime claims marked "reproduced" were run against the real game outside the browser. Nothing was rendered in a browser. `make all` was not run.
- **Steering files consulted:** CLAUDE.md, AGENTS.md, DEVELOPMENT.md, paad/adrs/0001–0020, paad/architecture-reviews/2026-12-21-tramp-freighter-architecture-report.md (prior statuses), paad/config/paad.md, paad/config/agentic-architecture.md
- **Steering contradictions found:** `DEVELOPMENT.md` (F-9, F-10)

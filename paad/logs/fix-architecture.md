# fix-architecture session log

## 2026-12-18 — 2026-12-18-tramp-freighter-architecture-report.md, branch ovid/architecture, from 234249fd

Batch: F-23, S:F-1, F-14, F-6, F-18 (the user asked for all open flaws). Safety net committed in 7cbf579d before any fix. The coverage run found 126 of 127 `reason: t(...)` sites executed; npc.js:403 (`noTips`) can't be reached with the shipped data.

### F-23 A crash in an overlay panel takes down the whole game UI

- **Options:** 1. `ErrorBoundary` gets an optional `onClose`, so the fallback shows the error with a Close button; closable boundaries go around PanelContainer, SystemPanel and DevAdminPanel, and Reload-only ones around NarrativeEventPanel and InstructionsModal. 2. Plain Reload-only boundaries around the same five. The user ran /paad:rethink, then chose 1 with three corrections the rethink found: key each boundary, mount the instructions boundary only while open, and call `onClose()` with no arguments.
- **Claims that failed:** "each overlay sits in its own conditional, so its boundary resets on close" was false for three of the five. InstructionsModal is always mounted with `isOpen` (`src/App.jsx:650`). `activePanel` switches straight from one panel to another while StationMenu stays up (`src/App.jsx:344-347`, `StationMenu.jsx:110-146`). `viewingSystemId` changes when the player clicks another star (`src/App.jsx:373-375`). The narrative claim was understated: Reload doesn't get out either, because the pending event is saved. A `onClick={onClose}` would have passed the click event as `handleCloseSystemPanel`'s `keepSelection` (`src/App.jsx:384`).
- **Surprises during the fix:** I gave InstructionsModal a Close, which the approved plan didn't include, and reverted it to Reload-only. With Reload only, mounting it only while open buys nothing, because the player can't close a crashed modal. The safety-net test I wrote (the error text must be visible) ruled out reusing `EncounterErrorBoundary`'s generic toast. That constraint came from the test I wrote, not from the flaw. Amending the fix commit to record its SHA changed the SHA, so the status commit is separate, as in earlier sessions.
- **Outcome:** fixed in 9b87582a, status recorded in 166142b5. Narrative crash loop logged in `docs/backlog.md`. HUD, RumorAlert, StationMenu, PavonisRun and Epilogue still fall through to the root.

### S:F-1 (details in the git-ignored `paad/security/` file)

- **Options:** 1. guard the named methods; 2. move them into the dev-admin feature. The user ran /paad:rethink, which found a gap in both, then chose a third option it produced: guard every public method only the dev panel uses, and rewire three internal uses.
- **Claims that failed:** the method list was incomplete, and option 2's stated cost was overstated (specifics in `paad/security/`). The minifier question I had marked as unverified turned out false: the bodies stay in the bundle.
- **Surprises during the fix:** the full suite runs with the dev flag on, so it can't catch a production caller of a guarded method; that was checked by grep. The tracked rethink log had picked up specifics, which were moved to `paad/security/` before committing.
- **Outcome:** fixed, see the next `fix(architecture)` commit after a3c84a0b.

### F-14 Construction order relies on late-bound lambdas

- **Options:** 1. move the constructor-time subscriptions into a `start()` the coordinator calls last, plus a source-lock test that no manager constructor calls a capability; 2. two-phase wiring (`wire(caps)` on all 27 managers); 3. a runtime wrapper that throws if a capability runs before construction ends. The user chose 1.
- **Claims that failed:** the report said order was safe "only because no manager constructor calls a capability". False: `encounter-trigger.js:50,56` and `quest-manager.js:78,81` subscribed in their constructors, which was safe only because the event system is built first (`game-coordinator.js:114`). Also overstated: the risk was a rule nobody wrote down, not a silent failure, because a late-bound call during construction throws a TypeError in every test.
- **Surprises during the fix:** EncounterTrigger's constructor used the raw `capabilities` argument. `start()` goes through `this.capabilities`, so its `getState` now returns a read-only view, which is enough for the read it does. Subscription order had to be kept by hand (QuestManager first). A commit command with `$(...)` after the commit was blocked by the repo hook.
- **Outcome:** fixed, see the next `fix(architecture): [F-14]` commit.

### F-6, F-18

Not started: stopped after F-14 for context. Their safety nets are already committed (7cbf579d, plus existing tests).

### Guidance for this config

- Enumerate the scope of a fix from the code being changed (every public method, every constructor, every overlay), not from the finding's examples; three of four fixes this session found the report's or my own list incomplete.
- Before offering options for a security flaw, note that tracked logs (`paad/logs/`) must stay neutral; the specifics go only in `paad/security/`.
- For an option that relies on "X resets/unmounts when Y", trace every setter of Y for a non-null to non-null change.

### F-23 follow-up

- The user approved Close for the instructions boundary after the wrap-up. One-line change, with no new test: the modal makes no game calls a test could make throw, and the ErrorBoundary unit test covers Close.

## 2026-12-19 — continued in the same session at the user's request

### F-6 Managers return translated text as the failure result

- **Options:** 1. the key travels with the text (`...refusal(key, params)` gives `reason`, `reasonKey` and `reasonParams`; panels keep the refusal and translate when they draw); 2. a lazy `reason` getter, as `keyedContent` does; 3. results carry only `{key, params}` and the UI translates everything. The user chose 1. When 57 safety-net `toEqual` assertions broke on the added fields, the user ran /paad:rethink, then chose to add the fields to the expected objects (over `toMatchObject` or a revert).
- **Claims that failed:** "127 sites" was 128. "18 pass-through sites" was 27, plus three helpers that returned bare text (`favorRefusal`, `notHereReason`, `completionBlocker`) and a fourth bare `t()` return inside `completionBlocker`. "57 assertions" was 63: six more sat behind a first failing assertion in the same test. "Every assertion gets `reasonParams: {}`" was false for 8 (an NPC name, an encounter choice). Option 1 said `alreadyJumping` would become a key comparison. The caller now compares the key, but the flag stays because `execute-jump-gate.test.js:23,41` pins it.
- **Surprises during the fix:** the codemod rewrote the helper itself and dropped a `t` import that was still used. A grouped vitest failure hid an `it.each` whose rows needed different keys (`jettison-cargo.test.js`), and an expected object held in a variable (`info-broker-manager.test.js`). The same English text exists under two keys (`game.trade.invalidStack` and `game.npc.invalidStack`), which is the case for keys. RepairPanel wraps a refusal inside another message, so `messageText` also resolves a refusal nested in params. jscpd ended at 0.95% against a 1.0% threshold.
- **Outcome:** fixed, see the next `fix(architecture): [F-6]` commit. Open question for the user: drop the `alreadyJumping` flag and its two pinned assertions.

### F-18 Adding a save field touches several hand-kept places

- **Options:** 1. one table of optional save fields (path, check, default) driving both the validator and the loader, plus a test that a new game sets every row; 2. per-slice default factories shared by new game and load; 3. a completeness lock only. The user chose 1.
- **Claims that failed:** the report named three places; there were four, because `findStructureProblem` (`state-validators.js:587-640` before the fix) had a hand-written check per optional field. I verified before offering options that null can't reach the fills for checked fields (the validator refuses it), so `!x` and `=== undefined` could become one rule. Two fields are the exception: `meta.seed` and `achievements` accept null, which the table marks `nullable`.
- **Surprises during the fix:** the old fills narrowed the types for tsc, so two later reads (`upgrades`, `npcs`) needed a cast with a comment; CLAUDE.md rules out a silent `??` fallback. Unchecked fields kept their old "any falsy value" fill rule. Moving the checks into per-section calls changes which problem is reported first when a save has several.
- **Outcome:** fixed, see the next `fix(architecture): [F-18]` commit.

### Guidance for this config (continued session)

- Before calling test failures "only extra fields", read the diffs; vitest's grouped summaries hide values, and a test can hide a second failing assertion behind its first.
- A codemod over `src/game` must exclude the helper it introduces, and must not drop an import by its own guess of usage; let lint decide.
- When a safety-net test pins a field a chosen option removes (here `alreadyJumping`), ask before the edit, not after it.

## Session: 2026-12-19-tramp-freighter-architecture-report.md — branch ovid/architecture — commit 070a6774 — 2026-12-19

Batch: F-1, F-3 (solo, auto-commit). Baseline: `npm test` 816 files / 8047 tests passed.

Safety net: commit d3fc514e (`encounter-outcome-screen.test.jsx`, `combat-panel-preview-costs.test.jsx`), tests through the real hook plus a rendered `OutcomePanel`, so they hold whatever display shape F-3 brings.

### F-1 — Combat previews and the outcome screen show the full cost, not the amount actually taken

- **Options:** (1) one capping rule shared by apply and preview, outcome screen and every preview show what is taken — chosen; (2) outcome screen only, previews stay nominal; (3) option 2 plus previews showing both numbers.
- **Claims that failed:** The report's scope was too narrow. It named only the combat and pirate panels and the outcome screen, but the same gap was in the mechanical-failure outcomes and panel (`MechanicalFailurePanel.jsx:224-428`; an engine failure fires only below 30, `mechanical-failure.js:84`, and costs 10), the inspection flee (`inspection.js:316`, `InspectionPanel.jsx:520`), the failed-flee hull stored from raw costs (`danger.js:544`), and Dump Cargo's fuel (`CombatPanel.jsx:423`). Distress Respond, Call for Help and Bribe are gated by the player's resources, so they cannot be capped, and that held.
- **Surprises during the fix:** `outcome-manager.test.js` pins `apply()`'s whole return, so it needed the new key (approved). `no-shadow` rejected a `hull` parameter in CombatPanel. `apply-encounter-outcome.test.js` is on the LEGACY mock list, so the new tests went into new files. The narrative choice previews have the same gap and went to the backlog.
- **Outcome:** fixed, 0079e2bd.

### F-3 — Encounter outcome text is translated in the managers and held in React state

- **Options:** (1) follow the refusal convention: resolvers return a description key and params beside the text, and the hook draws at render — chosen; (2) keys only, with no text from resolvers; (3) translate in OutcomePanel with keyed display fields.
- **Claims that failed:** The report cited `App.jsx:498` for the language picker, but App.jsx has none. The picker is in `CameraControls.jsx:289`, rendered unconditionally beside the starmap (`StarMapCanvas.jsx:605`), so the flaw's premise held anyway. The scope was wider than reported: the badge (`distress.js:155`), the additional effects the display hook translates once, locale-dependent params (`formatCredits` text and Cole passenger names), and a nested description (`negotiation.js:213`). It is still unverified in a browser whether the dialog covers the picker. My option-1 claim of "no churn" held only for the 12 files that read `.description`. About 30 hand-built outcome fixtures in other files needed the key, because `t()` throws on a missing key.
- **Surprises during the fix:** Drawing only at render moved a display failure out of `handleEncounterChoice`'s catch, and `encounter-orchestration-display-failure.test.jsx` caught it. I fixed it by drawing once in the handler too. The `toEqual` on whole resolver results in `mechanical-failure.test.js` and `lucky-mechanical.test.js` needed the new keys (approved). One `transform-outcome` assertion changed value, because the explanation now comes from the key (approved).
- **Outcome:** fixed, 6d50318a.

Config guidance to add:
- Before offering options that move work from an event handler into render, check what the handler's try/catch guarantees; a throw at render escapes it.
- When an option claims little test churn, grep for hand-built fixtures of the changed type as well as for readers of the changed field.

## Session: 2026-12-19-tramp-freighter-architecture-report.md (second sitting) — branch ovid/architecture — commit 0617c126 — 2026-12-19

Batch: F-17, F-22, F-2, F-13, F-12, F-25, S:F-1 (solo, auto-commit; the user picked "lowest complexity first"). Baseline: `npm test` 823 files / 8078 tests passed, none failing.

Safety net: commit 182cf1bc (`mission-board-full-refusal.test.js`, `capability-wiring-agrees.test.js`, `fractional-fuel-and-debt-amounts.test.js`). F-13, F-22 and F-25 rely on existing checks (the smooth-talker property test, knip, and the suite plus the build). After the first fix the user said to keep going and to stop only for questions that need an answer, so from F-22 on I picked each option myself. Each entry says which option I picked and why.

### F-17 — Comments in the event system say event names live in `constants.js`

- **Options:** (1) point both texts at `event-names.js`. This was the only option, and the user chose it.
- **Claims that failed:** none. Only `event-system.js:66` and `:140` were stale in `src/`. `docs/plans/` also mentions `constants.js`, but those are historical records.
- **Surprises during the fix:** none.
- **Outcome:** fixed, 7949ca51.

### F-22 — knip counts tests as project files, so exports used only by tests pass

- **Options:** (1) a second, production knip pass, with `@internal` on each export kept for tests — chosen; (2) the production pass plus `ignoreExportsUsedInFile`, a one-line config change, rejected because it also hides exports that are needlessly exported; (3) delete `pluralizeUnit` only, rejected because it leaves the gap open. I chose; the user had delegated the choice.
- **Claims that failed:** the report's scope was too narrow. `knip --production` with `src` marked production reports 54 test-only exports, not just `pluralizeUnit`. `pluralizeUnit` is the only one with no use in `src`. The other 53 are used in their own file, and 15 of them are re-exports in the `dialogue-trees.js` barrel. Plain `knip --production` with the old config reports nothing at all, because project files need the `!` suffix for production mode.
- **Surprises during the fix:** `@internal` works on a whole `export { … } from` block, so the barrel needed no rewrite. The `cargo.units` key is still used by three panels, so I kept the tests of its plural rule and pointed them at the key.
- **Outcome:** fixed, 9ee4e62b. A later review found 2 of the 15 barrel re-exports (`validateDialogueChoice`, `validateDialogueNode`) had no use in the barrel itself, so the `@internal` tag hid them rather than excusing them. The barrel dropped them; the other 51 test-only exports were rechecked and are each used in their own file.

### F-2 — One refusal is still bare text, and the lock test's regex misses it

- **Options:** (1) use `refusal()` with a ternary over the two keys and widen the lock regex to `reason:\s*[^,;}]*?\bt\(` — chosen, and it was the only option that fixes both halves of the flaw.
- **Claims that failed:** none. With the regex widened, it flags only `mission.js`.
- **Surprises during the fix:** the `t` import in `mission.js` became unused, and lint caught it.
- **Outcome:** fixed, 399a4ff6.

### F-13 — `npcRepGain` bypasses the effect catalogue's rule and reads quirks only

- **Options:** (1) give NPCManager `getShipUpgrades` and pass the upgrades to `getShipEffect` — chosen, the smallest change that follows the existing pattern; (2) replace every quirks-plus-upgrades pair with one `getShipEffect(key)` capability, so no manager can forget upgrades — not chosen, because it changes six managers for a rule they already follow. I chose; the user had delegated the choice.
- **Claims that failed:** "Every other effect reads both quirks and upgrades" is overstated in form, but it holds in effect. `fuelConsumption`, `hullDegradation` and `lifeSupportDrain` read upgrades in `ship-capabilities.js:26-33` and quirks separately in `ShipManager.applyQuirkModifiers` (`ship.js:105`), and navigation applies both. So no other effect drops upgrades.
- **Surprises during the fix:** no real upgrade carries `npcRepGain`, and the test may not `vi.mock` constants. So the test sets the effect on `extended_tank`'s effects object and deletes it in `afterEach`.
- **Outcome:** fixed, ef1ce9be.

### F-12 — The same capability name is wired differently for different managers

- **Options:** (1) non-owners read through the owner's getter, as `getCargoRemaining` already does — chosen, and I chose it. A scan of every capability name for more than one wiring also found `emit` and `markDirty` (`.bind(this)` in 8 managers, an arrow in the rest), which differ when a spy is installed after construction, so I unified those too. When routing `getActiveMissions` through its owner broke a test, I offered: (1) treat a missing `missions` as impossible, delete the test and tighten the types; (2) add `?.active` to the owner; (3) leave `getActiveMissions` raw. The user chose 1.
- **Claims that failed:** the report's scope was too narrow (`emit` and `markDirty`). The report's "validated saves always have these fields" holds, but by default rather than validation: `findStructureProblem` accepts an absent `missions` (`state-validators.js:724`), and `addStateDefaults` fills it (`:1322`).
- **Surprises during the fix:** `negotiation-manager.test.js` "handles missing missions state gracefully" (from 2519c6c6) set `state.missions = undefined`. The owner's getter has no guard, so it threw. `passengerCargoUsed` keeps its `?? []` because UI callers pass to it as well.
- **Outcome:** fixed, da2118d9.

### F-25 — Path aliases are declared in several places with no sync test

- **Options:** (1) a sync test over all three declarations — chosen; (2) turn `knip.json` into `knip.config.js` and import the aliases from `shared-config.js`, which still needs the test for `jsconfig.json` and adds a config format — rejected; (3) drop `paths` from `knip.json` on the theory that knip reads `jsconfig.json` — disproved: knip then reported 19 used files as unused. I chose; the user had delegated the choice.
- **Claims that failed:** none. ESLint mentions the aliases only in a message (`eslint.config.mjs:47, 57`), so it is not a fourth copy.
- **Surprises during the fix:** none. Changing the `@css` target in `knip.json` made the test fail, as intended.
- **Outcome:** fixed, a5f36262.

### S:F-1 — details in `paad/security/` (not committed)

- **Options:** (1) whole-credit checks on the debt actions, and range checks on fuel that refuse values outside the range, NaN included, while fractions still pass — chosen; (2) the `isPositiveWholeNumber` check everywhere — rejected, because fuel is fractional, as a top-off refuel and a jump's update show (safety net 182cf1bc). I chose; the user had delegated the choice.
- **Claims that failed:** none.
- **Surprises during the fix:** none. A new catalog key, `game.debt.invalidDraw`, was added in en and fr.
- **Outcome:** fixed, 60f812d4.

### F-12 follow-up and F-11 (part) — unused `emit`/`markDirty` capabilities

- **Options:** after S:F-1, `make all` failed the `src/game/state/**` function-coverage floor (98.62% < 99%). The cause was F-12: coverage counts an arrow as a function but not `.bind(this)`, and the five encounter managers never call their `emit` or `markDirty`. I offered (1) remove the unused capabilities, or (2) revert those binds. The user ran `/paad:rethink`, which found that option 1 also had to change `capability-interfaces.test.js` ("all capability typedefs include emit and markDirty"). The user chose option 1 with that test change.
- **Claims that failed:** my option 1 claimed to be self-contained, and it was not: the test above required both capabilities in all 18 typedefs. The rethink analyst confirmed the rest. The floor passed before F-12 (1070/1075 = 99.535% at ef1ce9be, measured in a scratch worktree). None of the five uses these capabilities indirectly. A bind does not appear in the coverage function map.
- **Surprises during the fix:** I ran only `npm test` after each fix, so the floor failure showed up only at the end, in `make all`. Refuel and InfoBroker's `emit` were already unused and already uncovered before F-12, and they went too.
- **Outcome:** F-11 partly fixed, f5aab692. F-12 stays fixed.

Config guidance to add:
- Run `make all`, not `npm test`, as the verify step after each fix. Coverage floors, knip and the build fail only there, and a floor failure found at the end has to be traced back across several commits.
- Before removing something a lock might require (a capability, an export, a typedef property), grep `tests/` for source-reading lock tests that list it, as well as for callers.
- An option that turns `.bind(this)` into arrows changes coverage's function count. Check whether each new arrow is ever called.
- When a fix tags or deletes exports, measure the real scope with the tool's strict mode (here `knip --production`) before quoting the report's count.

## Session: 2026-12-19-tramp-freighter-architecture-report.md, branch ovid/architecture, 25ddd242, 2026-12-19 (second session)

Batch (lowest complexity first): F-20, F-9, F-11 (rest), F-14, F-16. Baseline `make all`: exit 0, 829 files / 8105 tests passed. Safety net e53677a0: `scene-draws-star-data.test.js` (new) and four new list entries and two refresh cases in `facade-getter-event-lists.test.jsx`. The scene test first assumed one star per data row; the scene draws companions at their primary (99 points from 135 stars) and only lines with both ends reachable (52 of 70).

### F-20 — Some code reads the static star data instead of the injected copy

- **Options:** (1) pass the injected map to `initScene` and through `applyMigrations` to the 6.x step — chosen by the user after asking why injected beats static; (2) fix the scene only and keep the migration's static lookup as a documented exception. I also named a third direction when asked: drop injection everywhere, which is consistent but far larger.
- **Claims that failed:** none. The claimed behaviour change held: on `TEST_STAR_DATA`, a 6.x stack naming Proxima Centauri got `buySystem: 3` before (which `checkSave` would refuse) and none after.
- **Surprises during the fix:** test files are not type-checked, so the new required parameter broke 21 migration tests at run time (`undefined.find`), all call sites, fixed by passing `STAR_DATA`. The safety-net test first assumed one star per data row (see above).
- **Outcome:** fixed, 0846ff51.

### F-9 — `requireState()` returns the live, writable state root, and the ownership table leaves out a slice

- **Options:** (1) `assertGameLoaded()` for the hook, plus a UI lint ban on `requireState()` and `game.state`; (2) the lint ban only; (3) a private `#state` field. The user ran `/paad:rethink`, which found that option 1 did not close the route (see below), and chose the rethink's alternative, 1+: option 1 plus bans on the managers and `capabilities` in UI.
- **Claims that failed:** option 1 assumed, without saying so, that `requireState()` and `game.state` were the UI's only routes to writable state. They were not: managers are public fields (27), `capabilities` is public (base-manager.js:68), and `getOwnState` is left unwrapped (base-manager.js:18-36). "A `game.state` selector has the same weakness as the getState selector" was false, since the getState selector matches any receiver (eslint.config.mjs:11-16). The options left out that the dev-admin block redefines the rule's list (eslint.config.mjs:322-326).
- **Surprises during the fix:** one lock case, `props.game.stateManager.getState()`, was already failing through the existing getState ban, so it could not show the new rule working; it was changed to `getStatsSnapshot()`. `mutators-mark-dirty.test.js` classifies every coordinator method, so `assertGameLoaded` went into its READS list.
- **Outcome:** fixed, 6cb2300b.

### F-11 (rest) — Capability objects do not describe what each manager actually uses

- **Options:** not offered one by one; the user said "fix all of them" and delegated the choice. I removed the three unused capabilities, narrowed Outcome to player and ship, and documented the other five whole-state readers instead of narrowing them, because three of them hand the state to shared calculators or authored content.
- **Claims that failed:** none. The report's "six whole-state readers" counted SaveLoad and StateManager, which need the whole state by design. Outcome was the only one whose own code read just two slices (8 `state.player` and 8 `state.ship` reads).
- **Surprises during the fix:** `state-root-read-only.test.js` lists the whole-state readers by name, so dropping Outcome changed its expected list (not a safety-net test). Two tests built Outcome's capabilities by hand with `getState`, and their call sites moved to `getPlayer`/`getShip`.
- **Outcome:** fixed, 5f7f3f1b.

### F-14 — Display-event lists are kept by hand, and one sits in the wrong file

- **Options:** delegated ("fix all of them"). I chose a read-tracing test over a hand table: a proxy over the live state records each getter's reads and each listed event's extractor reads. A probe on five lists confirmed it worked before I built the full test. I also moved `STATS_SNAPSHOT_EVENTS`.
- **Claims that failed:** the report's "no list is missing an event today" was false. `TRADE_DISPLAY_EVENTS` lacked `PRICE_KNOWLEDGE_CHANGED` and `TIME_CHANGED` (daily market recovery, `time.js:34`), and `REFUEL_DISPLAY_EVENTS` lacked `UPGRADES_CHANGED` (tank size comes from upgrades, `ship.js:475-477`).
- **Surprises during the fix:** the first version passed a mutation that removed `CREDITS_CHANGED` from the refuel list, because extractor paths kept intermediate nodes (`player`), which then covered every `player.*` read. Keeping only leaf paths fixed it, and that exposed the refuel and jump gaps. Navigation's eager `getOwnState` wrapper (F-10) makes `previewJump` read two fields it never uses, so the test allows those two paths with the reason stated. The test can't tell which of a path's events covers which change: the daily-recovery gap was found by reading `time.js`, not by the test.
- **Outcome:** fixed, 6ba2c126.

### F-16 — Error reporting is inconsistent between paths

- **Options:** delegated ("fix all of them"). Save notice: a cooldown like the unexpected-error one, with the check shared through a new `inCooldown` in `clock.js`. Dialogue: I planned to route a throwing action through `reportUnexpectedError`, then rejected it, because the action already shows an inline warning (a frozen safety-net case) and the player would be told twice. I documented the difference at the catch instead. Prefix: held for the user (below).
- **Claims that failed:** the report treats the dialogue difference as inconsistent. The two paths have different places to tell the player, so it was only undocumented.
- **Surprises during the fix:** `game-constants-values.test.js` pins every exported constant against a frozen fixture, so the new constant needed a fixture entry. The prefix part would change two asserted log strings in the safety net (`event-system-manager.test.js`), which the skill reserves for the user.
- **Outcome:** partly fixed, 44a488b6.
- **F-16 follow-up:** the user authorized the three prefixed safety-net assertions. A fourth unprefixed assertion surfaced in `event-names.test.js`, which was not credited as a safety-net test, and I updated it the same way. Outcome: fixed, 333bdd4d.

Config guidance to add:
- Record a fix's status SHA in a separate docs commit after the fix commit. Amending to fill it in changes the SHA you just recorded.
- When an option closes a route to a resource (a lint ban, a guard), list every other route to the same resource before presenting it. F-9's option missed public manager fields and `capabilities`.
- Mutation-check any new structural test (drop one entry, confirm it fails) before trusting it. F-14's first version passed a removed event.
- Grep `tests/` for assertions on a log or message string before changing its format, and count them in the option. F-16's prefix touched four, not three.

## 2026-12-20 — 2026-12-19-tramp-freighter-architecture-report.md, branch ovid/architecture, commit cbcac3f2

Baseline: `npm test`, 834 files, 8210 tests passed, 0 failed, 0 skipped. Batch, chosen by the user ("every medium complexity flaw", plus F-7 ahead of F-8): F-15, F-5, S:F-3, F-4, F-6, F-21, F-7, F-8.

### F-15 — Save and error event payloads carry translated text

- **Options:** 1) events carry no text and the App words each notice; 2) events carry a catalog key. The user ran `/paad:rethink` on these (verdict: Lucky, all premises held but three were unchecked when option 1 was recommended), then chose option 1.
- The full run after option 1 turned up a failure in the S:F-3 safety-net property test that predates F-15 (shown by rerunning the case with the F-15 changes stashed). At the user's choice the F-15 changes were stashed, S:F-3 was fixed first, and F-15 is committed after it.

### S:F-3 — (security flaw; details in paad/security/)

- **Options:** 1) fix it at the save check, which every load passes through; 2) fix it in one migration step; 3) the report's suggested pre-migration check. The user chose 1.
- **Claims that failed:** the report's framing pointed at the migrations, but a probe showed the same problem in a current-version save with no migration involved, so options 2 and 3 would have left it open. The property test found the case on a random input only after three clean runs.
- **Surprises during the fix:** `isNumber` had to become a type guard to keep tsc's narrowing. One inline check (`stack.qty`) was left as it was, because the check right after it already gives a more specific reason (`state-structure-rejections.test.js` asserts it). One follow-up went to the ignored security backlog.
- **Outcome:** fixed, 31753379.

### F-15 (completed)

- **Claims that failed:** none. Rethink found the test list understated: `event-payload-types.test.js` needed a new example event, not just an edited assertion.
- **Surprises during the fix:** the App effect now reads `t`, so `t` joined its dependency list. The French payload case in `coordinator-french.test.js` had nothing left to test, so it was deleted, which left the file's `EVENT_NAMES` import unused.
- **Outcome:** fixed, c0de1d2f.

## 2026-12-20 (resumed) — 2026-12-19-tramp-freighter-architecture-report.md, branch ovid/architecture, commit 6726308f

Resumed from handoff. Remaining batch: F-5, F-4, F-6, F-21, F-7, F-8.

### F-5 — A rejected save can only be replaced; no copy is kept and the reason is only logged

- **Options:** 1) keep a copy of the rejected save under a second key and show a translated line for the kind of failure; 2) kind only; 3) copy only. The user ran `/paad:rethink` (verdict: Wrong reason, plus Lucky), then chose "1+": option 1 plus a link to download the rejected save.
- **Claims that failed:** option 1 said telling "incompatible" from "invalid" required `restoreState` to return a kind. False: the manager holds the parsed save and can classify it with `findUnreadableSave` (`state-validators.js:500`) before restoring. Overstated: `load-error-safety-net.test.jsx:112` forbids only the thrown engine error's text. Missed: a second `role="alert"` breaks six `getByRole('alert')` assertions, and the `LOAD_FAILED` payload is checked as an exact object (`load-failed-event.test.js:53-81`), so the kind lives on the manager. Edge case to the backlog: a storage read that throws shows no error.
- **Surprises during the fix:** the frozen `load-failure-safety-net.test.js:107` asserted that a refused load calls no `setItem` at all, which pinned "no copy is kept" itself. The user authorized narrowing it to the save key. `build-content-policy.test.js` bans `data:` URLs in the source. A download link in the built game was checked in Chrome and worked under the policy, so the guard now exempts `href={`data:…`}`, as the user chose. `game-constants-values` needed the new key in its fixture. In the browser, the alert needed paragraph spacing and an inherited link colour. A failed copy now removes any older copy, so the screen never offers a stale save.
- **Outcome:** fixed, 08a315b5.

### F-4 — The UI re-derives rules that the managers own, keyed on untyped good ids

- **Options:** 1) move each rule behind a game method and type the good id; 2) option 1 without the type; 3) the type only. The user ran `/paad:rethink` (verdict: Wrong reason, plus Lucky), then chose 1, which rethink widened to cover the engine-penalty copy in `CombatPanel.jsx:243`.
- **Claims that failed:** the option said the distress panel copies only the fuel half of the respond check. It also copies life support (`DistressCallPanel.jsx:193`). It also missed that `const` good lists break `.includes(string)` calls (`danger-utils.js:41`, `portrait-url.js:47`). The report missed the engine-penalty copy. The weaker display-only copies went to `docs/backlog.md`.
- **Surprises during the fix:** typing the good id took about 15 one-line edits across two layers (the 6 probed errors, 4 `.includes`/`pickRandom` sites, the loot outcome's untyped return, the Cole job literal, `buyGood`'s input, and a `Set` in `portrait-url.js`). It stayed within the bound the user approved. knip flagged `STORY_CARGO_TYPES` as unused until the Cole job data used it. The French catalog needs a no-break space before a colon. Nothing tested the combat panel's engine line; a boundary test now does, and was mutation-checked, as was the catalog pin. I inserted a coordinator method between an existing method and its doc comment, which tsc caught. The commit-message hook scans the whole shell call from the commit command onward, including heredoc text, so commit in a call of its own.
- **Outcome:** fixed, a8b8ba6c.

## 2026-12-20 — 2026-12-19-tramp-freighter-architecture-report.md, branch ovid/architecture, commit fc02d880

Baseline: `npm test`, 843 files, 8254 tests passed, 0 failed, 0 skipped. Batch, chosen by the user: S:F-2, F-10, F-6, F-7, F-8.

Safety net: F-6, F-7 and F-8 already had safety-net tests from b2879fe3 (an earlier session that stopped before reaching them). New gap tests: S:F-2 (details in paad/security/) (mutation-checked: a changed reward fails both cases); every `getOwnState` field is the live object or current value (mutation-checked: a cloned slice and a frozen value each fail); the game takes station business on every way into the station and lets the ship jump on every way out.

- **Claims that failed (validation):** F-6 understates the paths. Besides `handleDock` and `handleUndock`, the view enters or leaves STATION with no game call at `App.jsx:288-289` (post-credits reload), `:403-407` (jump from the station), `:427-430` (credits end) and `:681` (Pavonis cancel). A jump from a docked ship succeeds today with no `undock()`.

### S:F-2 — (security flaw; details in paad/security/)

- **Options:** 1) the board method takes a job id, and the other acceptance path goes through its own capability; 2) keep the object parameter and add a check. The user ran `/paad:rethink` (verdict: Wrong reason, plus Lucky), then chose 1, with the check order rethink suggested (slot, then board lookup, then space).
- **Claims that failed:** option 2's test churn was overstated as equal to option 1's: a check placed last spares refusal-only tests. A new capability was proposed where rewiring the existing one sufficed. The test call-site count was 100 in 30 files, not 101 in 31. Missed: `cole-favor-missions.test.js:29` used the board method for the other path; `tests/test-utils.js:111` holds a second copy of the debt wiring.
- **Surprises during the fix:** two `mission-manager.test.js` cases planted a stub `{ id }` on the board and passed the full job separately. With the board entry now authoritative, the stub was what got stored, so the stub lines were dropped and the `acceptJob` helper lists the job. The bulk import edit produced `,,` in one file with a trailing comma; lint caught it. The internal helpers (`#slotRefusal`, `#spaceRefusal`, `#boardEntry`, `#startJob`, `#announceMissions`) were made private so no caller can reach the unchecked store. The agreement property now also draws whether the job is listed, so the new refusal is pinned to the action.
- **Outcome:** fixed, 5ca7453e.

### F-10 — `getOwnState` is a fresh wrapper for some managers and the live slice for others

- **Options:** 1) make every `getOwnState` live, with accessor objects for spread slices, and delete the own-setters; 2) freeze the wrappers and type them `Readonly`. The user chose 1.
- **Claims that failed:** none. The one claim marked unverified (the `READ_UNUSED` exception becomes removable) proved true: the test passes without it.
- **Surprises during the fix:** `tsc` inferred the helper's type parameter from the path map, which made every field `unknown`; `NoInfer<keyof T>` on the paths makes it infer from the capability type instead. The test-utils debt wiring built its own plain wrapper and wrote debt through `setDebt`; without that setter its writes would have been lost, so it uses `liveFields` too.
- **Outcome:** fixed, 716a7598.

### F-6 — Being docked exists only as a React view mode, and the two undock paths differ

- **Options:** 1) the game owns docking (`player.docked`), the App derives the station view from it, and every station action and its check refuses when not docked; 2) the same gate, but the App keeps its own STATION mode and calls dock/undock at each transition; 3) option 1 or 2 without the gate (partly fixed, gate backlogged). The user chose 1.
- **Claims that failed:** the report cites two transitions; there are six (`App.jsx:288-289` Continue post-credits, `:305-310` HUD toggle, `:392-396` jump from the station, `:413-417`/`:681` Pavonis start and cancel, `:429-431` credits end). The session heading above gave `:403-407` and `:427-430`; the jump is at `:392` and the credits end at `:429`.
- **Claims that failed (options):** option 1 put the test churn at about 200 call sites in 65 files; the gate failed 466 tests in 129 files. The user ran `/paad:rethink` on how to repair them (verdict: Wrong reason, plus Lucky). Not every failure was setup: `event-lists-cover-reads.test.js` showed that five panel event lists missed the new read, a gap in the source change. A frozen file (`accepted-job-keeps-its-terms.test.js`, b215b51e) was failing; the helper change alone fixed it. An experiment in a copy of the tree confirmed that docked helpers leave 6 files. The user chose docked helpers plus the event-list fix. I named the refusal key `game.station.notDocked` in the options; it is `game.nav.notDocked`, beside the other dock refusals.
- **Surprises during the fix:** DOCKED and UNDOCKED carry their data in the payload, so a new state event (`DOCKED_CHANGED`, in `EVENT_STATE_MAP`) carries the flag; the App reads it with `useGameEvent`. The credits and Continue must place the ship without a DOCKED event, which would rerun a dock's quest work, so NavigationManager has `setDocked`. Return types forced explicit refusals for five checks with extra fields (`validateRefuel`'s costs, `canGetFreeRepair`, `applyFreeRepair`, `storeCargo`, `retrieveCargo`); I first put the cost fields on `validateRepairAll`, and tsc caught it. `takeTip`'s first test passed vacuously (the NPC wouldn't tip anyway); it now uses a Warm NPC and was mutation-checked. In `game-flow`, a jump back to Sol rolls an encounter, so the old test had been trading with an encounter open; it now closes the encounter before docking, as the frozen station test does. The older safety net `save-load-compat-safety-net` (not this batch's) needed a `dock()` after a jump and a new game; no assertion changed. The constants fixture pins every event name.
- **Outcome:** fixed, e2e34678.

### F-7 — The game coordinator holds the Three.js animation system and gates jumps on it

- **Options:** 1) a narrow port: the coordinator gets a jump-animator function, not the animation system, and owns its own `jumping` flag, which replaces `isInputLocked`/`isAnimating`; 2) the game never awaits the animation: `executeJump` commits and announces the jump, and the star map plays it and calls the game to finish it; 3) keep the reference and add a method on the animation system for the lock, so nothing reaches two levels in (partly fixed). The user chose 1.
- **Claims that failed (validation):** the evidence lines have drifted: `game-coordinator.js:101` is now `:90`, `:688-708` is `:649-670`, `:1086-1104` is `:1051-1074`. `StarMapCanvas.jsx:200` is the canvas's own lock read, not `setAnimationSystem`, which is at `:229` and `:355`. "RENDER_IN_STATE does not see it" is true but understated: that rule only covers `@game/render-config` (`eslint.config.mjs:87-90`), and no rule stops `src/game/state` importing `@game/engine` at all, so a real import would pass too.
- **Probe:** prototyped option 1 in a scratch worktree (3 source files). 75 tests in 21 files fail, the same 21 files that call `setAnimationSystem`. Removing the coordinator's methods without adapting the source fails 230 tests in 52 files, so the call-site grep was the right count this time.
- **Surprises during the fix:** the call-site grep (21 files) was the right count, unlike F-6. A `holdJump(game, target)` test helper replaces the fakes: it starts a real jump whose animation waits for the test, so tests no longer fake the lock's fields. From a new game, the jump to system 1 lands at a station and opens no encounter (4 and 7 open one), so that is its default. Frozen tests changed only their setup: `execute-jump-gate` holds one jump and swaps in its spy before the second; `quick-access-late-animation-system` moved its location change to Sol, because the held jump already sits at system 1; the second case's title (the star map detaching) no longer names what ends the lock, which is now the animation settling. In `animation-lock-disables-quick-access`, the poll case holds a jump to system 9 so its move to system 1 is still a change. Not credited and replaced: `use-animation-lock.property.test.jsx` (deleted), `animation-lock-facade.test.jsx` (rewritten to two cases), `execute-jump-gate` "asks isAnimating()" (deleted), and the two polling-cleanup cases now count `isJumping` calls. `useAnimationLock` lost `isAnimating`, which nothing in `src` called. Mutation checks: removing the gate fails `execute-jump-gate` and `coordinator-french`; removing the `finally` fails the jump-execution safety net's failing-animation case.
- **Outcome:** fixed, 97820e92.

### F-8 — Jump and encounter timing depend on a UI-side calling order and on polling

- **Re-check after F-7:** still holds. The jump's encounter opens inside the state commit (`navigationManager.executeJump`), before `executeJump` sets `jumping`, so the hook still relies on `onJumpStart` running first.
- **Options:** 1) the game marks the jump in progress before the commit and announces start and end with a `JUMPING_CHANGED` event; the encounter hook buffers on `game.isJumping()` and reveals at the near-end point or the jump's end; QuickAccessButtons re-renders on the event and reads `isJumping()`, so the polling, `useAnimationLock` and `ANIMATION_POLL_INTERVAL` go; 2) the same event, but the game itself holds ENCOUNTER_TRIGGERED until the near-end point or the jump's end, and the hook drops its buffer; 3) the event and the end of polling only (partly fixed). The user chose 1.
- **Claims that failed (validation):** the evidence lines have drifted: `useEncounterOrchestration.js:159-183` is now `:199-223`. The rest held: SystemPanel calls `onJumpStart` (`:173`) before `executeJump` (`:178`) and is the only caller of `executeJump` in `src`; QuickAccessButtons polls at `:52-74`; `useAnimationLock.js:8-10` explains the fresh object.
- **Probe:** prototyped option 1 in a scratch worktree. 5 tests in 5 files fail, plus the facade test file that imports the deleted hook. `tsc` wants a payload type for the new event (2 errors).
- **Surprises during the fix:** the prototype's failure list was exact (5 tests in 5 files plus the hook's test file). The flag is now set before the commit, so a refused jump must clear it; a new test pins that, mutation-checked. Each existing `*_EVENTS` list sits beside a manager's getter; `isJumping` is the coordinator's, so `JUMPING_EVENTS` sits in `game-coordinator.js`. `hud-animation-state` had used `isJumping()` to mean "the animation has started", which is no longer true during the commit; it now asks whether the animator has been called. In the frozen `encounter-buffering` cases, the mock jump-start and jump-complete buttons became a held real jump and its end; the jump from a new game may roll its own encounter, so the setup closes it, as in F-6. I first dropped the cases' panel-opening steps, which removed two setup `expect`s; I put them back so no frozen assertion changed. The constants fixture and `game-constants-values` dropped `ANIMATION_POLL_INTERVAL`; `event-state-map.test.js` lists the new direct-data event; `DEVELOPMENT.md`'s tree lost `useAnimationLock.js`. Deleted as no longer meaningful: `animation-lock-facade.test.jsx` (the hook is gone; `jump-in-progress.test.js` covers `isJumping`). Mutation checks: making the hook never hold fails 4 tests in the new hook test, `encounter-buffering` and the frozen timing safety net; removing the reveal at the jump's end fails 2.
- **Outcome:** fixed, 95f7ccf8.

Guidance for this config: prototype the chosen-looking option before presenting options when the churn is uncertain; F-7 and F-8's prototypes predicted the failing tests exactly, where F-6's grep was off by 2×.

## 2026-12-20 — 2026-12-19-tramp-freighter-architecture-report.md, branch ovid/architecture, commit 3edec49d

Baseline: `npm test`, 852 files, 8384 tests passed, 0 failed, 0 skipped. Remaining unfixed: F-18, F-19, F-21, F-23, F-24 (all security flaws already fixed).

The user picked F-23, split by mock target into slices A–E (A: `dev-logger` and `dev-mode`; B: stubbed child components; C: `MobileContext` and `NotificationContext`; E: the rest; D: `game-animation`, last). This sitting: slice A.

### F-23 slice A — `dev-logger.js` and `dev-mode.js` mocks (11 files, 11 targets)

- **Validation:** holds. LEGACY has 49 files and 89 targets (`no-internal-mocks.test.js:544`), unchanged since the report.
- **Safety net:** existing, no tests written. The 11 converted files' own assertions are frozen, and `dev-mode-logging-safety-net.test.js` pins the real dev-mode → logger path with no mock. 12 files, 93 tests, all pass.
- **Options:** 1) delete the 6 `dev-logger` mocks, and switch dev mode through the real `initDevMode()` with a stubbed `fetch` via a shared `setDevMode` helper in `tests/test-utils.js`; 2) the same, with a copy of the stub in each file; 3) a `DEV_MODE` setter in `dev-mode.js`. The user chose 1.
- **Claims that failed:** option 2's first draft said the `dup` check would flag the copied stubs. It scans `src` only (`package.json:21`), so the claim was corrected before the options were shown. The `src`-only scope has no recorded reason (it comes from `docs/plans/2026-11-28-lint-enforcement.md` step 13c). Option 3's knip claim was left unverified. Everything else held.
- **Surprises during the fix:** none in behaviour. I didn't move `fetchReturning` out of `dev-mode-logging-safety-net.test.js` after all, though option 1 said the helper would serve it too: its "off" case uses `ok: false`, a different branch of the probe than the helper's failing fetch, so replacing it would test less. The boot tests stub `fetch` with `vi.stubGlobal` and undo it with `vi.unstubAllGlobals()`, because `restoreAllMocks` leaves globals stubbed. Mutation checks: making `devLog`/`devWarn` always log fails 4 tests, never log fails 6, and ignoring the `.dev` probe in `initDevMode` fails 6. The old mocked tests could not see that last one.
- **Outcome:** partly fixed (slice A of five), c0989248. LEGACY now has 40 files and 78 targets.

### F-23 slice B — stubbed child components and `GameContext` (12 files, 35 targets)

- **Validation:** holds. 12 files, 83 tests, all pass. Three groups: (a) the stub only stands in for data or keeps a closed modal from rendering, and no assertion depends on it (star-finder-systems, camera-controls property, star-finder-sort-order, end-credits, epilogue-credits-phase: 9 targets); (b) an assertion queries something only the stub has: `data-testid`s for the HUD children, `mobile-hud`, `mobile-camera-toolbar` and `achievements-modal`, plus `dataset.compact`, which the stub `Button` sets and the real one doesn't (`Button.jsx:35` uses a class) (hud-mobile-switch, mobile-hud, camera-controls-mobile-switch, settings-panel, pavonis-run: 22 targets); (c) the stub's buttons drive the flow (app-endgame-flow: 43 lines; encounter-buffering's `mock-jump-*`: 4 targets). None of the stub test ids exist in `src` except `hud-backdrop`.
- **Options:** 1) group (a) by setup only; group (b) by pointing each stub-only lookup at the real element, keeping each expected outcome, with the user approving the lookup edits up front; group (c) moved to slice D; 2) the same, but adding the stub test ids and a `data-compact` attribute to the real components so assertions stay byte-identical; 3) group (a) only. After a `/paad:rethink` pass, the user chose 1.
- **Claims that failed:** I recommended option 1 before checking that each stub-only lookup had a real equivalent; the rethink's scratch conversion proved it held (verdict: lucky). I said group (b) meant 22 rewrites; it was 13 lookups (22 is mock targets). `pavonis-run`'s `GameContext` mock was dead (`PavonisRun.jsx` doesn't call `useGame`), so its `markDirty` assertion can't fail. It's kept frozen, with a backlog entry in `docs/backlog.md`. `hud-mobile-switch` had no game at all and needed a real-game wrapper.
- **Surprises during the fix:** none. The rethink's scratch run predicted every replacement. Mutation checks: making `Button` ignore `compact` fails 1 (the stub had hidden this); a `MobileHUD` that never expands fails 4; no auto-collapse fails 1; a toolbar without `role="toolbar"` fails 1.
- **Outcome:** partly fixed (slice B), 014f2c33. LEGACY now has 30 files and 47 targets.

### F-23 slice C — `MobileContext` and `NotificationContext` mocks (9 files, 9 targets)

- **Validation:** holds. 9 files, 42 tests, all pass. The 7 starmap files mock `useMobile` to `{ isMobile: false }`; each also mocks `game-animation` (and some engine modules), so none leaves LEGACY in this slice. `system-panel-a11y` spies on `showError` through the mock (1 case, `:197-209`). `notification-container` feeds the context value directly; 3 of its 6 cases show 2–3 notifications at once, which the real queue never does (`useNotification.js:61-86` shows one at a time, and `:38-50` removes it before the next).
- **Probe:** a real `MobileProvider isMobile={false}` inside each `GameProvider` in the 7 starmap files: 19 tests pass (patch kept in the scratchpad, tree reverted).
- **Options:** 1) C1 by setup only; C2 checks the real toast; C3 splits `NotificationContainer` into a context wrapper and a list that takes props, so its test draws the list with unchanged data and assertions; 2) the same C2, with C3 rewritten to drive the real queue one notification at a time (3 frozen cases change shape); 3) C1 only. The user chose 1.
- **Claims that failed:** none. The C1 prototype predicted 19/19. The split was unprototyped and went as described.
- **Surprises during the fix:** the toast assertion first used `getByText(/Insufficient fuel/)`, which matched the panel's own fuel warning as well as the toast. It now checks the toast region (`[data-notifications]`) for the text, the closest match to the old "showError called with a string containing it". `NotificationList` lives in its own file so production code imports it; a same-file export used only by tests would fail `knip --production`. It still imports `NotificationContainer.module.css`. Mutation checks: SystemPanel dropping the failed-jump toast fails 1; a container that never draws fails 1; the list ignoring `fadeOut` fails 1; the list losing `aria-live` fails 1.
- **Outcome:** partly fixed (slice C), 2668a7c5. LEGACY now has 28 files and 38 targets.

### F-23 slice E — remaining engine, boot, `save-format` and hook mocks (9 files, 12 targets)

- **Validation:** holds, but it isn't mechanical. E1 (`boot-failure-screen`, `error-screens-styling`: `GameCoordinator` throws) has a setup-only route: spy on `GameCoordinator.prototype.loadGame`, which `main.jsx:30` calls inside the boot `try`. E2 (`scene-init-failure`, `starmap-unmount-resets-star-caches`, `starmap-drag-click`, `starmap-input-lock`, `encounter-orchestration-display-failure`, `migration-version-bump`) forces throws no real input reaches, checks calls on spied module functions, or fakes a future `SAVE_FORMAT_VERSION`. Each needs a `src` seam or a change to a frozen assertion. E3 (`achievements-list`) pins 3 categories; the real data has 6, so the badge expectation would change.
- **Options:** 1) E1 now, then stop; 2) E1 + E3; 3) E1, then E2 file by file with a decision from the user on each. The user chose 3, to run in a fresh session after a handoff.
- **Outcome:** deferred to the next session (handoff written); nothing converted yet.

### F-23 slice E1 — boot-failure tests (2 files, 2 targets)

- **Resumed** from the handoff at 5530c400; HEAD matched, tree clean.
- **Fix:** both tests drop `vi.mock('@game/state/game-coordinator')`. After `vi.resetModules()` they import the module again and spy on `GameCoordinator.prototype.loadGame` to throw `'boot exploded'`. `main.jsx` loads that same copy, so the spy holds. Assertions unchanged.
- **Claims that failed:** none. The handoff marked the `resetModules` + dynamic-import route as unprototyped; it worked first time.
- **Surprises during the fix:** none. Mutation checks: no spy (real boot) fails 5 of 6; dropping the error message fails 1; an inline style on Retry fails 1; no `console.error` in `renderErrorUI` fails 1; Retry clearing `localStorage` fails 1; boot text mentioning "save" fails "does not blame the save". Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E1), d741b718. LEGACY now has 26 files and 36 targets. Next: E2, file by file, the user choosing each.

### F-23 slice E2 — `scene-init-failure` (1 file, 1 target)

- **Options:** 1) drop the `stars.js` mock and pass a star with no `type`, so the real guard in `getStarVisuals` (`star-visuals.js:34-35`) throws; the expected message changes; 2) keep `'stars failed'` with a star whose `type` getter throws it; 3) leave it in LEGACY. Option 1 was prototyped before the options were shown. The user chose 1.
- **Claims that failed:** none.
- **Surprises during the fix:** none. Mutation checks: no `renderer.dispose()` in `initScene`'s catch fails 1; swallowing the error instead of rethrowing fails 1. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E2, scene-init-failure), 60dde1d4. LEGACY now has 25 files and 35 targets.

### F-23 slice E2 — `starmap-unmount-resets-star-caches` (1 of its 2 targets)

- **Options:** first set: 1) a `dispose` listener on a cached selection-ring material; 2) checking that the ring material is the same object before unmount and a new one after; 3) both (recommended); 4) leave it. All of these rewrote the frozen call-count assertions (`:79`, `:83`) on the claim that `vi.spyOn` cannot see calls made through an ESM import. A `/paad:rethink` pass found that false (Vitest 1.6.1 spies on the module namespace fine) and added 5) a call-through `vi.spyOn(stars, 'resetStarCaches')`, with only setup changing. The user chose 5.
- **Claims that failed:** that the call counts needed the module mock (see the rethink log entry).
- **Surprises during the fix:** none. The file stays on LEGACY for its `game-animation` mock (slice D). Mutation checks: no reset in the unmount cleanup (`StarMapCanvas.jsx:273`) fails 1; a reset during mount fails 1. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E2, starmap-unmount-resets-star-caches), 4e0c36c0. LEGACY now has 25 files and 34 targets.

### F-23 slice E2 — `starmap-drag-click` (2 of its 3 targets)

- **Options:** 1) call-through spies on `pickStar` and `updateConnectionColors`, with a real `THREE.PerspectiveCamera` in the allowed `scene.js` stub so the real pick runs (it misses: the one stub star sits at the camera); 2) the same spies, with `pickStar` forced to return null and no camera change; 3) leave it. Option 1 was prototyped before the options were shown. The user chose 1.
- **Claims that failed:** none.
- **Surprises during the fix:** none. `updateConnectionColors` needed nothing: with a real game it loops over an empty, module-level list. Mutation checks on `StarMapCanvas.jsx`: no colouring at scene build fails 1; picking not relative to the canvas fails 1; ignoring the touch radius fails 1; no drag check fails 1. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E2, starmap-drag-click), 9f6d828d. The file stays on LEGACY for `game-animation` (slice D). LEGACY now has 25 files and 32 targets.

### F-23 slice E2 — `starmap-input-lock` (3 of its 4 targets)

- **Options:** 1) delete the `interaction`, `starmap-math` and `wormholes` mocks (no assertion reads them), with a real `PerspectiveCamera` and a real star `SpriteMaterial` in the allowed `scene.js` stub; 2) leave them. Option 1 was prototyped before the options were shown. The user chose 1.
- **Claims that failed:** none.
- **Surprises during the fix:** with only the real camera, the "select by id while locked" mutation was caught by a `TypeError` (the real `selectStar` cloning a plain-object material), not by its assertion; the real `SpriteMaterial` makes the assertion catch it. Mutation checks on `StarMapCanvas.jsx`: click ignoring the lock (`:310`) fails 1; select-by-id ignoring it (`:377`) fails 1; props ref never updated (`:83`) fails 1. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E2, starmap-input-lock), 541c8285. The file stays on LEGACY for `game-animation` (slice D). LEGACY now has 25 files and 29 targets.

### F-23 slice E2 — `encounter-orchestration-display-failure` (1 file, 1 target)

- **Options:** 1) drop the module mock; the outcome names a key the catalogs lack, so the real transform throws in `t()` (`src/i18n/index.js:104`), set through a spy on the real game (the second test wraps the real `chooseEncounterOption`, so the game still applies and closes the encounter); 2) a namespace spy forcing `transformOutcomeForDisplay` to throw; 3) leave it. Option 1 was prototyped before the options were shown. The user chose 1.
- **Claims that failed:** none.
- **Surprises during the fix:** none. Both tests' logged error is the real `No English message: …`. Mutation checks on `useEncounterOrchestration.js`: no abandon (`:118`) fails 1; no leaving the view (`:119`) fails 1; no error toast (`:120`) fails 1; not drawing the outcome inside the `try` (`:128`) fails 2. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E2, encounter-orchestration-display-failure), 40fe78c2. The file leaves LEGACY. LEGACY now has 24 files and 28 targets.

### F-23 slice E2 — `migration-version-bump` (1 file, 1 target)

- **Options:** 1) a getter spy, `vi.spyOn(saveFormat, 'SAVE_FORMAT_VERSION', 'get')`, returning `'8.0.0'`; 2) a target-version parameter on `applyMigrations` (covers only the last test, and adds a test-only parameter to `src`); 3) leave it. No real input exists: the simulated bump is the scenario itself. With the mock simply deleted, the chain test fails and the v6 test can't see a step stamping the current version. Option 1 was prototyped before the options were shown. The user chose 1.
- **Claims that failed:** none.
- **Surprises during the fix:** none. Mutation checks on `state-validators.js`: the v4.1, v5 or v6 step stamping `SAVE_FORMAT_VERSION` (`:1485`, `:1573`, `:1633`) each fails 2; no final version check (`:263`) fails 1. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E2, migration-version-bump), 1e24f5e6. The file leaves LEGACY. LEGACY now has 23 files and 27 targets. E2 is complete; E3 (`achievements-list`) is next.

### F-23 slice E3 — `achievements-list` (1 file, 1 target)

- **Options:** 1) drop the mock that cut the categories to 3; the badge expectation (`:191-195`) lists all 6 real categories in order, keeping the 3 existing rows and adding social, danger and moral at tier 0; 2) a getter spy forcing the 3-category list (fakes data that exists, with nothing to simulate); 3) leave it. With only the mock deleted, the badge test alone fails; the other 11 pass on real data. Option 1 was prototyped before the options were shown. The user chose 1 and approved the assertion change.
- **Claims that failed:** none.
- **Surprises during the fix:** none. Mutation checks on `AchievementsList.jsx`: tier ignored (`:49`) fails 1; every category given one badge image (`:48`) fails 1. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice E3), 373602bf. Slice E is complete. LEGACY now has 22 files and 26 targets: 22 `game-animation.js` targets and 4 flow-driving stubs (`Epilogue`, `PavonisRun`, `PostCreditsStation` in `app-endgame-flow`; `SystemPanel` in `encounter-buffering`). Slice D is next.

### F-23 slice D1 — `game-animation.js` mocks (22 files, 22 targets)

- **Validation:** all 22 mocks are the same no-op `JumpAnimationSystem` stub. In a copy of the tree with every one deleted, 21 files passed unchanged, with no console output and per-file timings within noise of the mocked run. Only `starmap-input-lock` failed: it locked input by setting the stub's `isInputLocked`.
- **Options:** 1) delete all 22, with `starmap-input-lock` locking input through a real jump (`game.executeJump` to a connected system, in `act`; the real `playJumpAnimation` locks before its first `await`), and its scene stub's controls given a real `target` and `enabled`; 2) the same, but leave `starmap-input-lock` for a separate decision. Option 1 was prototyped before the options were shown. The user chose 1.
- **Claims that failed:** none.
- **Surprises during the fix:** the jump's state change needed `act`, or React's warning fails the test (unmocked console output). The jump's animation keeps running after each `starmap-input-lock` test, until the file ends; it logs nothing. Mutation checks: a click ignoring the lock fails 1; select-by-id ignoring it fails 1; a jump that never locks fails 2; the props ref never updated fails 1. Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice D1), 0ecd35b9. LEGACY now has 2 files and 4 targets: `app-endgame-flow` (`Epilogue`, `PavonisRun`, `PostCreditsStation` stubs) and `encounter-buffering` (`SystemPanel` stub). Slice D2 assesses them next.

### F-23 slice D2 — `encounter-buffering` (`SystemPanel` stub)

- **Validation:** 7 of 8 tests only waited for the stub to appear. The 8th (`:305`) fired the stub's jump-complete callback directly. With the real panel, that assertion is hollow: the real panel closes itself when a jump starts (`SystemPanel.jsx:167-170`), so the panel was gone even with `handleJumpComplete` gutted (prototype, 212 ms into the jump).
- **Options:** 1) real panel, `:305` checks the star deselect in the scene stub; 2) real panel, delete `:305`; 3) keep the stub. A `/paad:rethink` pass found the player can open System Info mid-jump (no jump gate, `QuickAccessButtons.jsx:47-52`) and that the jump's end closes it through `handleJumpComplete`, and that nothing else covers that handler; it added A) open System Info during a held jump and check the jump's end closes it. The user chose A.
- **Claims that failed:** the rethink's claim that only `handleJumpComplete` closes the mid-jump panel held only when no encounter rolls. The first version of A was flaky (about 1 run in 5). Systematic debugging, pinning `Date.now` during "New Game", made it deterministic: on some seeds the jump rolls an inspection, which disables System Info (`QuickAccessButtons.jsx:30`, `:80`). An earlier log said "no encounter" because it read `getOpenEncounter()?.type`, which is one level too shallow. Abandoning the encounter in the test made it pass, but the mutation check then showed it hollow again: `reveal()` switches to the encounter view at the jump's end regardless (`useEncounterOrchestration.js:92-97`, `:210`), and that hides the panel. The final test pins a seed whose jump rolls no encounter and asserts no encounter is open, so a rules change fails loudly instead of going hollow.
- **Surprises during the fix:** two out-of-scope findings went to `docs/backlog.md`: `reveal()` doesn't check the encounter is still open, and App's numeric `ErrorBoundary` keys can collide. Mutation checks: `handleJumpComplete` as a no-op fails `:305` (3 of 3 runs); removing only its deselect or only its `setViewingSystemId` passes, because either closes the panel (the deselect goes through `onSystemDeselected`). Full `make all`: 852 files, 8386 tests pass.
- **Outcome:** partly fixed (slice D2, encounter-buffering), 7b9781f6. LEGACY now has 1 file and 3 targets: `app-endgame-flow`'s `Epilogue`, `PavonisRun` and `PostCreditsStation` stubs.

### F-23 slice D2 — `app-endgame-flow` (3 stubs)

- **Validation:** the 10 tests drive `PavonisRun`, `Epilogue` and `PostCreditsStation` stubs through test ids and stub buttons ("Complete Run", "Cancel Run", "Credits Done", "Open Panel"). The real components reach the same callbacks through their own buttons: PavonisRun's "YES, I'M READY", its "Continue" beats and "Arrive at Delta Pavonis" (or "NOT YET"); Epilogue's "Continue", then "Credits", a 2.8 s fade (`ui-config.js:44-45`), then EndCredits' "Skip credits"; PostCreditsStation's "Return to Title" and its NPC buttons. Its only panel is an NPC dialogue, so "Open Panel" (which opened trade) has no real equivalent.
- **Prototype:** stubs deleted; `completeRun`/`finishCredits` helpers drive the real screens; `Element.prototype.animate` stubbed (jsdom has no Web Animations, as in `end-credits.test.jsx`); fake timers only across the fade. Lookups move from test ids to `#pavonis-run`, the "EPILOGUE" heading and the "… Colony" heading. One assertion target changes: the panel carried through the title screen is Yumi's dialogue ("Close dialogue"), not `#trade-panel`. 10/10 pass, 4 of 4 repeat runs, lint clean; the file's test time rises from about 4 s to about 12 s. Mutation checks on `App.jsx`: Return to Title not closing the panel fails 1; no `markVictory` fails 1; no `enterPostCredits` fails 5; launch not closing the station panel fails 1; Cancel doing nothing fails 2.
- **Options:** apply the prototype as is (lookup rewrites plus the trade→dialogue target) or keep the stubs. A `/paad:rethink` pass checked the proposal first: all seven premises held, and the trade→dialogue swap guards the same `App.jsx` state (`handleOpenPanel`/`handleClosePanel`, 341-349, 431-434). The user chose to apply it.
- **Claims that failed:** "the file's test time rises from about 4 s to about 12 s" was measured standalone. Under `make all` its worst test, "does not carry a post-credits panel back through the title screen", took 17.9 s against the file's 15 s timeout (it passed, probably because the timer fired late on a busy event loop). The patch was said to be in "the session scratchpad"; it was in the repo's git-ignored `scratch/`.
- **Surprises during the fix:** the first `make all` failed: `encounter-buffering`'s jump-complete test (converted in 7b9781f6) timed out at 5 s; it takes 2.5-3 s alone under coverage. Profiling showed the game logic takes ~3 ms; the time is Testing Library's ByRole queries. jsdom loads every CSS module (59 sheets, 1659 rules), each `getComputedStyle` costs ~2 ms, and ByRole calls it for the hidden check and for accessible names (~200 ms per query on the orbit screen). `hidden: true` cut the slowest test only from 9.4 s to 8.1 s. The user chose to raise timeouts here (endgame 30 s, that test 15 s) and put the suite-wide fix in `scratch/TODO.md`.
- **Outcome:** fixed (slice D2, app-endgame-flow), 624b0316. Mutation checks re-run on the committed code: all five caught with the same counts, and Return to Title not closing the panel fails the changed dialogue test itself. 4 of 4 clean runs; `make all` passes (852 files, 8386 tests). LEGACY is empty and F-23 is Fixed.

Guidance for this config:
- Time a converted App-level test under `make all` (or a parallel `--coverage` run), not only standalone, before quoting its cost or approving its timeout.
- When an App-level test times out under load, profile before raising the timeout: here the cost was test-side (ByRole over injected CSS), not app code.

## 2026-12-21 — `2026-12-19-tramp-freighter-architecture-report.md`, branch `ovid/architecture`, commit f5031a90

Batch chosen: F-18, F-19, F-21, F-24 (option 1: all Low impact, by complexity). Baseline `make all` passed: 852 files, 8386 tests, no failures.

Safety net: every flaw had existing coverage, so no tests were written. F-18: the state-validators, structure-rejection, migration, optional-field, round-trip, loader-fuzz and cargo-guard tests (340 cases). F-19: danger-utils plus the caller tests for the three functions with no direct test (`enginePenalty` in combat-odds and inspection-flee-costs; `creditDemandRangeText` in negotiation-empty-hold-text; `unpaidCredits` in inspection-flee-preview and inspection-fine-debt-ui-matches-game). F-21: dialogue-api-narrow, dialogue-picker-choices, storage-dialogue, state-root-read-only, capability-views (52). F-24: game-constants-values (frozen value snapshot), import-resolution, and tsc.

### F-18 — `state-validators.js` mixes five jobs that both runtime and load depend on

- **Options:** 1) split into five modules (defaults, cargo stack rule, structure check, load repairs, migrations) and delete the file; 2) extract only what gameplay imports (defaults and cargo rule), leaving about 1450 lines with three jobs. A re-export barrel was ruled out because it keeps the coupling. The user chose 1.
- **Claims that failed:** none. The report's line citations held (`createDefault*` at 277+, `refuseUnloadableStacks` at 476, `addStateDefaults` at 1162, migrations from 1478; `initialization.js:13-21`, `quest-manager.js:10`). The option's unverified claim that the defaults hold no literal the i18n lock would flag proved true: the lock flagged only `cargo-stack-check` (14), `save-migrations` (6) and `save-structure` (61), so `state-defaults` and `save-repairs` stay locked.
- **Surprises during the fix:** none in the code. Mapping the references between sections showed the migration steps need only `createDefaultMissionState`, and `findStackProblem` uses none of the shared helpers, so the split is acyclic without moving any helper twice. A slicing script with a "no line used twice, no non-blank line left behind" check did the move; only imports, two `export` keywords and module headers are new. Red was the test imports pointing at the new modules (module not found). Test count rose 8386 → 8390, from per-file tests over `src` (net 4 new files). Test diffs are import lines only.
- **Outcome:** fixed, ab57051b. `make all`: 852 files, 8390 tests pass; F-18 safety net 340/340.

### F-19 — `danger-utils.js` mixes several topics in one module

- **Options:** 1) split by topic into `restricted-goods`, `inspection-rules`, `pirate-rules` and `encounter-odds`, move the three strays to `standing.js`, `credits.js` and `features/danger/dangerDisplayUtils.js`, and delete the file; 2) move only the three strays. The user chose 1.
- **Claims that failed:** none. The report's counts held (21 exports, 22 src importers) and `creditDemandRangeText` was at `:289`. Every claimed internal dependency (`:54`, `:71`, `:86`, `:103`, `:118`, `:138`, `:187-188`, `:359`) held, and `formatCredits` does call `t()` (`string-utils.js:81-82`).
- **Surprises during the fix:** one test imported `securityMultiplier as securityLevel`, which the first version of the import rewriter didn't handle. Lint doesn't flag two imports from the same module, so the moves into `standing.js` left two duplicate imports (`dangerDisplayUtils.js`, `mission.js`), merged by hand. The moved `creditDemandRangeText` needed `formatCredits` and `PIRATE_CREDIT_DEMAND_CONFIG` imports, caught by lint. Out of scope: its hard-coded `-` between translated amounts went to `docs/backlog.md`. Test count rose 8390 → 8393 (net 3 new files). Test diffs are import lines only.
- **Outcome:** fixed, 1067375c. `make all`: 852 files, 8393 tests pass; F-19 safety net 100/100.

### F-21 — The dialogue API is a by-name lookup typed as a `Pick` of the whole coordinator

- **Options:** 1) build the API as an annotated object literal of `(...args) => this.name(...args)` lambdas and drop the runtime `DIALOGUE_API` list, keeping the `Pick` (and so the type-only cycle); 2) Option 1 plus an explicit `DialogueApi` interface in `game-state.d.ts` (25 manager-typed, 15 hand-written signatures) to remove the cycle. The user chose 1, and separately authorized deleting the frozen safety-net case "fails when the game is built if the API names a method the game lacks", whose `DIALOGUE_API` no longer exists.
- **Claims that failed:** the report's "42 names" was 40. "No runtime effect" held: `no-import-cycles` builds its graph with `ts.preProcessFile` (`:48`), which skips JSDoc. The option's key claim, that tsc types rest-arg lambdas from the annotation and catches mis-wiring, was prototyped before the options were shown and held.
- **Surprises during the fix:** none. A multi-line JSDoc `Pick<..., | 'a' | 'b'>` parsed fine. Mutation checks after green: deleting `getKarma` from the literal fails tsc (TS2741); wiring `storeCargo` to `retrieveCargo` fails tsc. Test count 8393 → 8392, the deleted case.
- **Outcome:** partly fixed, c6c10aa6. The by-name lookup and its casts are gone; the type-only cycle remains (Option 2 would remove it). `make all`: 852 files, 8392 tests pass; F-21 safety net 51/51.

### F-24 — the most-imported modules are also the most-changed

- **Options:** 1) colocate each `*Capabilities` typedef with its manager, plus a guard test; 2) split `constants.js` by domain; 3) split `game-state.d.ts` (rejected: type-only, 106 importers of churn for readability alone). A re-export barrel was ruled out, as in F-18. The user chose 1 with the guard, then 2.
- **Claims that failed:** none. 26 typedefs, each used by exactly one manager file, as claimed.
- **Surprises during the fix:** `DialogueCapabilities` named `import('./managers/dialogue.js').DialogueApi`, a path relative to the old file; tsc caught it, and it is now the bare `DialogueApi` from the same file. `event-engine.js` had a local alias typedef for its capabilities, now removed. The `capability-interfaces.test.js` ownership assertion now looks for `'State slice ownership'` (the new DEVELOPMENT.md heading) instead of `'STATE SLICE OWNERSHIP'`; that literal change was my call. Test count 8392 → 8393: +3 guard cases, −1 "capabilities.js exists", −1 per-src-file case in `no-class-selectors-in-js` for the deleted file.
- **Outcome:** part 1 of 2, 323a1dca. `make all`: 853 files, 8393 tests pass.
- **Part 2 — constants by domain. Claims that failed:** the plan named a `danger`→`ship` import at `constants.js:1066`; it was a comment naming `SHIP_CONFIG`, so `danger.js` imports nothing. The other two links (`economy`→`game`, `game`→`ship`) held, and the slicing script found them by itself.
- **Part 2 — surprises during the fix:** 358 files were rewritten, not the 355 counted (the value test and the `game-state.d.ts` type positions are counted with them). `no-internal-mocks.test.js` fixtures now name `render-config.js`, because `resolveTarget` checks the file exists. A test comment that called `constants.js` the home of the distance calculation was already stale; it now names `navigation-formulas.js`. With the user's approval, two frozen-test labels that named `constants.js` now name `src/game/constants/`. Test count 8393 → 8400: one `no-class-selectors-in-js` case per src file, 8 new files minus the deleted one.
- **Part 2 — outcome:** fixed, 05e8a6f3. `make all`: 853 files, 8400 tests pass; F-24 safety net (value snapshot, game-constants, import-resolution, no-internal-mocks, lint-locks) 193/193. F-24 is Fixed.

Guidance for this config: none.
- **Review minors:** a fresh review of the four F-24 commits found no Critical or Important issues and four minors, all fixed at the user's request in 1c76d49d: the guard now catches `@import { XCapabilities }` and `import()` wrapped across JSDoc lines (two new cases, red first); `game-coordinator.js` no longer cites `capabilities.js`; the `DEVELOPMENT.md` ownership section no longer repeats the paragraph above it; the status reason now names the `economy`→`game`→`ship` import chain. `make all`: 853 files, 8402 tests pass.

## 2026-12-25 — `2026-12-21-tramp-freighter-architecture-report.md`, branch `ovid/architecture`, commit b75c841f

Batch: every flaw that could reasonably be fixed. The user set this as a goal and asked not to be asked, so no options were shown: each "Options" line gives what the agent chose and what it passed over. The report describes commit 329e865a and 468 commits had landed since, so every flaw was checked against the code first. Baseline `make all` passed: 905 files, 9498 tests, no failures.

Safety net: `production-build-gameplay.test.js` (ac0384a4) is new. The rest is existing coverage: 171 files, 2014 tests, run before the first fix.

### F-1 — Raw state setters stay public with no dev-build gate, next to siblings that have one

- **Options:** gate all eleven and rewire (chosen); delete the facade copies (passed over: tests and the dev panel use them).
- **Claims that failed:** the count of eleven. All eleven were there, but later code reviews found ten more setters with no gate. Line numbers had drifted by about 20.
- **Surprises during the fix:** `dialogue-api-narrow.test.js` required every dialogue API entry to call the coordinator's method of that name, which the gate makes impossible for `setDialogueState` and `updateQuestData`. The test now names their managers as the owners; the assertion is unchanged. This edits a safety-net test, and was the agent's call.
- **Outcome:** fixed, 4ba68fe3, and 7b4fd722, b07a9dbf, and fcf71f99 for the ten found later.

### F-11 — Two capabilities called `updateTime` behave differently

- **Options:** rename Outcome's capability (chosen); give Navigation the wrapped version (passed over: a jump also holds the checks across its location and condition writes).
- **Claims that failed:** none.
- **Surprises during the fix:** one test built the capability object by hand and needed the new name.
- **Outcome:** fixed, 6411659a.

### F-12 — Several capabilities read another manager's slice by raw state path

- **Options:** route each read through its owner, adding a getter where one was missing (chosen).
- **Claims that failed:** "although the owning manager has a getter" was false for `player.factions` and `npcs`, which had none; `getFactions`, `getNpcs`, and `getMarketConditions` are new. The report also missed two reads of `world.marketConditions`.
- **Surprises during the fix:** tsc could no longer infer `tradingManager` and `eventsManager`, which now refer to each other, so both have a type annotation like several of their neighbours.
- **Outcome:** fixed, 6411659a.

### F-15 — A comment says manager start order matters, but it no longer does

- **Options:** none needed.
- **Claims that failed:** the flaw itself: the cited comment is not in the code.
- **Surprises during the fix:** none.
- **Outcome:** fixed (pre-existing): The comment was reworded in 2b261146 and removed in 375587ae, before this session. The three `start()` calls carry no comment about order now.

### F-2 — Double-clicking a cargo row's "Sell all" can sell the next row too

- **Options:** ignore later clicks by `event.detail` (chosen); the one-frame ref guard InfoBrokerPanel uses (passed over: a real double-click is far longer than a frame, so it would not help here).
- **Claims that failed:** "InfoBrokerPanel has such a guard" is true, but that guard lasts one animation frame, and would not have fixed this.
- **Surprises during the fix:** `FenceButton` also draws "Fence 5", which must take repeated clicks, so the guard is on its caller. The code review then found that Sell 1 and Fence 5 could still act on the next row, and the trade panel then tracked whether a run of clicks had removed one. The next review found that buttons of different kinds still didn't share a guard. Measuring in real browsers then showed that Safari's and Firefox's engines report `event.detail` as 1 for every tap, so the chosen option never stopped a double-tap.
- **Outcome:** fixed, d913f9d5, 101df839, 1539fbe0, 2236a760, 11b6b995, 4b27dd60, 8ea40847, 6e87a035, e68e7556, 839c284d, and c48bc022. The guard now follows runs of clicks by count, or by time and place, and judges each click against the start of its run: which buttons were there, and what each acted on. A second click that lands on another button because the first changed the screen is dropped for the whole app; the guards on named buttons cover the exceptions.

### F-17 — Six events with payloads are missing from the typed payload map

- **Options:** add the six entries (chosen).
- **Claims that failed:** none.
- **Surprises during the fix:** none. `CONDITION_WARNING` still has no subscriber; that is already in `docs/backlog.md`.
- **Outcome:** fixed, ca2e9242.

### F-18 — MissionManager announces a credits change that is not its to announce

- **Options:** delete the second emit (chosen).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed, ca2e9242.

### F-21 — Lint lets the literal 100 through, so bounds that have names are written as literals

- **Options:** name the bounds and lock them with lint (chosen); drop `100` from the allowed numbers (passed over: it would flag every percent conversion).
- **Claims that failed:** "three places" was low: the dev panel, the outcome panel, the achievements list, the jump check, and three faction-reputation formulas had the same literal.
- **Surprises during the fix:** the frozen constants fixture gained the new bounds.
- **Outcome:** fixed, ca2e9242. The dev panel's input limits were missed, and were fixed after the code review.

### F-22 — A misspelled faction in authored dialogue hides a choice without any error

- **Options:** type the names and throw (chosen); check faction names when the dialogue trees load (passed over: conditions are functions, so a loader can't see the names).
- **Claims that failed:** none.
- **Surprises during the fix:** the test that required the warning and `false` now requires the throw, because that behaviour was the flaw.
- **Outcome:** fixed, 9a9cad8a.

### F-23 — `validateNPCDefinition` is called only by tests, and its `@internal` tag hides that from knip

- **Options:** delete it (chosen); move it into a test helper, as the backlog suggested (passed over: tsc checks the same fields, and more).
- **Claims that failed:** the claim that its doc says it prevents runtime errors was out of date; that text had already gone.
- **Surprises during the fix:** ten test cases that only called the validator went with it, and so did the backlog entry about it.
- **Outcome:** fixed, 9a9cad8a.

### F-4 — The danger panels build cost bundles and fine sums from config themselves

- **Options:** shared rule functions read by both sides (chosen, as `bribeFailureCredits` already did); a `game.previewOutcome(choice)` on each manager (passed over: a rolled choice has two results, so every resolver would need splitting first).
- **Claims that failed:** the demand-percent fallback was cited at `negotiation.js:231, 275`; it had moved to `:222` and `:264`.
- **Surprises during the fix:** `previewTakenCosts` ignores `cargoLoss`, so a whole bundle can be passed to it. The panels still read config to print a single price, such as the bribe's, which is not a sum.
- **Outcome:** fixed, 69b1d4c9. The costs of answering a distress call and of calling for help were missed, and were shared after the code review.

### F-5 — "Sum of stack quantities" is written out in about eight places

- **Options:** rename the shared helper and use it everywhere (chosen, because the old name was wrong for stored, hidden, and filtered stacks); keep the name (passed over for that reason).
- **Claims that failed:** "about eight places" was low; there were twelve.
- **Surprises during the fix:** none. Test edits follow the rename only.
- **Outcome:** fixed, 69b1d4c9. Two places that added cargo and passengers themselves were missed, and use `holdUsed` since the code review.

### F-6 — Load repairs are split between `restoreState` and `save-repairs.js`

- **Options:** move it as its own step (chosen); fold it into `addStateDefaults` (passed over: that runs after `checkSave`, which refuses the nulls).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed, 69b1d4c9.

### F-20 — The outcome display keeps its own copy of the pirate choice routing, and its penalty text ignores clamping

- **Options:** share the table (chosen).
- **Claims that failed:** "when the chance is already near 0 the real drop is smaller": this can't happen. The lowest odds the game can produce are a distress call against a Dangerous crew at the worst karma, 0.3 − 0.2 − 0.05 = 0.05, so the clamp at 0 never applies. The report's `GameCoordinator` in the comment was also already corrected.
- **Surprises during the fix:** none.
- **Outcome:** fixed, 69b1d4c9.

### F-14 — Each panel must know which event list keeps each getter fresh, and nothing checks the panel side

- **Options:** check the source text against the lists the test already holds (chosen); wrap every getter in a hook that subscribes by itself (passed over: a large change for a flaw with no stale display).
- **Claims that failed:** none.
- **Surprises during the fix:** `setFlag` still emits nothing. The test already lists narrative flags as state with no event, because they are never set while a station panel is open.
- **Outcome:** fixed, 7950f2bd.

### F-3 — "Not docked" and refused outcomes come back in several shapes

- **Options:** one success value and an honest type (chosen); refusals from all four exceptions (passed over: a getter of a quantity or a list would change its return type for a case no caller reaches).
- **Claims that failed:** none.
- **Surprises during the fix:** `reasonKey` can't be required on `RefusedOutcome`: `reasonOf` passes on a reason whose key may be absent from the validator's declared type. One existing assertion in `ship-manager.test.js` changed from `''` to null, because that value was the flaw.
- **Outcome:** fixed, 63aa5d36.

### F-9 — `string-utils.js` is a grab-bag that says it serves UI components, but managers import it

- **Options:** move the two that don't belong (chosen); one file per kind of value (passed over: it would touch about 60 imports to separate six short formatters).
- **Claims that failed:** the header no longer says it serves UI components; that was corrected before this session.
- **Surprises during the fix:** none.
- **Outcome:** fixed, 63aa5d36.

### F-13 — A type-only cycle between DialogueManager and GameCoordinator, which the cycle test cannot see

- **Options:** type it from the managers (chosen); make the cycle test read every JSDoc `import()` (passed over: type-only cycles also exist between other modules, where they do no harm, such as a data file naming the type of the engine that reads it).
- **Claims that failed:** none.
- **Surprises during the fix:** four type-only cycles remain outside the coordinator: i18n with config, ship with event-system, economic-events with game-events, and the sound engine with its recipes. The dialogue data and engine also refer to each other's types.
- **Outcome:** fixed, 63aa5d36.

### F-7 — The generic quest engine holds Tanaka-only rules and HUD text

- **Options:** a manager of its own (chosen); plain functions taking the coordinator (passed over: managers get capabilities, not the game).
- **Claims that failed:** line numbers only.
- **Surprises during the fix:** none. Test edits change the manager a call goes to, and an import path.
- **Outcome:** fixed, ebf69516.

### F-8 — NPCManager also runs loans, cargo storage and one NPC's gift; DebtManager builds its own missions

- **Options:** one manager for all three favors (chosen, because loans and storage share a cooldown and a check); one manager each (passed over for that reason); moving `generateFavorMission` as well (chosen in the end; first left, because it fills in one of Cole's fixed templates, while the generator rolls board jobs).
- **Claims that failed:** none.
- **Surprises during the fix:** the move broke loan defaults at first: a capability returns a read-only view, so finding the tier by identity failed. Existing tests caught it, and the lookup now goes by id.
- **Outcome:** fixed, ebf69516 and 756936d2. The second commit moved `generateFavorMission` as well, which was first left in DebtManager.

### F-10 — Text produced by the game layer depends on the module-global i18n locale

- **Options:** leave it (chosen); pass a translator to each manager.
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** won't fix: the code follows the i18n design, which has one active language. This is the agent's call, not the developer's.

### F-16 — `game-state.d.ts` is imported widely and changes often

- **Options:** leave it (chosen); split by domain.
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** won't fix. The developer was already offered this split under F-24 of the previous report, and it was rejected.

### F-19 — Nothing is undone when an action throws partway, and the scheduled save keeps the half-done state

- **Options:** snapshot and restore (chosen in the end, for jumps, patches, encounter choices, and story choices); leave it (chosen at first); hold the save when an action throws (this only delays the write until the next save).
- **Claims that failed:** none.
- **Surprises during the fix:** the first commit also reopened an encounter that throws; two existing tests caught it, and the second commit fixed it.
- **Outcome:** fixed, 952e31c8 and 93b4bc78, and 78bb7adf, which closes a story whose choice throws. It was first skipped on the claim that events already sent could not be taken back. That was wrong: `restoreState` already re-sends every state event after a failed load, and the new guard does the same.

Guidance for this config:

- When code moves to another manager, compare table entries by id. A capability returns a read-only view, so an identity check that worked inside the owner fails without an error (F-8).
- When a flaw says that nothing checks something, write the check before the fix. For F-14 it found a second file the report did not name.

Also in this batch: 0a685be2 makes the load check cover the entries of saved events and market conditions.

## 2026-12-26 — `2026-12-26-tramp-freighter-architecture-report.md`, branch `ovid/architecture-2026-12-26`, commit e77e4498

Batch: F-1, F-2, F-3, F-5, and one from the local security file. The safety net came first: `tests/unit/loaded-save-plays-on.test.js`, and cases added to `repair-all.test.js` and `failed-action-undone.test.js`.

### F-1 — A Cole passenger job from an older save crashes the game when the player docks at its destination

- **Options:** fill in the passenger at load (recommended at first), a migration to save version 8.0.0, or let the payment code accept the job. The user ran `/rethink`, which added refusing the save at load (chosen).
- **Claims that failed:** "saves made between 83881cb5 and b389a1a4 can hold a `cole_passenger` job" is false: `checkCheckpoint` made the favor and its callers dropped it (`debt.js:427`, `game-coordinator.js:305`, and `events.js:136` at b389a1a4^). All three first options rested on it. They were checked for how they behave, and never for whether the flaw could be reached.
- **Surprises during the fix:** none. The full suite in two shards took as long as in one run, because Vitest already uses the cores.
- **Outcome:** fixed, by the commit that adds this entry. Impact corrected to Low in the report.

### F-2 — Reloading during an encounter can put a low-fuel story on top of it

- **Options:** no story check while an encounter is open (recommended, chosen); no story check during any load (passed over: it also delays warnings when no encounter is open); hold the checks in the load only when an encounter is open (passed over: it protects only loads).
- **Claims that failed:** mine, that the story "still showed at the next dock". The probe counted any story there. The station's own story came first at that dock in all 80 cases; the low-fuel one shows at a later check.
- **Surprises during the fix:** the test's first version failed for the same reason, which is how the claim was caught.
- **Outcome:** fixed, by the commit that adds this entry. The backlog entry about a failed load re-running the time trigger stays open.

### F-3 — Repair All can cost ₡1 more than Full repair for the same damage

- **Options:** `ceilCredits` for Repair All and the four other charges that used bare `Math.ceil` (recommended, chosen); Repair All only.
- **Claims that failed:** none. The four other charges were measured and never overcharge at today's rates and prices, so those edits change no price.
- **Surprises during the fix:** none.
- **Outcome:** fixed, by the commit that adds this entry.

### F-5 — A story whose choice throws comes back at every dock

- **Options:** skip the story until the next load (recommended, chosen); record it as seen in the save (passed over: it could lose `tanaka_intro`, and so the ending, for good, and it misses stories with no cooldown); leave it.
- **Claims that failed:** none.
- **Surprises during the fix:** a story that fires at a dock is a read-only view, so the test had to take the choice from the shown step. Its first red run failed in the setup and proved nothing, so red was redone.
- **Outcome:** fixed, by the commit that adds this entry.

### One flaw from the local security file

- **Outcome:** fixed. Its options, claims, and commit are in that file, which is not committed.

Guidance for this config:

- Before writing options, show that the flaw can be reached in play, and not only with a save edited by hand. F-1 could not be, and three options were offered for it.
- When a probe checks that something is shown, compare its id. "Some story showed" was reported as "the story showed" (F-2).
- After a red run, read the assertion message. F-5's first red failed in the test's setup.
- Splitting the Vitest suite into shards on this machine saves no time (138 s and 140 s, against 128 s whole). `make all`'s other checks can run beside the coverage run.

## 2026-12-30 — `2026-12-30-tramp-freighter-architecture-report.md`, branch `ovid/architecture`, commit 582e7d3e

Batch: every open flaw. The user set the session to run without questions, so the agent chose each option; "chosen" below never means that the user chose. The safety net came first (832dd9a4): `notification-timing.test.jsx`, `npc-loan-conversation.test.js`, and cases in `active-missions-abandon.test.jsx`.

### F-1 — The Job Failed notice always says 30 days, however late it is read

- **Options:** pass the station to `getBoardBanDaysRemaining` (chosen); store the lift day on each notice (passed over: a second copy of `boardBans`).
- **Claims that failed:** none.
- **Surprises during the fix:** the notice tests set no ban, so their fixtures now record one, as failing a job does.
- **Outcome:** fixed. The notice asks the game for the days left at the station that closed its board, so it always agrees with the job board, and says nothing about a ban that is over.

### F-2 — One roll decides all three breakdowns, so damage to one system hides another's failure

- **Options:** one draw per failing system from the same generator (chosen); one roll over a combined chance table (passed over: a second place that restates the odds).
- **Claims that failed:** none.
- **Surprises during the fix:** the property test pinned the shared roll, so its case for all three systems was replaced by measured odds for every combination. A lucky near miss saved open under the old odds, on a ship with several worn systems, re-rolls differently and may refuse its only button; that needs a save made mid-encounter across the update, and was left.
- **Outcome:** fixed. Each jump draws a separate roll for every system below its threshold and stops at the first that fails, so each has the chance `FAILURE_CONFIG` gives it. A ship neglected all round now breaks down on about 27% of jumps instead of 15%. A ship with one worn system rolls exactly as before.

### F-5 — The life support failure card doesn't mention the 5 points it costs

- **Options:** a shared cost function and a line on the card (chosen); text without a number (passed over: the hull card shows its number).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. The card has an Immediate Effects line with what the failure takes, in all eight languages. The card and the resolver read the cost from one `lifeSupportEmergencyCosts` in `encounter-costs.js`, as the other failures do.

### F-9 — Severity colors are copied, and some of the CSS copies can never apply

- **Options:** keep one mechanism per value and draw every color from the tokens (chosen); one shared CSS module of severity classes (passed over: `dangerous` is one color for a crew and another for a zone).
- **Claims that failed:** the report named two panels with dead rules. There were four: the inspection and warning dialogs' stylesheets also set a color that an inline style overrode, though with the same value.
- **Surprises during the fix:** none.
- **Outcome:** fixed. The danger panels name design tokens from `css/variables.css`, in their components and, since the code review of the branch, in their stylesheets too. A test checks both, and allows only shades of black and white. The rules that an inline style always overrode are gone, the warning dialog's zone color now comes from its stylesheet alone, and the distress palette is out of the game constants. No color on screen changed.

### F-16 — The translation layer imports UI configuration, so game code depends on the UI indirectly

- **Options:** a config module in `src/i18n` with a lint lock (chosen); moving the constant to `src/game/constants` (passed over: the text layer would then depend on the game that depends on it).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. The language timeout is in `src/i18n/i18n-config.js`, and lint now stops `src/i18n` from importing the UI or the game. The stall check itself moved to `src/download.js`, below every layer, for F-3 to use.

### F-3 — A stalled 3D station download leaves the station's picture blank

- **Options:** a timeout on each download (chosen); one on the whole start (passed over: compiling pauses in a hidden tab, so it would give up on a good model).
- **Claims that failed:** none.
- **Surprises during the fix:** a stalled picture hung in the same way, not only for the model the report names.
- **Outcome:** fixed. The model, its pictures, and the renderer each count as failed after 20 seconds, which brings the painting back and logs why. They share the language loader's check, `rejectIfStalled`.

### F-4 — Three places break the logging policy

- **Options:** log where the failure is handled (chosen); log where it is found and stay quiet later (passed over: a failed download is only known to `giveUp`).
- **Claims that failed:** none.
- **Surprises during the fix:** sound had been failing silently in 16 tests, because jsdom has no Web Audio. `tests/setup.js` now stands in for it.
- **Outcome:** fixed. Sound failures and failed language switches now warn in every build, with the error. A 3D frame that throws or a rejected shader is logged once, by `giveUp`, with its cause and the driver's reason.

### F-6 — A crash in the rescue screen or the docked screen offers only Reload, which shows the same screen again

- **Options:** a boundary around each, whose Close leaves the screen (chosen); clearing the saved state on a crash (passed over: it would throw away the rescue).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. Closing a crashed station undocks (or, after the credits, returns to the title). Closing a crashed loss screen docks the rescued captain, or returns a dead one to the title.

### F-7 — The star map says nothing when the browser drops its graphics context

- **Options:** listen on the canvas and count time in the frame loop (chosen); fail at once, as the 3D station does (passed over: Three.js recovers a restored context by itself).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. A map on screen that stays without its graphics context for five seconds shows the error message, whose Close leaves the game playable without the map. A context the browser restores in that time carries on as before.

### F-8 — Loading a game doesn't cancel the save already scheduled

- **Options:** write the pending change first (chosen); drop it (passed over: the report's scenario is that change being lost).
- **Claims that failed:** none.
- **Surprises during the fix:** one test puts a save in storage by hand over an unsaved game. It now saves first.
- **Outcome:** fixed. `loadGame` writes any unsaved change before it reads the save, so Continue brings back the latest state. The code review of the branch found that a failed write still lost the change; `loadGame` now keeps the game being played then.

### F-10 — ShipLossManager restates DebtManager's rule for a missed check-in

- **Options:** one shared rule (chosen); passing the check-in's result through the time tick (passed over: every caller of the tick would carry it).
- **Claims that failed:** the report found two copies of the rule; there were three.
- **Surprises during the fix:** none.
- **Outcome:** fixed. One `paidSinceCheckpoint` in `debt.js` decides whether a check-in counts as missed. The check-in, the finance panel's preview, and the rescue bill all call it.

### F-12 — The general `DoubleClickGuard` lives in the danger feature and is missing from the docs

- **Options:** move it (chosen); leave it and only document it (passed over: the code viewer imported from the danger feature).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. `DoubleClickGuard` is in `src/components/`, and `DEVELOPMENT.md` says when a screen needs it.

### F-15 — A purchase joins a cargo stack without checking whether it belongs to a job

- **Options:** one shared rule (chosen); adding the missing check to the purchase (passed over: three copies would remain).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. One `sameStack` in `cargo-space.js` decides whether units may join a stack. Purchases, moves between holds, and salvage all use it, so none can join a job's cargo.

### F-19 — The `giveArrivalGift` comment names the wrong manager

- **Options:** none.
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. The comment names `NPCFavorsManager`.

### F-20 — The save-format comment gives half the recipe for a new field

- **Options:** none.
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. The comment asks for a check and a load default, and names `OPTIONAL_SAVE_FIELDS`.

### F-21 — The React types used by the type check are not a declared dependency

- **Options:** none.
- **Claims that failed:** none.
- **Surprises during the fix:** npm moved `@types/react` from 18.3.27 to 18.3.33. The type check passes.
- **Outcome:** fixed. `@types/react` and `@types/react-dom` are declared in devDependencies.

### F-13 — No test confirms abandoning a job, or pauses, resumes, or dismisses a notice

- **Options:** none.
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. Tests now cover confirming and canceling an abandoned job, and a notice's pause, resume, and dismissal: `active-missions-abandon.test.jsx` and `notification-timing.test.jsx`.

### F-22 — `useClickOutside` names nine parts of the app it must ignore

- **Options:** one marker attribute (chosen); marking them all `data-panel` (passed over: Escape would stop closing the panel beside them).
- **Claims that failed:** none.
- **Surprises during the fix:** Escape still names the settings menu, which is a panel for a click but must not stop Escape.
- **Outcome:** fixed. Whatever works beside a panel says so with `data-beside-panels`, and the hook names no part of the app for clicks. Tests click the real HUD, phone HUD, tutorial, settings menu, and notices.

### F-11 — App-wide settings live in the star map's controls, with separate desktop and phone markup

- **Options:** one list for both menus (chosen); moving the app-wide settings out of the navigation feature (passed over: they share the menu's button, popover, and layout on both screens, so the move would split one menu across two features).
- **Claims that failed:** none.
- **Surprises during the fix:** the phone menu now lists Boundary and Regions first, as the desktop one does.
- **Outcome:** fixed. Both menus draw their switches from one list in `CameraControls`, which holds each one's label, state, and handler. A new switch is one entry. The app-wide settings stay in the map's controls, which already work without a map.

### F-14 — The loan conversation is copied into seven dialogue files

- **Options:** a builder like the one for storage (chosen); also sharing the greeting's loan reminder (passed over: the lenders' message keys and parameters differ, so it would need new messages in eight languages for no change in play).
- **Claims that failed:** none.
- **Surprises during the fix:** the seven copies were compared by script before they were replaced, and had the same structure.
- **Outcome:** fixed. `buildLoanDialogue` in `loan-dialogue.js` holds the loan's conversation, and each lender's file supplies only its lines and flags. Standing is checked by `canRequestFavor` alone.

### F-18 — Nothing reads some stored data, or one capability

- **Options:** remove what can be worked out again, keep the dates (chosen); remove the dates too (passed over: a later feature could not get them back, and the loader requires `lastInteraction`).
- **Claims that failed:** none.
- **Surprises during the fix:** an old save that still holds the two rates loads, and nothing reads them.
- **Outcome:** fixed. Gone: `unlockConditions`, `dialogueNode`, `victoryStage`, the two finance rates, and `QuestManager`'s `getCurrentSystem`. `startedDay` and `lastInteraction` stay, and their types say why: they record dates that nothing else in the save holds.

### F-17 — `App.jsx` keeps gaining responsibilities

- **Options:** move out what isn't about which screen shows (chosen); also move panel state to a hook (passed over: every handler left in `App.jsx` reads and writes it, so the hook would be `App.jsx` under another name).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** fixed. Notices (`useGameNotices`), focus, title, and language (`usePageForView`), and the choice of encounter panel (`EncounterScreen`) moved out. `App.jsx` went from 878 lines to 681, and its effects from 9 to 3. What is left is one job, deciding which screen, panel, and overlay shows, and it still holds 14 `useState` calls for that. Panels are still reset by hand in `resetPanels`.

### F-23 — Four managers have wide capability lists

- **Options:** split the managers by step (passed over); group capabilities into bundles (passed over: it hides the breadth without reducing it).
- **Claims that failed:** none.
- **Surprises during the fix:** none.
- **Outcome:** won't fix. Checked by script: all 108 capabilities in the four lists are used, so none can be dropped. The lists are wide because a jump, a job, or an encounter touches fuel, credits, time, cargo, and standing. Splitting a manager would pass the same capabilities through one more layer, and the type check already catches a missing one.

### Security flaws

- S:F-1 fixed and S:F-2 partly fixed. Options, claims, and reasons are in the ignored file under `paad/security/`.

### End of session

- Every option above was chosen by the agent under the user's goal, without asking. The user approved none of them.
- Each flaw's commit is in the report's Status commit field.
- **Mistake:** a62b4246 (F-14) was committed with six tests failing, one of them from 9d994bed (F-22), because the command that ran the tests didn't stop when they failed. cbd9bf43 fixed them. Four of the six were fakes that offered a loan at any standing.
- `make all` passed at the end, on the updated development packages. Nothing was checked in a browser.

Guidance for this config:
- Commit only in a command that stops when a test fails.
- After changing what a condition reads, run every test that calls it with a made-up context.

## 2026-12-30 — `2026-12-30-22-17-32-tramp-freighter-architecture-report.md`, branch `ovid/architecture`, commit 9c446959

Batch: F-1, the report's only flaw. Run in the session that wrote the report, at the user's request. The safety net came first (67f9c96a): `engine-repair-outcomes.test.js`.

### F-1 — A failed engine repair does exactly what a successful one does

- **Options:** a failure costs days adrift, and a Jury-Rig always takes a day (chosen by the user); the breakdown stays open until a repair works (passed over: the roll is seeded by day and system, so it needs a saved attempt count); only correct the text (passed over: the chances would still decide nothing).
- **Claims that failed:** none.
- **Surprises during the fix:** a property test pinned a successful Jury-Rig at no days, and `encounter-preview-taken.test.jsx` quoted the old card lines; both were updated to the chosen rule. The two failure lines became the same sentence, so they share one message.
- **Outcome:** fixed in 2d604739. `npm run balance` met all its bands.

### End of session

- Every part of `make all` passed, run as separate commands. Nothing was checked in a browser.

Guidance for this config:
- Don't run ESLint while Vitest starts: it can crash on Vitest's temporary config file.

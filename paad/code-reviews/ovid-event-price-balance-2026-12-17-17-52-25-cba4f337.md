# Agentic Code Review: ovid/event-price-balance

* **Date:** 2026-12-17 17:52:25
* **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
* **PAAD version:** 2.1.0
* **Branch:** ovid/event-price-balance -> main
* **Commit:** cba4f33780dacd36e05738639672b68b6dab5783
* **Files changed:** 51 | **Lines changed:** +760 / -223
* **Diff size category:** Large

## Executive Summary

The branch does what its commit messages say, and nothing here is critical. Two bugs are worth fixing before merging: a Cole favor can be aimed at the system you are arriving in, so it is never offered but can still be penalised (I1), and Escape on the last Job Complete window collects the payment but also undocks the ship (I2). Both were reproduced on the real code and have small fixes that worked in a scratch copy. Of the 13 suggestions, most are labels, comments and docs that the new behaviour made out of date.

## Critical Issues

None found.

## Important Issues

### [I1] Cole can aim a favor at the system you are arriving in, then penalise you for an offer you never saw
- **File:** `src/game/state/managers/debt.js:544-545` (`retargetPendingFavor`)
- **Bug:** `executeJump` advances time before it changes location. A checkpoint that falls due during a jump from A to D therefore picks the favor from A, and D is a valid pick. On docking at D, `retargetPendingFavor` returns early because the destination is the current system, and `favorRefusal` hides the offer. If the next checkpoint arrives before the player docks somewhere else, `settlePendingFavor` treats the offer as ignored.
- **Impact:** At critical heat the penalty is -5 Cole reputation and +15 heat; at high heat, -2 and +5. The gap existed on `main`, but the new pick favours nearby systems, so it is now hit about four times as often. The more common effect is milder: the offer waits for one more dock. The figures below come from a random walk with the real `GameCoordinator` (25 seeds, 3,000 jumps, a dock after every jump, heat held constant), so they aren't a measured player rate.

  | Heat | Build | Favors | Aimed at the arrival system | Penalised, never offered |
  |---|---|---|---|---|
  | Critical | `main` | 1,720 | 32 (1.9%) | 15 (0.9%) |
  | Critical | this branch | 1,720 | 150 (8.7%) | 64 (3.7%) |
  | High | `main` | 891 | 19 | 0 |
  | High | this branch | 893 | 84 | 3 |

- **Suggested fix:** Delete the comment and early return at lines 544-545. `favorDestinations` never contains the current system, so the code below re-picks and the offer shows at that dock. In a scratch copy, no favor was penalised unseen at either heat level.
  - One test pins the old behaviour and must be rewritten: `tests/unit/cole-favor-offer.test.js:50`, "holds the offer while docked at the job destination". It should expect the offer, with a destination other than the current system.
  - Update the docblock at `debt.js:530-534`, and lines 32 and 163 of `docs/plans/2026-12-01-cole-favors-and-tier-6-art-design.md`, which document the old rule.
  - Keep the `favorAtDestination` check in `favorRefusal`. It still gates `acceptFavor` for any other caller, and `cole-favor-offer.test.js:56` tests it.
- **Confidence:** High
- **Found by:** Logic & Correctness, Spec Compliance (`claude-opus-5-5`)

### [I2] Escape on the last Job Complete window collects the payment and also undocks the ship
- **File:** `src/features/missions/MissionCompleteNotifier.jsx:87`; the cause is in `src/components/Modal.jsx:54-61` and `src/hooks/useClickOutside.js`, used by `src/features/station/StationMenu.jsx:43`
- **Bug:** `Modal` and `StationMenu` both listen for `keydown` on `document`. On a fresh dock, the modal's listener runs first and closes the window. React removes the overlay before the next listener runs, so `StationMenu` finds no `[data-modal-overlay]` and undocks.
- **Impact:** With one finished job, a single Escape pays the job and puts the player back in orbit. Redocking is free, so nothing is lost, but it happens on every fresh dock and commit 3d87edde makes Escape a supported way to collect. On `main`, Escape also undocked, with the job left active; this branch puts the collect action on that path. With two finished jobs, the player stays docked.
- **Suggested fix:** In `Modal.jsx`, let the top modal consume the key, in the existing listener:

  ```js
  if (event.key === 'Escape' && isTopFocusTrap(dialogRef)) {
    event.stopImmediatePropagation();
    onClose();
  }
  ```

  - It must be `stopImmediatePropagation`: `stopPropagation` doesn't stop other listeners on the same node. Don't move the listener to the capture phase, where it would run before key handlers inside a modal, such as `CustomSelect`'s.
  - In a scratch copy, the player stays docked and is paid; 86 test files (533 tests) covering integration, modals, focus traps and panel Escape passed.
  - For the regression test, spy on a `document` keydown listener added after the modal opens, and assert that Escape never reaches it. A test that renders `StationMenu` would pass by accident, because jsdom's `fireEvent` doesn't run microtasks between listeners.
- **Confidence:** High
- **Found by:** Logic & Correctness, Concurrency & State (`claude-opus-5-5`)

## Suggestions

All found by `claude-opus-5-5`.

- **[S1]** `src/features/missions/MissionCompleteNotifier.jsx:87`: double-clicking Dock can land the second click on the backdrop, which collects a job without its summary ever being shown. On `main` the same click left the job active. No credits are lost. **Fix:** in `Modal.jsx`, close on a backdrop click only when `e.detail < 2` (not tested; check it with a real mouse), or show a toast for each claim. High. Concurrency & State.
- **[S2]** `src/game/game-trading.js:87-93`, `calculatePrice`: the comment says goods bought at an event can't be sold back to it for a profit. They can once the player's own sales have lowered the price: electronics at Alpha Centauri sell at 586, buy back at 478 and sell again at 586. This is new on the branch but low impact: it needs a long event, ordinary markets allow the same loop, and importing from Sol pays more. **Fix:** correct the comment and leave the mechanic alone, e.g. "Capped at 1 so buying can't push the price above the event price. Goods sold here can still be bought back cheaper, as at any market." Medium. Error Handling & Edge Cases, Concurrency & State.
- **[S3]** `src/i18n/locales/fr/achievements.js:36`, `achievements.stats.inspectionsFled`: « Contrôles esquivés » means "inspections dodged", but failed escapes now count too. **Fix:** name the attempt, e.g. « Fuites devant la douane ». Leave the counter in `inspection.js:136` alone: it counts attempts, like the bribe counter, and two tests expect that. Medium. Logic & Correctness, Error Handling & Edge Cases, Contract & Integration, Spec Compliance.
- **[S4]** `src/features/danger/InspectionPanel.jsx:531-540`: the Flee card shows -15 authority reputation, but a failed escape with restricted goods costs -25, or -45 if hidden cargo is also found. The Failure line mentions only Cooperate's fines and confiscation. **Fix:** in both languages, say "with Cooperate's fines, confiscation and reputation losses" (« avec les amendes, confiscations et pertes de réputation de « Coopérer » »). The bribe line has the same older gap; fix both together, and update the wording in `inspection-flee-preview.test.jsx:89` and `inspection-cooperate-preview.test.jsx:196`. Medium. Contract & Integration, Spec Compliance.
- **[S5]** `src/game/state/managers/inspection.js:87-97`; label at `src/i18n/locales/en/game-ship.js:109-110`: Expanded Hold and Efficient Drive now also cut the chance of escaping customs by 10 points each, but their effect label still says "Evasive maneuvers chance", the pirate-combat option. **Fix:** e.g. "Chance to outrun pirates or customs: {value}%", and update the comment at `src/game/constants.js:194`. The French label is already generic. Medium. Contract & Integration.
- **[S6]** `tests/unit/cole-first-payment-hint.test.js:31`: the stub still passes `starData`, which the branch removed from `DebtCapabilities`. **Fix:** delete the line. Medium. Contract & Integration.
- **[S7]** `notes/uat.md:53`: the notes say Flee keeps the cargo, but now it does so only if the escape succeeds. The roll is seeded, so reloading gives the same result. **Fix:** "Flee keeps the cargo only if the escape succeeds (60% base); a failed one costs ₡15,000 plus the full inspection. Keep a copy of the save first." High. Contract & Integration, Spec Compliance.
- **[S8]** `docs/backlog.md:107-120`: "No restricted-cargo warning for jumps to safe systems" is still listed, but cba4f337 built the lighter notice it asks for. **Fix:** narrow it to what is still open: hidden-compartment cargo isn't listed in the system panel or the Jump Warning. High. Spec Compliance.
- **[S9]** `notes/danger-system-manual-testing-plan.md:137-139`, `:394`, `:516`: the test plan expects patrol combat after Flee, citing requirement 5.9, which this branch rewrote. **Fix:** "5 fuel, 5% hull, -15 authority, 60% base chance; failure adds a ₡15,000 fine and the full inspection." High. Spec Compliance.
- **[S10]** `uat/uat-retirement.md:110-112`: the script quotes Tanaka's "Bring supplies", which d4fbad45 removed. **Fix:** quote the new line, and ask the tester to check that it names the goods, the amount and the wait. High. Spec Compliance.
- **[S11]** `docs/new-images.md:496`, `:498`: the table maps every `flee` to `inspection_flee`, but a failed one now shows `inspection_fined`. **Fix:** line 496, "`cooperate` with `costs.isFine`; `bribe` or `flee` failure"; line 498, "`flee` success". Medium. Spec Compliance.
- **[S12]** `src/game/state/managers/inspection.js:152-153`, `resolveInspectionCooperate`: the JSDoc says `cooperated` is false after a failed bribe; a failed escape now does the same. **Fix:** "follows a failed bribe or escape". Medium. Spec Compliance.
- **[S13]** `.kiro/specs/danger-system/requirements.md:83`, and `design.md:324` and `:524`: the spec says Efficient Drive adds 10% to fleeing, but the code subtracts 10% on purpose (`src/game/constants.js:255`). The error is older than the branch, but the new requirement 5.9 now relies on it for customs. **Fix:** change the three lines to -10%. The test plan in S9 repeats the error at lines 49, 79 and 485. Medium. Spec Compliance.

## Review Metadata

- **Agents dispatched:** Large diff, so each lens ran as two instances (A: game logic, B: UI and text), plus one language reviewer (13 dispatches).
  - Logic & Correctness: findings (3: A 2, B 1)
  - Error Handling & Edge Cases: findings (2: A 2, B 0)
  - Contract & Integration: findings (5: A 3, B 2)
  - Concurrency & State: findings (3: A 1, B 2)
  - Security: findings (0: A 0, B 0)
  - Spec Compliance: findings (13: A 8, B 5)
  - Language (fr): findings (1). It read the entries this diff changed.
- **Partitioning:**
  - A: `src/game`, `.kiro/specs/danger-system`, `docs/backlog.md` and their tests.
  - B: `src/features`, `src/hooks`, `src/i18n/locales` and their tests.
- **Scope ruling:** the user asked for everything on this branch to be treated as in scope, so reviewers were told not to raise out-of-scope additions.
- **Scope:** 51 changed files, plus 44 adjacent files that use the changed functions, constants or events:
  - `src/features/achievements`: `StatsSection.jsx`
  - `src/features/cargo`: `CargoManifestPanel.jsx`
  - `src/features/danger`: `CombatPanel.jsx`, `DangerWarningDialog.jsx`, `DistressCallPanel.jsx`, `MechanicalFailurePanel.jsx`, `NegotiationPanel.jsx`, `OutcomePanel.jsx`, `PirateEncounterPanel.jsx`
  - `src/features/dev-admin`: `DevAdminPanel.jsx`
  - `src/features/dialogue`: `DialoguePanel.jsx`
  - `src/features/finance`: `FinancePanel.jsx`
  - `src/features/hud`: `ActiveMissions.jsx`, `ShipStatus.jsx`
  - `src/features/info-broker`: `InfoBrokerPanel.jsx`
  - `src/features/missions`: `MissionBoardPanel.jsx`
  - `src/features/refuel`: `RefuelPanel.jsx`
  - `src/features/repair`: `RepairPanel.jsx`
  - `src/features/ship-status`: `ShipStatusPanel.jsx`
  - `src/features/station`: `StationMenu.jsx`
  - `src/features/trade`: `TradePanel.jsx`
  - `src/features/upgrades`: `UpgradesPanel.jsx`
  - `src/game/data`: `cole-missions.js`, `narrative-events.js`
  - `src/game/data/dialogue`: `captain-vasquez.js`, `wei-chen.js`
  - `src/game`: `event-names.js`, `game-navigation.js`, `mission-generator.js`
  - `src/game/state`: `event-state-map.js`, `game-state.d.ts`, `state-validators.js`
  - `src/game/state/managers`: `danger.js`, `mission.js`, `navigation.js`, `outcome.js`, `quest-manager.js`, `trading.js`
  - `src/game/utils`: `wormhole-graph.js`
  - `src/hooks`: `useDangerZone.js`, `useMissionActions.js`
  - `src/i18n/locales/en`: `achievements.js`, `dialogue-traders.js`
  - `src/i18n/locales/fr`: `achievements.js`
  - Reviewers also opened `src/components/Modal.jsx`, `src/hooks/useClickOutside.js`, `src/features/station/PanelContainer.jsx`, and the notes and UAT scripts named above.
- **Test suite:** `npm test` (790 files, 7,758 tests), `npm run typecheck` and `npm run lint` pass at this commit. `make all` was not run.
- **How the fixes were tested:** only I1 and I2, in a scratch copy, with the tests named above. The only failure was the test I1 says to rewrite. The full suite was not run on the copy, and none of the suggestions' fixes were applied.
- **Raw findings:** 27 (before verification)
- **Verified findings:** 15 (after verification), all in scope
- **Filtered out:** 12: 11 merged into duplicates (I1, I2, S2, S3, S4, S7, S8, S11) and 1 rejected. Rejected findings, and rejected parts of findings that stand, are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0 (not looked for; see the scope ruling)
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** commit messages (7), .kiro/specs/danger-system/, docs/backlog.md, docs/plans/2026-12-01-cole-favors-and-tier-6-art-design.md, docs/plans/2026-02-18-danger-gaps-design.md, docs/plans/2026-12-15-i18n-design.md. No PR is open.
- **Verifier warnings:** none

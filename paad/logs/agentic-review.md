# Agentic review: findings the verifier rejected

## ovid/i18n at 32d9256, 2026-12-17

Report: `paad/code-reviews/ovid-i18n-2026-12-17-07-08-49-32d9256.md`

### Rejected in full

- **Spec Compliance**, `src/game/state/state-validators.js:1527` (`originAsId`) and `:172-173` (`normalizeCargoStack`)
  - **Claim:** migrated cargo of unknown origin is labelled as bought at the current system, where the plan says the manifest shows "unknown origin".
  - **Why rejected:** the code does this, but nothing on main saved such a stack: every place that wrote `buySystemName` also wrote `buySystem`. Main's loader had the same default, so it isn't new, and the design promises nothing for this case.
- **Language (fr)**, `trade.fence.buttonLabel` (`trade.js:49`)
  - **Claim:** "Fourguer 3 auprès d’un receleur" should be "à un receleur".
  - **Why rejected:** the current French is clear. "À" is commoner, but nothing showed that "auprès de" is wrong, and the previous review's S8 gave this rendered text as its result. A preference.
- **Language (fr)**, `game.ship.repair.donateToItself` (`game-ship.js:31`)
  - **Claim:** "La coque ne peut pas se donner à elle-même" means the hull gives itself away.
  - **Why rejected:** beside its sibling messages it also reads correctly as "cannot give to itself". Players aren't expected to see it: the repair panel lists only valid donors and disables the button otherwise.

### Rejected in part (the rest of the finding is in the report)

- **Language (fr)**, `refuel.panel.discount` (`refuel.js:15`), part of S9
  - **Claim:** "Remise de {npc}" also puts a bare title after a preposition.
  - **Why rejected:** unreachable. No NPC has `discountService: 'refuel'`.
- **Language (fr)**, `hud.activeMissions.abandon.ban` (`hud.js:21`), part of S10
  - **Claim:** the fix is "La station {giver}", with a capital.
  - **Why rejected:** the text is one clause in a joined list, so the report proposes a lower-case "la".
- **Language (fr)**, `game.mission.cole.declineCost` (`game-npc.js:31`), part of S20
  - **Claim:** "+{heat} d’attention" needs "de Cole".
  - **Why rejected:** correct as it is: a short cost tag on Cole's own offer.
- **Spec Compliance**, `src/features/dev-admin/DevAdminPanel.jsx:668`, part of S7
  - **Claim:** the panel keeps old-language names after a switch, because it calls neither `useT()` nor `useLocale()`.
  - **Why rejected:** it is a direct child of `App`, which subscribes to the language, and it isn't memoized, so it re-renders.
- **Spec Compliance**, `app.devAdminLabel` in `src/App.jsx:576`, part of S7
  - **Claim:** this label should stay in English too.
  - **Why rejected:** it labels the gear button in `App`, not the panel, and the design says every `aria-label` is translated.

## ovid/i18n at ad41972, 2026-12-17

Report: `paad/code-reviews/ovid-i18n-2026-12-17-07-55-04-ad41972.md`

### Rejected in full

- **Spec Compliance**, `tests/i18n-literal-hits.js:136-138`
  - **Claim:** the literal lock skips all of `state-validators.js` and `src/i18n/index.js`, which the design doesn't list as exempt.
  - **Why rejected:** the design also allows "an allowlist for non-display strings" and sends validator detail to the console, and the code comment gives both reasons. With the exemption lifted, every hit in `state-validators.js` is a refusal reason, a key or an old-save value, and none reaches the player.
- **Language (fr)**, `endgame.pavonisRun.areYouSure` (`endgame.js:97`)
  - **Claim:** « C’est ton dernier mot ? » asks a different question from "Are you sure?" and sounds like a game show.
  - **Why rejected:** it asks whether the decision is final, right after the captain's « En route. », and the buttons « OUI, ALLONS-Y » / « PAS ENCORE » answer it. The echo is a matter of taste.

### Rejected in part (the rest of the finding is in the report)

- **Language (fr)**, `game.save.suspended` (`game-encounters.js:61`), part of S1
  - **Claim:** the player would lose whatever they do next in this tab.
  - **Why rejected:** the modal can't be closed and offers only a reload, so they can't play on.
- **Language (fr)**, the same key, part of S1
  - **Claim:** the fix is "cet onglet ne sauvegarde donc plus".
  - **Why rejected:** right after "un autre onglet" it can still mean the other tab. The report uses "l’onglet actuel".
- **Spec Compliance**, `tests/i18n-literal-hits.js:23-28`, part of S6
  - **Claim:** add `[arguments.0.name='undefined']` selectors.
  - **Why rejected:** they also match arguments that have no name, so they flag correct `getLocale()` calls and fail two tests. They need `[arguments.0.type='Identifier']` first.
- **Spec Compliance**, `tests/i18n-literal-hits.js:23-28`, part of S6
  - **Claim:** `n.toLocaleDateString()` should be caught too.
  - **Why rejected:** the design doesn't promise it, and nothing in `src` calls it.
- **Error Handling & Edge Cases**, `src/game/state/state-validators.js:836` (`missionTextProblem`), part of S7
  - **Claim:** put the check for a known good here, so active and board Cole jobs get it too.
  - **Why rejected:** an active job's cargo is already checked in the hold, and `missionCargo.good` is read only when a job is accepted. It would refuse saves that work today.
- **Security**, `src/game/state/state-validators.js:498-510`, part of S7
  - **Claim:** `hasMissionText(mission)`, or checking both destination ids, is enough.
  - **Why rejected:** neither sees an unknown `missionCargo.good`.
- **Spec Compliance**, `src/game/game-dialogue.js:72`, part of S8
  - **Claim:** a choice with neither `text` nor `textKey` renders as an empty button.
  - **Why rejected:** `validateAllDialogueTrees()` runs when a game starts and throws on such a choice.

## ovid/i18n at 49d9dd8a, 2026-12-17

Report: `paad/code-reviews/ovid-i18n-2026-12-17-08-34-00-49d9dd8a.md`

### Rejected in full

None.

### Rejected in part (the rest of the finding is in the report)

- **Contract & Integration**, `vite.config.js:25-27`, part of S7
  - **Claim:** the branch takes the app chunk past the size limit, so every build now warns.
  - **Why rejected:** `main` already builds at 708 kB and prints the same warning. The branch makes the chunk much larger, but didn't cross the line.
- **Security**, `package.json:47`, part of S1
  - **Claim:** the bug class is Security.
  - **Why rejected:** a missing licence notice doesn't help an attacker. Classed as Contract.
- **Security**, `src/game/state/state-validators.js:116` and `:836-851`, part of S3 and S2
  - **Claim:** the bug class is Security.
  - **Why rejected:** the only way in is the player's own save in their own browser. Classed as Error Handling, as S7 was in the previous review.
- **Spec Compliance**, `src/game/utils/display-names.js:34`, part of S5
  - **Claim:** this is the only visible English change that no document promises.
  - **Why rejected:** S4 and S6 are two more.
- **Spec Compliance**, `docs/plans/2026-12-15-i18n-design.md:97`, part of S10
  - **Claim:** all four rows should simply say `requirements.destination`.
  - **Why rejected:** Cole's offer and the job board's route check do read `destination.systemId`, so row 97 must name both.
- **Language (fr)**, `dialogue.liu_wolf359.request_storage.decline` (`dialogue-station.js:330`), part of S11
  - **Claim:** the fix is "Merci. Entre gens de la table, on se serre les coudes."
  - **Why rejected:** "gens de la table" isn't idiomatic, and Liu has just said "entre joueurs".
- **Language (fr)**, `dialogue.rodriguez_procyon.greeting.family` (`dialogue-traders.js:23`), part of S13
  - **Claim:** keep "tu prends soin d’elle" after "un sacré bon vaisseau".
  - **Why rejected:** "elle" would follow a masculine noun. "Tu en prends soin" avoids it.

## ovid/event-price-balance at cba4f337, 2026-12-17

Report: `paad/code-reviews/ovid-event-price-balance-2026-12-17-17-52-25-cba4f337.md`

### Rejected in full

- **Language (fr)**, `dialogue.tanaka_barnards.hint.rep` (`dialogue-tanaka.js:204`)
  - **Claim:** « J’use l’électronique » means "I wear the electronics out", so it should be « Je consomme l’électronique plus vite que je ne peux en réquisitionner ».
  - **Why rejected:** the current French is also correct. Larousse gives transitive « user » the sense "consommer, dépenser une matière, un produit". What is left is a preference.

### Rejected in part (the rest of the finding is in the report)

- **Logic & Correctness**, `src/components/Modal.jsx:54-61`, part of I2
  - **Claim:** the fix should also move the Escape listener to the capture phase.
  - **Why rejected:** the fix works in either listener order without it, and a capture listener would run before key handlers inside a modal, such as `CustomSelect`'s.
- **Concurrency & State**, `src/hooks/useClickOutside.js:44-62`, part of I2
  - **Claim:** another fix is to have `useClickOutside` decide in the capture phase.
  - **Why rejected:** the camera controls and Dev Admin use this hook and contain a `CustomSelect`. Escape in its list would then close the whole panel too.
- **Concurrency & State**, `src/features/missions/MissionCompleteNotifier.jsx:76-88`, part of S1
  - **Claim:** double-clicking Collect Payment claims the next job unseen.
  - **Why rejected:** nobody ran it, and on `main` the Collect button also moved on to the next job in the same place.
- **Logic & Correctness, Error Handling & Edge Cases, Contract & Integration, Spec Compliance**, `src/game/state/managers/inspection.js:134-137`, part of S3
  - **Claim:** count `inspectionsFled` only when the escape succeeds.
  - **Why rejected:** these counters record attempts, as `docs/plans/2026-02-18-danger-gaps-design.md` says of bribes, and two tests expect it. The label is what is wrong.
- **Concurrency & State**, `src/game/game-trading.js:87-93`, part of S2
  - **Claim:** the fix is to stop purchases reducing the surplus during an event.
  - **Why rejected:** it doesn't close the loop. The price still recovers by itself to more than the player paid.
- **Concurrency & State**, the same lines, part of S2
  - **Claim:** the loop can't fit in one festival at three days a jump.
  - **Why rejected:** it just fits a festival of the maximum 12 days reached on its first day.
- **Error Handling & Edge Cases**, `src/game/game-trading.js:86-94`, part of S2
  - **Claim:** four cycles, three days apart, make 16,800 credits.
  - **Why rejected:** not reachable. The shortest lane takes two days, so a round trip takes at least four.
- **Error Handling & Edge Cases**, the same lines, part of S2
  - **Claim:** the fix is to charge the full event price for purchases.
  - **Why rejected:** it would work, but needs separate buy and sell prices to close a loop that ordinary markets already allow.
- **Spec Compliance**, `docs/backlog.md:107`, part of S8
  - **Claim:** severity Important.
  - **Why rejected:** it is an out-of-date doc, so a Suggestion. The other Spec Compliance reviewer rated it that way too.

## ovid/event-price-balance at 1e2cb6f2, 2026-12-18

Report: `paad/code-reviews/ovid-event-price-balance-2026-12-18-07-25-40-1e2cb6f2.md`

### Rejected in full

- **Language (fr)**, `dialogue.tanaka_barnards.hint.rep` (`dialogue-tanaka.js:204`)
  - **Claim:** « J’use l’électronique » means "I damage electronics", and « me durent N jours » is stilted. Proposed « Je consomme … me tiennent N jours ».
  - **Why rejected:** the current French is also correct. Transitive « user » can mean "to consume", and « X unités me durent N jours » is idiomatic. What is left is a preference. The run at cba4f337 rejected the same claim.

## ovid/event-price-balance at 6424e374, 2026-12-18

Report: `paad/code-reviews/ovid-event-price-balance-2026-12-18-07-49-53-6424e374.md`

### Rejected in full

- **Logic & Correctness**, `src/features/missions/MissionCompleteNotifier.jsx:235-240, 264-268` (with `src/components/Modal.jsx:57-66, 99-101`)
  - **Claim:** one Escape press or one backdrop click goes through `onClose={handleCollect}` and pays a job the player hasn't read, unlike the guarded Collect button.
  - **Why rejected:** intended. 3d87edde says "Escape or a click outside the window collects too", and the window has no other way out, so a no-op `onClose` would trap the player. 72112f6b covers a repeating or held Enter, not a single deliberate Escape. The accidental cases (held Escape, double-click on the backdrop) are already ignored.
- **Language (fr)**, `dialogue.tanaka_barnards.hint.rep` (`dialogue-tanaka.js:204`)
  - **Claim:** « J’use l’électronique » means wearing the electronics out, and « Je consomme » should replace it.
  - **Why rejected:** transitive « user » also means to consume a supply (Larousse: « Consommer, dépenser une matière, un produit » ; Académie 9e: « Il use beaucoup d’essence »). Both readings fit the English, so it's a preference between two good translations.

## ovid/architecture @ a9c247df — 2026-12-18

No findings rejected: the verifier confirmed all 4 findings.

## ovid/architecture @ ab8bb3a8 — 2026-12-18

- **Lens:** Logic & Correctness A, Spec Compliance B, Error Handling A, Concurrency & State A, Spec Compliance A (second half of its #1)
  - **Where:** `src/game/state/game-coordinator.js:844-848`; `src/game/state/managers/event-engine.js:52-56, 265-273`
  - **Claim:** when `restoreState` fails after `_registerEventEngine`, the rollback never calls `announce()`, so the previous game's narrative queue is stuck (`shown` null, `pending` not empty) and later narratives never show.
  - **Why rejected:** the mechanism is real, but a player can't reach it. `loadGame` runs only at boot (`main.jsx:33`, previous state null) and from TitleScreen Continue. After a failure the player stays on the title screen, whose only options, Continue and New Game, both re-register and announce. Nothing resumes the rolled-back game. The related TIME_CHANGED re-emit is already in docs/backlog.md.
- **Lens:** Error Handling B
  - **Where:** `src/features/narrative/NarrativeEventPanel.jsx:46-63`; `event-engine.js:217-219`
  - **Claim:** `resolveChoice` now throws on a stale step, and the panel has no try/catch, so a panel still holding an old step after `announce` rebuilds would throw on every click and could not be dismissed.
  - **Why rejected:** no player path rebuilds steps while the panel is mounted. Only `restoreState` and `initNewGame` do, and they run from the title screen or dev admin. The missing try/catch is already in docs/backlog.md ("Narrative choices have no error handling").
- **Lens:** Concurrency & State B
  - **Where:** `src/App.jsx:411-412`; the NarrativeEventPanel focus effect
  - **Claim:** if App re-renders in the same batch as a chained choice (for example from a notification), `event === currentEvent`, so focus does not move to the new step's text.
  - **Why rejected:** latent, with no current trigger. Only `jump_salvage` (fuel cost only) and `dock_barnards_pre_tanaka` (no effects) chain, and neither raises a notification or an event that App subscribes to. It would become live once a chained choice grants cargo or shows a toast.
- **Lens:** Spec Compliance A
  - **Where:** `tests/unit/state-root-read-only.test.js:98-101` and the dialogueApi test
  - **Claim:** the F-16 guard tests still pick capabilities by `/^get/`.
  - **Why rejected:** the F-16 status reason (architecture report :335) documents and accepts this. The name-independent rule is pinned through `BaseManager` by `tests/unit/capability-views.test.js`, and every manager goes through it.
- **Lens:** Spec Compliance B
  - **Where:** architecture report :281
  - **Claim:** the F-10 status reason leaves out that the first step's effects apply twice.
  - **Why rejected:** merged into the in-scope finding I1 as context, not a separate finding.

## ovid/architecture @ 56882ec3 — 2026-12-18

- **Lens:** Concurrency & State B (sub-claim of its finding #2; the rest merged into S1)
  - **Where:** `src/game/state/managers/trading.js:126-129` (`buyGood`)
  - **Claim:** `buyGood` deducts credits before `updateCargo`, which contradicts its own comment "Throw before any credits move".
  - **Why rejected:** the comment covers only the unknown-current-system throw just below it, and that throw does come before any credits move. The ordering problem itself is kept in S1.

## ovid/architecture @ 989be5d5 — 2026-12-18

Report: `paad/code-reviews/ovid-architecture-2026-12-18-21-11-03-989be5d5.md`

- **Lens:** Spec Compliance B
  - **Where:** `src/game/engine/scene.js:4-5, 79-80`
  - **Claim:** the starmap scene still draws lanes from the built-in `STAR_DATA`/`WORMHOLE_DATA`, contradicting F-8's "nothing can read the built-in map by default".
  - **Why rejected:** that Status sentence is scoped to `wormhole-graph.js`, and F-8 concerns gameplay lookups (favors, rumors, events), not rendering. Production uses no other map.
- **Lens:** Spec Compliance A
  - **Where:** `paad/architecture-reviews/2026-12-18-tramp-freighter-architecture-report.md:420-430` (F-24)
  - **Claim:** F-24 is marked Fixed although jscpd still covers only `src`.
  - **Why rejected:** F-24 is titled "Test helpers that knip can't see". Those helpers are deleted and knip now scans `tests/**`. The Status reason gives figures for why jscpd stays on `src`. The record is accurate.

## ovid/architecture @ 14d1a016 — 2026-12-18

Report: `paad/code-reviews/ovid-architecture-2026-12-18-21-51-05-14d1a016.md`

No findings rejected: the Verifier confirmed all three raw findings, two of which were duplicates and were merged into S2.

## ovid/architecture @ 3eeeabb0 — 2026-12-18

Report: `paad/code-reviews/ovid-architecture-2026-12-18-22-51-11-3eeeabb0.md`

- **Lens:** Contract & Integration (C3)
  - **Where:** `src/game/state/managers/event-system.js:22-30` (`EventPayload`/`EventCallback`); `src/hooks/useGameEvent.js:28` (`EventValue`)
  - **Claim:** subscribers are typed as receiving the mutable `EventPayloads[K]`, but at runtime the payload is a deep read-only Proxy, so tsc accepts writes that throw.
  - **Why rejected:** this is the existing codebase convention, not a defect the branch introduced. `readOnlyView` returns `T`, and every view-returning getter (`getState`, `getPlayer`, capabilities) is typed the same way. Fixing it would mean a codebase-wide DeepReadonly change, and the finding's confidence was at the 60 floor.

## ovid/architecture — commit 5db054a4 — 2026-12-19

- **Lens:** Contract & Integration (A, CA-1)
  - **Where:** `src/features/danger/inspectionUtils.js:100-110` (`fineDebtPreview`)
  - **Claim:** the inspection fine-to-debt preview keeps a second capping rule (`unpaidCredits`) instead of going through `previewTakenCosts`, so it could drift from `takenCosts`.
  - **Why rejected:** the specialist reported no mismatch today. `fineDebtPreview` computes the unpaid rest that goes onto debt, and `max(0, fine - c)` equals `fine - takenCosts({credits: fine}).credits` for any non-negative fine. What remains is a maintainability preference, not a defect.
- **Lens:** Contract & Integration (B, CB-2)
  - **Where:** `src/features/danger/CombatPanel.jsx:129-143`, `src/features/danger/PirateEncounterPanel.jsx:105-112`
  - **Claim:** the panels hand-build preview cost objects that duplicate the resolvers' shapes in `combat.js` and may drift.
  - **Why rejected:** every shape uses the same `COMBAT_CONFIG` constants and `getCombatHullDamage` values as `combat.js:293-299` and `364-369`, so nothing differs today. The panels read those constants before this branch, so the duplication is pre-existing. What remains is speculative refactoring advice.

## ovid/architecture @ 64764b52 — 2026-12-19

Report: `paad/code-reviews/ovid-architecture-2026-12-19-14-18-11-64764b52.md`

No findings rejected: the one raw finding (Spec Compliance B, S1) survived verification.

## ovid/architecture @ 932bf02f — 2026-12-19

Report: `paad/code-reviews/ovid-architecture-2026-12-19-22-57-26-932bf02f.md`

- **Lens:** Logic & Correctness A
  - **Where:** `src/game/state/managers/save-load.js:144-160` (`_forceSave`)
  - **Claim:** a successful save does not reset `_saveFailedNoticeAt`, so a new failure within `SAVE_FAILED_NOTICE_COOLDOWN_MS` of the last notice shows no notice.
  - **Why rejected:** this is the cooldown working as designed. It limits notices to one per window measured from the last one shown, the same as `reportUnexpectedError` through the shared `inCooldown`. The player saw "save failed" less than one window ago. The failure is still logged, and `_isDirty` is set again, so the next debounced write or `flushSave` retries. Concurrency & State A traced the same path and judged it intended. The finding was at the 60 floor.

## ovid/architecture @ 5bb33cde — 2026-12-20

Report: `paad/code-reviews/ovid-architecture-2026-12-20-02-30-50-5bb33cde.md`

- **Lens:** Contract & Integration (A, Finding 2)
  - **Where:** `src/game/state/managers/save-load.js:219-232`, `src/game/state/game-coordinator.js:778-779`
  - **Claim:** `loadGame` repeats `restoreState`'s `findUnreadableSave` check to work out the failure kind, so a new rejection path or return value could be mislabelled.
  - **Why rejected:** no defect today, and the specialist said so. `restoreState` returns early only when `findUnreadableSave` is non-null, and every non-null value other than `SAVE_CORRUPTED` is an incompatible version. The "No state data provided" reason can't be reached, because a falsy save takes the corrupted path first. What remains is a maintenance concern.
- **Lens:** Spec Compliance (A, Finding 3)
  - **Where:** `src/game/state/state-validators.js:427`
  - **Claim:** the 31753379 commit says every inline number check uses `Number.isFinite`, but `stack.qty` still uses `typeof`.
  - **Why rejected:** `Number.isInteger(stack.qty)` on line 429 already rejects NaN and Infinity, so the behaviour is correct. Only the commit message overstates, and there is nothing in the repo to fix.
- **Lens:** Spec Compliance (B, Finding 1)
  - **Where:** `src/features/danger/DistressCallPanel.jsx:72-74` vs `src/game/state/managers/distress.js:197-202`
  - **Claim:** the salvage count still comes from the panel (`DISTRESS_CONFIG.LOOT.SALVAGE_PARTS_QTY`), not from the game, so F-4 is incomplete.
  - **Why rejected:** no rule is copied. The panel and `resolveDistressLoot` read the same single config constant. The rule the panel used to copy, the hold-fit clamp, now comes from `game.previewSalvageFit`, built on the same `fittedQty` as the manager. That matches F-4's status text.
- **Lens:** Spec Compliance (A, Finding 2, partial)
  - **Where:** `DEVELOPMENT.md:301-302`
  - **Claim:** after the documented wipe, the rejected copy stays in storage and is offered again.
  - **Why rejected:** with `SAVE_KEY` removed, `loadGame` takes the `_failLoad(null, null)` path, `loadError` stays null and `TitleScreen.jsx:59` hides the link. The rest of the finding survived as S1.
- **Merged:** Logic & Correctness A F1 (60), Contract & Integration A F1 (66) and Spec Compliance A F1 (70) were merged into I1 at 70.

## ovid/architecture @ 1e56945b — 2026-12-20

Report: `paad/code-reviews/ovid-architecture-2026-12-20-03-10-38-1e56945b.md`

- **Lens:** Language (fr)
  - **Where:** `src/i18n/locales/fr/ui.js:19` (`title.loadError.incompatible`)
  - **Claim:** « celle-ci » refers back to « une version du jeu » (or, after 1007e3bf, « Cette sauvegarde »), so the sentence says the version can't read itself. Proposed « que la version actuelle ne sait pas lire ».
  - **Why rejected:** the current translation is correct. « celle-ci » is the standard demonstrative for "this one" and contrasts the running version with « une version du jeu », just as the English does. Neither alternative reading makes sense, so nothing is actually ambiguous. The proposal is a preference between two good translations. The finding was at 68.
- **Merged:** Logic & Correctness A F1 (60) and Error Handling A F1 (60) were merged into I1 (lone-surrogate crash) at 60. The specialists cited `TitleScreen.jsx:209`; the call is at :129.
- **Merged:** Logic & Correctness A F2 (85) and Spec Compliance A F2 (75) were merged into OOSS1 (Dev Admin clear-save button) at 85.

## ovid/architecture @ 0c4c1f6e — 2026-12-20

Report: `paad/code-reviews/ovid-architecture-2026-12-20-12-41-01-0c4c1f6e.md`

- **Lens:** Spec Compliance (A, Finding 3)
  - **Where:** `src/game/state/game-coordinator.js:119`, `:375`, `:384`
  - **Claim:** F-10 left three own-slice setters (`setPlayerCredits`, `setKarma`, `setOpenEncounter`) that work around `getOwnState` like the six it removed.
  - **Why rejected:** F-10 promised that every `getOwnState` is live and that six named setters, which existed only to work around lost writes, would go. Both hold. Credits, karma and openEncounter are not fields of any `getOwnState` wrapper, so no write was being lost and nothing deviates from the spec.
- **Lens:** Concurrency & State (B, below floor)
  - **Where:** `src/hooks/useEncounterOrchestration.js:198-220`
  - **Claim:** `revealPendingRef` isn't cleared if the held encounter closes before it is revealed.
  - **Why rejected:** reported at about 40, below the 60 floor. Only the dev panel or a test helper can trigger it.
- **Lens:** Error Handling (B, below floor)
  - **Where:** `src/game/state/managers/navigation.js:221`
  - **Claim:** only the HUD button stops a dock mid-jump.
  - **Why rejected:** reported at about 55, below the floor. It counts only as corroboration for OOSS1.
- **Merged:** Logic & Correctness A F1 (62), Error Handling A F1 (72), Contract & Integration A F1 (78), Concurrency & State A F1 (72) and Spec Compliance A F1 (66) were merged into I1 at 78.
- **Merged:** Logic & Correctness B F1 (62) and Contract & Integration B F1 (65) were merged into S2 at 65.
- **Merged:** Contract & Integration A F2 (62) and Spec Compliance A F2 (63) were merged into S3 at 63.
- **Merged:** Logic & Correctness A F2 (60) and Concurrency & State A F2 (62) were merged into OOSS1 at 62.

## ovid/architecture @ 59fcb1a2 — 2026-12-21

Report: `paad/code-reviews/ovid-architecture-2026-12-21-00-18-21-59fcb1a2.md`

- **Lens:** Concurrency & State (A, Finding 1)
  - **Where:** `tests/integration/app-endgame-flow.integration.test.jsx:140-157`, with `src/features/endgame/Epilogue.jsx:65-71`
  - **Claim:** `finishCredits()` calls `vi.useRealTimers()` while Epilogue's fake `revealTimerRef` is still pending, so the credits never reach `'credits-revealed'` and a regression in that transition would go unnoticed. The finding was at 62.
  - **Why rejected:** the mechanism is real, but it is not a defect. `EndCredits` renders the same in `'credits'` and `'credits-revealed'`; the only difference is a CSS overlay div. The Skip button and `onCreditsComplete` path behave the same either way, no assertion depends on the reveal, and the helper's comment is accurate. The transition was never covered here, since Epilogue was stubbed on main. Advancing `FADE_IN_MS` too would add coverage; it would not fix a bug.
- **Lens:** Contract & Integration (A and B, sub-claim)
  - **Where:** `DEVELOPMENT.md:572-590`
  - **Claim:** the call-through `vi.spyOn` pattern on module namespaces and prototypes, and `setDevMode()`, are undocumented, so the next author may reach for a banned `vi.mock`.
  - **Why rejected as a standalone finding:** the Mocks section does not forbid namespace spies, and the lock test catches any new `vi.mock`, so the gap cannot fail silently. It was kept as an optional part of S1.
- **Lens:** Spec Compliance (B, part of Finding 1)
  - **Where:** `paad/adrs/0017-no-internal-mocks.md:22-26,46`
  - **Claim:** ADR 0017 is stale because it describes files on `LEGACY`.
  - **Why rejected as a defect:** an ADR records the context at decision time, so its text is correct history. It was kept as an optional note in S1.
- **Merged:** Spec Compliance A F1 (85), Contract & Integration A F1 (70), Contract & Integration B F1 (66) and Spec Compliance B F1 (60) were merged into S1 at 85.

## ovid/architecture @ cc389837 — 2026-12-21

Report: `paad/code-reviews/ovid-architecture-2026-12-21-11-13-00-cc389837.md`

- **Lens:** Error Handling & Edge Cases (B, Finding 2)
  - **Where:** `tests/unit/capabilities-colocated.test.js:8-10`
  - **Claim:** `CROSS_FILE` misses a namespace `@import * as`, bracket access and `ConstructorParameters<typeof import()>`. `TYPEDEF` misses `{object}` and extra spaces, so a stray `*Capabilities` typedef could slip past the guard. The finding was at 60.
  - **Why rejected:** none of these forms appears anywhere in `src`, so the claim is hypothetical. The `TYPEDEF` half is already covered: `toHaveLength(MANAGER_COUNT)` at :51 fails if any manager's typedef stops matching. What is left is hardening against an evasion nobody has written, not a bug.
- **Lens:** Spec Compliance (B, Finding 3)
  - **Where:** `tests/unit/capability-interfaces.test.js:14-25`
  - **Claim:** deleting the "capabilities.js exists and is non-empty" test breaks the spec's "keep the same assertions". The finding was at 60.
  - **Why rejected:** step 5 of the F-24 plan (`docs/superpowers/plans/2026-12-21-f24-colocate-capabilities-split-constants.md:81`) says "Drop the `capabilities.js exists` case". The file the test checked was deleted, so the deviation was approved.
- **Merged:** Error Handling & Edge Cases B F1 (65) and Logic & Correctness B F1 (65) were merged into I1 at 65.
- **Merged:** Spec Compliance B F1 (72), Contract & Integration B F2 (65) and Logic & Correctness B F2 (60) were merged into S2 at 72. Error Handling A's below-threshold note on the same lines was counted as corroboration.

## ovid/balancing @ 8b612dd9 — 2026-12-21

Report: `paad/code-reviews/ovid-balancing-2026-12-21-15-53-40-8b612dd9.md`

- **Lens:** Error Handling & Edge Cases (A, Finding 1)
  - **Where:** `src/game/mission-generator.js:118-133` (`routeCostFloor`)
  - **Claim:** `star()` throws for a path hop missing from `starData`, while `calculatePathTravelDays` (`wormhole-graph.js:107-121`) falls back to `MIN_JUMP_DAYS`. So a board refresh could fail uncaught. The finding was at 60.
  - **Why rejected:** the shipped star and wormhole data can't trigger it, and the specialist couldn't show it firing. Throwing on inconsistent data matches the project's rule against silent fallbacks.
- **Lens:** Spec Compliance (A Finding 5, B Finding 3)
  - **Where:** `tests/balance/policy.js` (`COURIER_RESERVE` 10000; token-only payment inside the early-repayment window)
  - **Claim:** this departs from spec §1 ("fuel+repair money for the courier"), and the courier band becomes blind to mission pay. The findings were at 62 and 70.
  - **Why rejected:**
    - The spec's "Left to the builder" lists "cash reserves", and §7.1 says to fix the bot first. The change and its reasons are in commits c7ae6658 and 01c71b67 and in `balance-log.md:150-172`.
    - The band isn't blind: weaker mission pay forces draws from Cole, which push day-150 debt past +15%.
- **Lens:** Language (fr), below the floor
  - **Where:** `narrative` line 94 (fr) and line 89 (en), "the lien on your trades just got heavier"
  - **Claim:** the line describes the lien too narrowly, now that the lien also takes job pay. Confidence was about 40.
  - **Why rejected:** it's below the floor, the issue is in the English source, the branch doesn't touch the line, and the French is faithful to the English.
- **Merged:** Spec Compliance A F3 (80) and B F1 (85) were merged into A F2, giving I2 at 85.
- **Merged:** Spec Compliance B F5 (60) was merged into A F1, giving I3 at 72.
- **Merged:** Spec Compliance B F2 (65) was merged into A F4, giving S1 at 65.
- **Merged:** Contract & Integration B F2 (65) was merged into Logic & Correctness B F1 (62), giving S2 at 65.
- **Merged:** Contract & Integration A F1 (60) was merged into Spec Compliance A F6, giving OOSA1 at 75.

## ovid/balancing @ e9f68f00 — 2026-12-21

Report: `paad/code-reviews/ovid-balancing-2026-12-21-16-33-47-e9f68f00.md`

- **Lens:** Spec Compliance (A, OOSA 2)
  - **Where:** `src/game/utils/navigation-formulas.js:64-76`, `src/game/game-navigation.js:68-70`
  - **Claim:** extracting `calculateBaseFuelCost` is a navigation refactor the spec didn't promise. The finding was at 60.
  - **Why rejected:** the plan's Architecture line promises it ("one pure fuel-cost helper"), and `mission-generator.js:135` and `sweep.js:90` use it. It is in scope, not an addition.
- **Lens:** Contract & Integration (B, Finding 1)
  - **Where:** `jsconfig.json:31`
  - **Claim:** tsc never checks the balance harness's JSDoc types, and including `tests/balance` gives 8 errors. The finding was at 72.
  - **Why rejected:** `include: ["src"]` predates this branch, and tsc has never covered any test directory. Nothing fails at runtime: the cited null case (`getUpgradeDefinition` on the fixed `POLICY.UPGRADES` ids) can't happen. The plan's "JS + JSDoc (tsc strict)" describes the project's stack, not a promise to check tests.
- **Narrowed:** Spec Compliance B Finding 2 (80) lost its courier-reserve half (`COURIER_RESERVE` 10000), because the spec's "Left to the builder" lists cash reserves. The early-window token rule remains as S2.

## ovid/cultural-regions @ b823aac6 — 2026-12-22

Report: `paad/code-reviews/ovid-cultural-regions-2026-12-22-00-07-07-b823aac6.md`

- **Lens:** Logic & Correctness (A, Finding 1)
  - **Where:** `src/game/data/narrative-events.js:450` (the `...regionDockEvents()` spread), with `passenger_wealthy_tip` at about line 877
  - **Claim:** a first-in-region dock event beats the wealthy-passenger tip at equal priority, because of array order, so the tip is dropped. The finding was at 60.
  - **Why rejected:** the spec and plan set `NARRATIVE_PRIORITY_DEFAULT` on purpose and protect only story events. The tip is `once: false`, and gets no cooldown when it doesn't fire, so it can fire on a later dock. It is lost for good only if the passenger is delivered at that same dock. Equal-priority dock events already resolve by array order.
- **Lens:** Contract & Integration (B, Finding 2)
  - **Where:** the `region_talk` nodes in `src/game/data/dialogue/*.js`; their text in `src/i18n/locales/{en,fr}/dialogue-{cole,station,tanaka,traders}.js`
  - **Claim:** the NPC lines hard-code their region's cheap and dear goods instead of taking them from `REGION_TRADE`, so retuning would make the NPCs contradict the panel. The finding was at 60.
  - **Why rejected:** all 12 match `REGION_TRADE` today. The spec asks for in-character prose that "hints at its goods", and that rules out templated good names. A test suggestion about a possible future change, not a bug.
- **Lens:** Spec Compliance (B, Finding 3)
  - **Where:** `src/i18n/locales/en/navigation.js:39-40` and `fr/navigation.js:39-41` (`navigation.systemPanel.region`)
  - **Claim:** the shipped wording "Cheap here: {cheap}. Sells high: {dear}." differs from the plan's "{cheap} is cheap; {dear} fetches a premium." The finding was at 60.
  - **Why rejected:** the spec gives its wording as "e.g.". The plan's template would be wrong with plural goods ("electronics fetches") and would need agreement in French. The shipped form avoids both problems.
- **Merged:** Logic & Correctness B F1 (72), Contract & Integration B F1 (82) and Spec Compliance B F1 (85) were merged into Language (fr) F1 (92), giving S1.

## ovid/cultural-regions @ a936b57a — 2026-12-22

Report: `paad/code-reviews/ovid-cultural-regions-2026-12-22-11-00-16-a936b57a.md`

- **Lens:** Spec Compliance (A, Finding 4)
  - **Where:** `src/game/data/narrative-events.js:59`, against `:315-330` (`dock_beyond_the_lanes_rumor`)
  - **Claim:** the once-only endgame rumor has LOW priority, so it loses to a region event due on the same dock, against the plan's "story events always beat region events". The finding was at 60.
  - **Why rejected:** the spec sets the region priority between LOW and HIGH on purpose, and every story event it names does win. The rumor's condition is a visited-systems count, so it fires on a later dock and is never lost. This is nearly a repeat of the `passenger_wealthy_tip` finding rejected at b823aac6.
- **Lens:** Spec Compliance (B, Finding 2)
  - **Where:** `CLAUDE.md`, React Patterns (the line a936b57a removed)
  - **Claim:** "Functional components with hooks only" is now recorded nowhere, though the commit says the code and DEVELOPMENT.md cover what it dropped. The finding was at 85.
  - **Why rejected:** it's a deliberate trim, and nothing behaves differently. The code shows the rule: the only three class components in `src` are error boundaries, which React requires to be classes. The removed line was inaccurate as written.
- **Lens:** Language (fr) (Finding 4)
  - **Where:** `narrative.dock_region_outer_reach.1`, `src/i18n/locales/fr/narrative.js:96`
  - **Claim:** « J'ai un truc à déplacer » reads as shifting a crate, not smuggling; « à faire passer » was proposed. The finding was at 62.
  - **Why rejected:** the current translation is also correct. "Needs moving" is just as vague, and « Ne demande pas quoi. Ne demande pas pour qui. » carries the covert sense.
- **Narrowed:** Spec Compliance A Finding 1 (72) lost its claim that the refitted bands in `tests/balance/bands.js` breach the spec's anti-goal. Spec line 42 allows retuning with Ovid's say, and the balance log records it. Only the missing "as built" note remains, in S1.
- **Narrowed:** Spec Compliance A Finding 3 (80) lost its ADR 0020 `:15-16` and plan `:106` parts, because both record the context when they were written. The spec part remains in S1.
- **Narrowed:** Spec Compliance A Finding 5 (65) lost its point about "cap" in ADR 0020's title, because the Decision section states the exact pin.
- **Narrowed:** Logic & Correctness B Finding 1 (78) lost Vasquez's line (`dialogue.vasquez_epsilon.region_talk`, `src/i18n/locales/en/dialogue-cole.js:371`). Ore at Epsilon Eridani is average (1.01x), not dear, and the tritium claim there is right.
- **Narrowed:** Language (fr) Finding 1 (78) lost its point that « dense » loses "crowded" (`dialogue.cole_sol.region_talk`), because « dense » also means densely populated.
- **Narrowed:** Language (fr) Finding 2 (76) lost its point that « en casque » loses "hard hat" (`narrative.dock_region_eridani_federation.1`), because « casque » is correct and the next sentence mentions « chantiers ».
- **Merged:** Logic & Correctness B Finding 1 (78) was merged into Spec Compliance B Finding 1 (80), giving I1.
- **Merged:** Spec Compliance A Findings 1 (72) and 5 (65) were merged into Spec Compliance A Finding 3 (80), giving S1.
- **Correction to the b823aac6 entry above:** it says the shipped panel wording avoids an agreement problem in French. That holds for « Bon marché » but not for « Se vend cher » (S8).

## ovid/redesign @ 3349e175 — 2026-12-22

Report: `paad/code-reviews/ovid-redesign-2026-12-22-14-47-27-3349e175.md`

- **Lens:** Spec Compliance (B, Finding 4)
  - **Where:** `src/features/station/StationMenu.jsx:126`, `:129`; `src/components/styles/button.module.css:4-26`
  - **Claim:** Undock and Star map fill solid amber on hover and scale to 0.98, against the spec's accent border and text and 0.99. The finding was at 70.
  - **Why rejected:** a deliberate choice. `css/variables.css` defines `--fill-hover` as the fill for "any button under the pointer", and 3c6c18a4 and 5d2c05f7 introduced it on purpose. Hover does use the accent, and the rest is taste.
- **Lens:** Spec Compliance (B, Finding 5)
  - **Where:** `src/features/station/StationMenu.module.css:12-13`
  - **Claim:** the HUD column is 320px, not the spec's 250px, and its type is larger than 15px. The finding was at 65.
  - **Why rejected:** `HUD.module.css` says 320px is room for the "Distance from Sol:" row, and the spec admits its mock left that row out. The compact breakpoint covers the narrow case. No defect shown.
- **Narrowed:** Contract & Integration B Finding 3 (66) lost its point that the compact bar should judge fuel by percent (`src/features/hud/MobileHUD.jsx:44-49`), because a test pins judging it by units. The rest is in S7.
- **Narrowed:** Spec Compliance B Finding 7 (72) lost the 2px boxes at `RefuelPanel.module.css:127` and `CargoManifestPanel.module.css:130`, which are not panel frames. The rest is S16.
- **Narrowed:** Spec Compliance A Finding 4 (80) lost its claim that the Regions view spec contradicts itself (`docs/superpowers/specs/2026-12-22-starmap-regions-view-design.md:15`, `:40`). Line 15 carries its dated amendment and line 40 records a rejected alternative. The rest is S17.
- **Narrowed:** Logic & Correctness A Finding 1, Contract & Integration A Finding 1, and Concurrency & State A Finding 1 lost their point that Zoom, Boundary, Regions, and Star Rotation give no feedback while the station covers the map (`src/features/navigation/CameraControls.jsx`). They take effect and leave nothing stale, and the controls stay visible on purpose. The rest is in I1.
- **Merged:** Logic & Correctness A F1 (85) and B F2 (85), Error Handling A F1 (88), Contract & Integration A F1 (88), and Concurrency & State A F1 (88) gave I1.
- **Merged:** Logic & Correctness B F1 (88) and Concurrency & State B F1 (88) gave I2.
- **Merged:** Logic & Correctness B F3 (84), Error Handling B F1 (86), Contract & Integration B F1 (88), and Spec Compliance B F1 (85) gave I3.
- **Merged:** Logic & Correctness B F5 (76) and Concurrency & State B F2 (80) gave I4.
- **Merged:** Concurrency & State A F2 (72) and B F3 (65) gave S1.
- **Merged:** Logic & Correctness B F4 (80), Error Handling A F2 (74) and B F2 (78), and Contract & Integration B F2 (78) gave S2.
- **Merged:** Logic & Correctness B F7 (68) and Error Handling B F3 (85) gave S3.
- **Merged:** Logic & Correctness B F6 (75) and Spec Compliance B F2 (88) gave S4.
- **Merged:** Contract & Integration B F3 (66) and Spec Compliance B F3 (66) gave S7.
- **Merged:** Contract & Integration A F3 (80) and B F4 (92) gave S10.

## ovid/redesign @ 1d04f383 — 2026-12-22

Report: `paad/code-reviews/ovid-redesign-2026-12-22-15-24-54-1d04f383.md`

- **Lens:** Spec Compliance (A, Finding 2)
  - **Where:** `src/game/render-config.js:96-101`
  - **Claim:** the region tints are no longer "muted", as the Regions spec asks. The finding was at 66.
  - **Why rejected:** the spec leaves the exact colours to be tuned by eye, and `region-tint.test.js` would catch the feared harm, someone muting them again.
- **Lens:** Spec Compliance (A, Finding 4)
  - **Where:** `src/features/hud/HUD.module.css:10`
  - **Claim:** the HUD is darker than the page, though the spec says panels are slightly lighter. The finding was at 62.
  - **Why rejected:** the line is unchanged from main, the spec's own mock gives the HUD no surface, and no harm was shown.
- **Lens:** Spec Compliance (B, Finding 1)
  - **Where:** `src/features/station/StationMenu.module.css:12-13`, `src/features/hud/HUD.module.css:6`
  - **Claim:** the HUD column is 320px, not the spec's 250px, and the station art shrinks for it. The finding was at 80.
  - **Why rejected:** same ruling as at 3349e175. The CSS gives a reason for 320px. At 1051px wide, a 250px HUD would still leave the art only about 338px, against 268px now.
- **Lens:** Spec Compliance (B, Finding 6)
  - **Where:** `src/features/station/StationMenu.jsx:126`, `:129`; `src/components/styles/button.module.css:17-20`
  - **Claim:** Undock and Star map fill solid amber on hover, though the spec says the border and text change. The finding was at 66.
  - **Why rejected:** same ruling as at 3349e175. `css/variables.css` defines `--fill-hover` for "any button under the pointer", so it is deliberate.
- **Narrowed:** Contract & Integration A Finding 2 (72) said the distress panel's `abundant` level agrees with every other screen. It agrees only with the other encounter panels; the HUD's `good` is cream. The rest is S2.
- **Narrowed:** Error Handling B Finding 2 (62) lost its case of loading a save made at a dock, because `resumeGame` starts such a save in orbit, where the message shows. The rest is S4.
- **Narrowed:** Concurrency & State B Finding 1 (64) applies only above 1050px wide. Below that, the Dock button is gone after the first click. The rest is S5.
- **Narrowed:** Logic & Correctness A Finding 1 (72) went from a fault in the colours to a gap in what the test covers. The rest is S8.
- **Narrowed:** Spec Compliance A Finding 3 (72) lost its point that "on demand" and "Dropped early" contradict the new default. Line 15 carries its amendment, and the other records a rejected alternative. The rest is in S12.
- **Merged:** Logic & Correctness A F2 (68) and B F1 (74), Error Handling B F1 (66), and Contract & Integration A F1 (70) and B F1 (78) gave S1.
- **Merged:** Logic & Correctness B F2 (68) and Concurrency & State B F2 (72) gave S6.
- **Merged:** Logic & Correctness A F3 (62) and Spec Compliance B F4 (75) gave S7.
- **Merged:** Spec Compliance A F3 (72) and B F3 (88) gave S12.
- **Merged:** Spec Compliance A F6 (80) and B F8 (70) gave OOSA2.
- **Backlog id changed:** the verifier gave OOSS1 the id `e8dcb779`. The orchestrator's hash of file, symbol, bug class, and date gave `f65cf9ee`, which is the one recorded.

## ovid/redesign @ ae243464 — 2026-12-22

Report: `paad/code-reviews/ovid-redesign-2026-12-22-15-59-25-ae243464.md`

Everything was treated as in scope at Ovid's request.

- **Rejected:** none. The verifier confirmed all 21 raw findings.
- **Narrowed:** Error Handling A Finding 1 (78): the crash message covers a panel's close button only at 600px wide and below. Above that, station panels paint over it. The rest is I3.
- **Narrowed:** Contract & Integration A Finding 1 (75) lost its first-choice fix, changing `stationCovers`, because System Info, the system panel, and the compact HUD use it too. Its claim that the language choice can't be reached was also dropped, since the title screen has it. The rest is S3.
- **Narrowed:** Spec Compliance A Finding 2 (72) said nothing uses `.station-btn.secondary`. Refuel's Cancel and Repair's Back use it. The rest is S10.
- **Corrected:** Contract & Integration B Finding 3 (70) left out the `hud-condition-bar-*` line in `vitest.config.js`, which has to go with the deleted tests. The rest is S8.
- **Corrected:** Logic & Correctness A Finding 1 (76): the white label texture is now the first choice, because it needs no palette change. The rest is S7.
- **Merged:** Logic & Correctness B F1 (88), Error Handling B F1 (92), and Concurrency & State B F1 (88) gave I1. Their dev preview parts went to S5.
- **Merged:** Logic & Correctness B F2 (88), with the Return to Title parts of Error Handling B F1 and Concurrency & State B F1, gave I2.
- **Merged:** Spec Compliance A F1 (90) and B F1 (90) gave S1.
- **Merged:** Contract & Integration A F1 (75) and B F2 (76) gave S3.
- **Merged:** Contract & Integration B F4 (64) and Concurrency & State B F3 (72) gave S4.
- **Merged:** Error Handling B F2 (90), with the preview parts named above, gave S5.

## ovid/spanish @ dfa59d42 — 2026-12-22

Report: `paad/code-reviews/ovid-spanish-2026-12-22-19-13-34-dfa59d42.md`

Rejected:

- **Lens:** Logic & Correctness (A, Finding 2)
  - **Where:** `src/game/engine/starmap-math.js:164-165` (`pickStar`)
  - **Claim:** a large unreachable star loses a click on its own centre to a reachable star behind it. The finding was at 60.
  - **Why rejected:** this is the documented behaviour, described in the docstring and commit 865db9b4 and locked by `pick-star.test.js`. The proposed fix could bring back the Proxima and Alpha Centauri fault when zoomed in.
- **Lens:** Contract & Integration (B, Finding 3)
  - **Where:** `tests/unit/i18n-spanish-player-gender.test.js:37-42`, `:75-84`, `:122-146`; `tests/unit/i18n-spanish-glossary.test.js:80-89`
  - **Claim:** the Spanish tests copy language-neutral logic from the French ones. The finding was at 62.
  - **Why rejected:** a refactoring preference with no wrong result, and the guide tells translators to copy these files. The one place the copies differ is S14.
- **Lens:** Concurrency & State (B, Finding 1)
  - **Where:** `tests/unit/i18n-with-params.test.js:75`
  - **Claim:** `afterEach` restores the French message but not the formatter cached from it. The finding was at 62.
  - **Why rejected:** true, but nothing can hit it. No other test in the file formats that key, and Vitest isolates files.
- **Lens:** Spec Compliance (B, Finding 4)
  - **Where:** `src/i18n/locales/es/game-npc.js:96` (`game.npc.notHere`)
  - **Claim:** "Padre Okonkwo no está aquí" lacks its article. The finding was at 66.
  - **Why rejected:** no way was found for a player to see it. It is a defensive refusal, and the calls found pass an NPC who is present.
- **Lens:** Language (es) (Finding 6)
  - **Where:** `dialogue.cole_sol.comply_demand.neutral` (`es/dialogue-cole.js:105`)
  - **Claim:** "Tenemos una historia, tú y yo" is a calque that suggests a story or a romance. The finding was at 62.
  - **Why rejected:** it is current Spanish, and Cole's threat makes the sense clear. The proposal is a preference.
- **Lens:** Language (es) (Finding 7)
  - **Where:** `dialogue.liu_wolf359.ask_tip` (`es/dialogue-station.js:300`)
  - **Claim:** "las cartas están calientes" is a literal copy of the English idiom. The finding was at 60.
  - **Why rejected:** it reads as a gambler's metaphor in Liu's voice, and French keeps the same image. "En racha" moves the luck from the cards to the traders.
- **Lens:** Language (es) (Finding 8)
  - **Where:** `dialogue.vasquez_epsilon.tanaka_advice` (`es/dialogue-cole.js:357`)
  - **Claim:** "Preséntate con constancia" reads as "introduce yourself". The finding was at 60.
  - **Why rejected:** "presentarse" also means to show up, and Vasquez uses it that way in `tanaka_recommendation`. Stiff, but correct.

Changed or merged:

- **Narrowed:** Logic & Correctness B Finding 2 (66) lost its unrestricted match on `está|es|parece` plus an adjective, which gives about 40 false hits. The rest is S16.
- **Lowered:** Spec Compliance A Finding 1 (82) went from Important to a suggestion, because no player sees it. It is in S18.
- **Corrected:** Error Handling B Finding 1 (93) missed two test files that hard-code English and French. The full list is in I1.
- **Corrected:** Spec Compliance B Finding 2 (78): two of its three replacement texts were changed. See S2.
- **Merged:** Logic & Correctness B F1 (78), Error Handling B F2 (92), and Contract & Integration B F2 (88) gave S14.
- **Merged:** Logic & Correctness A F1 (80) and Contract & Integration A F2 (82) gave S17.
- **Merged:** Spec Compliance A F1 (82) and B F6 (70) gave S18.
- **Merged:** Contract & Integration A F3 (78) and Spec Compliance A F2 (72) gave S19.
- **Merged:** Language (fr) F1 (82) and F2 (80) gave S1.

## ovid/spanish @ 08022596 — 2026-12-22

Report: `paad/code-reviews/ovid-spanish-2026-12-22-20-00-25-08022596.md`

Rejected: none. All 17 raw findings held up against the code.

Changed or merged:

- **Moved out of scope:** Spec Compliance A F1 (62), `docs/npcs.md:549-558`. The note was already stale on main, and the branch only reworded and renumbered around it. It is OOSS2. The game fault it describes became OOSS1.
- **Corrected:** Error Handling A F1 (76), `ShipNamingDialog.module.css:38-45`. Its `flex-shrink: 0` isn't needed, and the fix needs a class in the JSX. See S1.
- **Corrected:** Logic & Correctness B F1 (68), `i18n-spanish-player-gender.test.js:65-68`. A bare `*` in the pattern would also flag narration that opens with "está". See S11.
- **Corrected:** Spec Compliance B F1 (78), `es/trade.js:8-11` and `es/danger.js:209`. "MERCANCÍA RESTRINGIDA" is too wide for a badge, and as the label it would be read out twice with the tooltip. Its test row caught only the badges. `danger.warning.restrictedHeading` was added. See S2.
- **Corrected:** Contract & Integration B F1 (85), `jobs.complete.disembarks`. Its texts were kept, but its optional test rule was dropped: widened to the other name placeholders, it gives five false hits. See S3.
- **Corrected:** Contract & Integration B F2 (60), `jobs.board.passengerType` and `cargo.manifest.passengerType`. "Fortuna" became "Persona adinerada". See S4.
- **Corrected:** Language (es) F1 (93), `dialogue.whisper_sirius.authority_intel.layLow`. The text now keeps "instead". See S5.
- **Corrected:** Language (es) F2 (82), `navigation.starMap.label`. "acercar y alejar" went back to "acercar o alejar". See S6.
- **Merged:** Spec Compliance B F1 (78) and Language (es) F6 (63) gave S2.
- **Merged:** Contract & Integration B F1 (85) and Spec Compliance B F2 (74) gave S3.
- **Merged:** Contract & Integration B F2 (60) and Language (es) F5 (66) gave S4.

## ovid/spanish @ c422d355 — 2026-12-23

Report: `paad/code-reviews/ovid-spanish-2026-12-23-07-07-35-c422d355.md`

Rejected: none. All 7 raw findings held up against the code.

Changed or merged:

- **Merged:** Spec Compliance A F1 (80) and Contract & Integration A F1 (78), `docs/new-images.md:963-964`, gave S3. The branch doesn't touch those lines, but it made the sentence false, so it is in scope.
- **Reclassified:** Contract & Integration B F1 (64), `game.quest.tanaka.returnTo`, went from Contract to Translation. The parameter and its caller are correct; only the wording is wrong. See S1.
- **Narrowed:** Contract & Integration A F2 (64), `tanaka-supply-runs.test.js:47-48` and `dialogue-traders-french.test.js:54`. It also asked for a change to section 6 of the language guide, which the test fix makes unnecessary. See S4.

## ovid/sound @ 2270e602 — 2026-12-23

Report: `paad/code-reviews/ovid-sound-2026-12-23-09-26-00-2270e602.md`

Rejected:

- **Spec Compliance A F1 (62)**, `src/sound/index.js:103-104`. Claim: a settings change no longer cancels the background preview, though line 294 of the plan says it does. Rejected because commit 6bd691af changed this on purpose, with a test, and the design asks only that the hum plays for 4 seconds. The code is right; one sentence of a finished plan is out of date.
- **Language (fr) F2 (60)**, `sound.volumeValue` (`src/i18n/locales/fr/sound.js:6`). Claim: the space before `%` is U+00A0, while the other French entries use U+202F. Rejected because U+00A0 is also correct French, and the text is only read out, never drawn.

Changed or merged:

- **Merged:** Logic & Correctness A F1 (66) and B F1 (65), Error Handling A F1 (70) and B F1 (72), Concurrency & State A F2 (68) and B F1 (72), and Spec Compliance B F2 (72) gave S1.
- **Corrected:** Error Handling A F1 (70), `src/sound/jump-sound.js:17-23`. It said up to 4 s could remain before the thump after hiding during travel. At most 3 s can. See S1.
- **Corrected:** Contract & Integration A F1 (62), `src/sound/index.js:116-123`. Calling `engine.unlock()` before `engine.play()` would do nothing in the failing case, and fewer browsers are affected than it said. See S2.
- **Corrected:** Concurrency & State A F1 (70), `src/sound/sound-settings.js:69-78`. Merging into the stored value on write loses the session's choices when storage is unavailable. The report uses its alternative, a `storage` listener. See S3.

## ovid/tutorial @ dcadd4b4 — 2026-12-23

Report: `paad/code-reviews/ovid-tutorial-2026-12-23-10-58-14-dcadd4b4.md`

Rejected:

- **Spec Compliance A F1 (62)**, `tutorial.skipped` and `tutorial.skippedOnMap` (`src/i18n/locales/en/tutorial.js:38` and `:40`, `es/tutorial.js:42` and `:44`, `fr/tutorial.js:42` and `:44`). Claim: the skip notice writes "achievements", "settings", and "star map" as plain words, though the spec says button names come from the buttons' own messages. Rejected because the text matches the plan's English draft word for word, and the spec's rule is in the list about step text. The wording is correct in all three languages, so the only risk is a future rename.
- **Spec Compliance A F2 (60)**, `docs/adding-a-language.md:143`. Claim: the guide's play-through list doesn't mention the tutorial. Rejected because the plan asks for a guide update only if something in it became wrong, and nothing did. Anyone following the list starts a new game, where the tutorial appears by itself.
- **Language (es) F1 (60)**, `tutorial.buyMedicine` (`src/i18n/locales/es/tutorial.js:23`). Claim: "se venden a mejor precio" can be read as "cheaper". Rejected because the current translation is also correct. The paragraph before it says to buy something to sell in another system, so the seller's reading is the natural one.

Changed or merged:

- **Merged:** Logic & Correctness B F1 (90), Error Handling B F1 (93), Contract & Integration B F1 (92), and Concurrency & State B F1 (92) gave I1.
- **Merged:** Contract & Integration A F2 (80), Contract & Integration B F3 (70), and Spec Compliance B F7 (68) gave S9.
- **Merged:** Logic & Correctness A F1 (85) and Spec Compliance A F3 (65) gave S11.
- **Split:** Spec Compliance B F5 (66) is OOSA2, and the bug it describes is credited in I3 with Contract & Integration B F2 (85).
- **Corrected:** Spec Compliance B F5 said a mouse click on the HUD bar closes the settings menu first. It doesn't, because `useClickOutside` ignores `[data-mobile-hud]`. See I3.
- **Corrected:** Contract & Integration B F2 suggested limiting the raised layer to a running tutorial. That isn't enough by itself. See I3.
- **Corrected:** Concurrency & State A F1 (76) said the box returns showing its trading step. It shows whichever step was unfinished. See S1.
- **Corrected:** Concurrency & State B F3 (72) applies only to a replay during a running tutorial. See S5.
- **Corrected:** Error Handling B F2 (68). Losing the instructions is a regression only for the one showing at the start of a new game. See S2.
- **Corrected:** Spec Compliance B F3 (72). A phone player does see the medicine advice while docked. See S7.

## ovid/jumps @ f158adbf — 2026-12-23

Report: `paad/code-reviews/ovid-jumps-2026-12-23-13-09-12-f158adbf.md`

Rejected:

- **Spec Compliance A F1 (60)**, `src/game/render-config.js:342`. Claim: the ship's amber halo is no more distinct from the new M stars than the old red ship was from the old ones. Rejected because it can't be confirmed by reading. It rests on one colour distance, and leaves out the ship's size, near-white core, trail, lit lane, and motion. Only one star in the data is an M0. A look at a jump in the browser would settle it.
- **Spec Compliance A F2 (65)**, `src/game/render-config.js:341`. Claim: the comment "unlike any lane colour" is false beside the Sol Sphere tint in the Regions view. Rejected because the two colours are still clearly different, and the jumped lane is always drawn in a fuel colour.
- **Spec Compliance A F3 (65)**, `src/game/engine/jump-effects.js:93-100`. Claim: `docs/specs/jump-animation/` still requires a glowing red ship. Rejected because d2274de3 replaced it on purpose. DEVELOPMENT.md says the folder holds older specs, kept for property-test tags, and no test cites this one.
- **Spec Compliance B F3 (62)**, `src/game/engine/stars.js:454-460`. Claim: Sirius grows to 223 px, so its name sits in the bright core and is hard to read. The geometry is right, but the harm isn't confirmed: the same commit draws names over the stars with a dark outline for this case, and the proportional limit is deliberate. A close-up screenshot of Sirius would settle it.

Changed or merged:

- **Merged:** Contract & Integration B F2 (60) and Spec Compliance B F5 (66) gave S8.
- **Corrected:** Logic & Correctness A F1 (66), `src/game/engine/jump-effects.js:68`. It counted 30 lanes drawn before the light, 32 after, and 8 ties. With the drift and both directions, it is 75, 54, and 11 that swap partway, of 140 jumps. See S3.
- **Narrowed:** Logic & Correctness B F1 (74), `src/game/engine/stars.js:453`. It said the smallest size is inflated too. At the default zoom the worst case is 6%. It also missed that the fix needs changes to the test mocks. See S4.
- **Corrected:** Logic & Correctness B F2 (70), `src/game/engine/starmap-math.js:85`. Its first fix, dropping the head start and gap for pinned labels, only returns to main's behaviour. See S1.
- **Narrowed:** Concurrency & State A F1 (74), `src/game/engine/game-animation.js:449`. A single key press or zoom click is a one-frame blip; the shake needs a held key. See S5.
- **Lowered:** Spec Compliance B F1 (72), `src/game/render-config.js:199`, from Important to Suggestion. It affects an average of 0.75 names at any moment. See S2.
- **Corrected:** Spec Compliance B F2 (74), `src/game/render-config.js:80`. Its star counts included companions, which aren't drawn, and the gain applies to sRGB values, not linear ones. See S6.

## ovid/jumps @ d98ffcf2 — 2026-12-23

Report: `paad/code-reviews/ovid-jumps-2026-12-23-15-11-44-d98ffcf2.md`

No finding was rejected in full.

Rejected in part (the rest of the finding is in the report):

- **Spec Compliance A F1 (65)**, `src/game/engine/game-animation.js:631-641`. Claim: the fix is to recompute the side view in `onFrame`. Rejected because `onFrame` runs after the camera is placed. A turn first seen on the zoom's last frame would update `_framedAspect` without moving the camera, so travel would never refit; in simulation that left 31 of 70 lanes with a star off screen. The report checks before the camera is placed. See S1.
- **Spec Compliance B F3 (62)**, `src/game/render-config.js:282`. Claim: another fix is to cap every star at a size that clears its name. Rejected because the cap in proportion to radius is deliberate, and `star-sizes.test.js` tests it. See S3.
- **Spec Compliance B F3 (62)**, the same finding. Claim: Sol's name is in the faint halo. Rejected as overstated: the glow there is 77 down to 32 of 255, or about 123 down to 51 after the gain.

Changed or merged:

- **Merged:** Contract & Integration B F1 (62) and Spec Compliance B F2 (68) gave S2.
- **Raised:** Spec Compliance A F1, from 65 to 79, after simulation. Its distances are the worst case, not typical. See S1.
- **Corrected:** Contract & Integration B F1. The two dialogue comments were already wrong on main. See S2.
- **Corrected:** Spec Compliance B F3, and raised from 62 to 66. Sirius's glow is 182 down to 93, not 185 down to 90, and Altair and Procyon are affected too. See S3.
- **Reclassified:** Spec Compliance B F1 (88), tagged as an out-of-scope addition, is S4, because the user asked that nothing be out of scope.

## ovid/nits @ 7ae875ac — 2026-12-23

Report: `paad/code-reviews/ovid-nits-2026-12-23-17-24-18-7ae875ac.md`

Rejected:

- **Error Handling & Edge Cases A F1 (60)**, `src/features/danger/DoubleClickGuard.jsx:28-32`. Claim: a dropped click doesn't restart the wait, so a third rapid click commits an unread choice. Rejected because that is the plan's design (Task 3 Step 3: a too-soon click "doesn't restart the wait"), and the spec promises protection only from a double-click and for the first 500 ms. With the proposed fix, a player clicking steadily faster than 500 ms would never get through.
- **Contract & Integration A F1 (62)**, `src/features/danger/DoubleClickGuard.jsx:28-31` with `src/hooks/useGameSound.js:39-50`. Claim: a click the guard drops still plays the click sound. Rejected because, though true, it is the sound design's intent: `docs/superpowers/specs/2026-12-23-procedural-sound-design.md:77` puts the listener on `document` so that a handler that stops propagation can't silence it. The tick marks a press, not an accepted choice.
- **Spec Compliance A F1 (62)**, `src/features/danger/DoubleClickGuard.jsx:17-19` with `src/App.jsx:216-227`. Claim: a second encounter opened over an outcome gets neither the 500 ms wait nor title focus. Rejected because no player can reach it: jumps start from `SystemPanel`, which is hidden in the `ENCOUNTER` view, and the only other caller is the dev panel, which production builds drop. The comment at `src/hooks/useEncounterOrchestration.js:95` still says the player may jump from an outcome.

Changed or merged:

- **Merged:** Logic & Correctness B F2 (66), Error Handling & Edge Cases B F1 (79), Contract & Integration B F2 (64), and Concurrency & State B F1 (78) gave I1.
- **Merged:** Logic & Correctness B F1 (72), Error Handling & Edge Cases B F2 (68), and Concurrency & State B F2 (76) gave S1.
- **Merged:** Logic & Correctness B F3 (64), Contract & Integration B F1 (72), and Spec Compliance B F2 (78) gave S2.

## ovid/nits @ 44e57d70 — 2026-12-23

Report: `paad/code-reviews/ovid-nits-2026-12-23-17-37-11-44e57d70.md`

Rejected:

- **Concurrency & State A F1 (74)**, `src/App.jsx:706` with `src/App.jsx:767-774`. Claim: an encounter choice that costs days can open a narrative event outside the click guard, so the second half of a double-click answers it unread. Rejected because the outcome manager's `updateTime` is wired to `updateTimeWithChecksHeld` (`src/game/state/game-coordinator.js:605`), which holds back time and condition events until the next passage of time or jump arrival. The verifier found no other way for an encounter click to queue a narrative event. The same gap for a double-click on Jump or Dock is real and already in `docs/backlog.md` ("A narrative event can take a choice the player never read").

Changed or merged:

- **Merged:** Contract & Integration B F1 (88) and Spec Compliance B F1 (92) gave S1.
- **Reclassified:** Spec Compliance B F1, from a deviation to a contract finding. The plan asks only for the test to be named in that section, and it is; the fault is where the row went.

## ovid/remove-star-map-button @ 880e917e — 2026-12-23

Report: `paad/code-reviews/ovid-remove-star-map-button-2026-12-23-19-03-46-880e917e.md`

Rejected:

- **Spec Compliance B F1 (75)**, `docs/superpowers/specs/2026-12-23-tutorial-design.md:71`, `:80-82`. Claim: the spec doesn't record that the docked `pick` text leaves out `tutorial.pickPanel`. Rejected as a documentation nit: main leaves it out too, `docs/superpowers/plans/2026-12-23-tutorial.md:28` records why, and the sentence appears as soon as Routes opens the map.
- **Logic & Correctness B F1 (62)** and **Error Handling & Edge Cases B F1 (62)**, `tests/unit/station-screen.test.jsx:64-69` and `tests/integration/docked-star-map.integration.test.jsx:103`. Claim: "offers Undock as the only way out" checks only that no button is named "Star map", so a second button under another name would pass. Rejected as a test nit: the claim is accurate, but the test catches the button coming back, which is what it was written for, and no current behavior is wrong. Asserting that the row's buttons equal `['Undock']` is a fair optional tidy-up.

Rejected in part (the rest of the finding is in the report):

- **Contract & Integration A F1 (95)**, `src/features/tutorial/Tutorial.module.css:29-37`. Claim: starting the box shrunk for those steps is a fix. Rejected because Routes is still covered at 1280x630, and it does nothing about the Trade panel. See I1.
- **Error Handling & Edge Cases A F1 (95)**, `src/features/tutorial/Tutorial.module.css:29-38`. Claim: keeping `.beside-panel` clear of the Quick Access row is a fix. Rejected because it does nothing about the Trade panel and leaves too little room in short windows. See I1.
- **Concurrency & State A F1 (80)**, `src/App.jsx:373-375`. Claim: the `isMobile` split preserves something nothing can show, so delete it. Rejected because the colony on desktop still shows the kept panel. See S1.
- **Contract & Integration B F1 (70)**, `src/i18n/locales/en/tutorial.js:36`. Claim: the way to the two buttons is now through the bar and Routes. Rejected as the only way, since Undock takes one tap. See S2.
- **Contract & Integration B F1 (70)** and **Spec Compliance B F3 (66)**, tutorial spec `:80` and `:89`. Claim: the last step's text breaks these rules. Rejected because it says the buttons are on the star map, which is all `:89` asks. See S2.
- **Spec Compliance A F2 (70)** and **Spec Compliance B F2 (70)**, `docs/plans/2026-12-22-retheme-station-design.md:139`, `:175`. Claim: these lines are stale. Rejected because they are a finished work list and a list of strings that were new then. See S4.

Changed or merged:

- **Merged:** Logic & Correctness A F1 (95) and F2 (90), Error Handling & Edge Cases A F1 (95), and Contract & Integration A F1 (95) gave I1.
- **Merged:** Contract & Integration B F1 (70), Spec Compliance A F1 (68), and Spec Compliance B F3 (66) gave S2.
- **Merged:** Contract & Integration B F3 (65) and Spec Compliance A F3 (65) gave S3.
- **Merged:** Contract & Integration B F2 (65), Spec Compliance A F2 (70), and Spec Compliance B F2 (70) gave S4.
- **Corrected:** Logic & Correctness A F1. Routes is clear of the box at 820 high only in English; in Spanish and French it is covered at 860. See I1.
- **Raised:** Concurrency & State A F1, from 80 to 85, after the verifier reproduced it. See S1.
- **Raised:** Contract & Integration B F1, from 70 to 72, after the verifier followed both paths in a browser. See S2.

## ovid/fileoverview @ d6e1dc81 — 2026-12-24

Report: `paad/code-reviews/ovid-fileoverview-2026-12-24-00-43-19-d6e1dc81.md`

Rejected:

- **Error Handling & Edge Cases A F2 (65)**, `eslint.config.mjs:133-134`. Claim: an unclosed overview comment passes in CSS and HTML. Rejected because, although lint passes it, Prettier and the Vite build both fail on it, and `make all` runs both.
- **Error Handling & Edge Cases A F3 (66)**, `eslint.config.mjs:134`. Claim: an overview whose text starts on the line after the tag is rejected with a misleading message. Rejected because the limit is deliberate, fails loudly, and the message shows the accepted form.
- **Logic & Correctness A F5 (64)**, **Error Handling & Edge Cases A F4 (68)**, and **Contract & Integration A F6 (60)**, `src/game/utils/seeded-random.js:3`. Claim: "Game code uses this instead of Math.random" ignores `scene.js`. Rejected because the sentence states a convention about game outcomes, which holds. The exception is decorative, set in lint, and documented in CLAUDE.md.
- **Logic & Correctness A F4 (68)**, `src/game/engine/wormholes.js:2-3`. Claim: only lanes from the current system are coloured by fuel, and critical damage turns them red too. Rejected as loose shorthand: a ship can jump only from where it is, and `updateConnectionColors` documents the rest.
- **Logic & Correctness A F6 (62)** and **Spec Compliance A F5 (62)**, `src/game/state/managers/repair.js:2-3`. Claim: cannibalizing has no "can't pay" check. Rejected because the overview says who the emergency repairs are for, and isn't an eligibility rule.
- **Logic & Correctness A F7 (60)**, `src/game/game-information-broker.js:2-4`. Claim: "calculations over state it is given" hides that `cleanupOldIntelligence` deletes entries. Rejected because it is an omission, not a false statement, and the method's name and doc say so.
- **Contract & Integration A F7 (60)**, `src/game/game-information-broker.js:3-4`. Claim: TradingManager, not InfoBrokerManager, stores what the player learns. Rejected because InfoBrokerManager does cause the store, through its `updatePriceKnowledge` capability.
- **Contract & Integration A F4 (63)**, `src/game/data/danger-events.js:2`. Claim: the module registers nothing; GameCoordinator does. Rejected as shorthand for the list that gets registered.
- **Contract & Integration A F5 (62)**, `src/game/data/cole-missions.js:2-3`. Claim: the wording of Cole's offers is in the catalogs. Rejected because `buildColeFavorOffer` picks which lines make up the offer, and the catalog keys are plain to see.
- **Error Handling & Edge Cases B F4 (65)**, `src/components/BootFailure.jsx:2-3` and `src/error-reporting.js:2-3`. Claim: encounter crashes go to EncounterErrorBoundary, not ErrorBoundary. Rejected because these only say "not this file", and EncounterErrorBoundary's own overview states the exception.
- **Contract & Integration B F9 (64)** and **Spec Compliance B F9 (62)**, `src/features/danger/OutcomePanel.jsx:2-4`. Claim: "works nothing out for itself" is too strong. Rejected because what the panel does work out is presentation; it decides no results.

Rejected in part (the rest of the finding is in the report):

- **Concurrency & State A F2 (80)**, `src/game/state/managers/save-load.js:2-4`. Claim: this overview needs changing too. Rejected because it is true: the manager does turn a stored save into a playable state or a refusal, by delegating. See S6.
- **Error Handling & Edge Cases B F2 (88)**, `src/components/ErrorBoundary.jsx:2-3`. Claim: someone could pass `onCaughtError` and lose the logging. Rejected because that is a React 19 option, and the project is on 18.3.1. See S4.

Changed or merged:

- **Merged:** Logic B F1 (96), Error Handling B F1 (95), Contract B F1 (95), Concurrency B F1 (93), Spec Compliance A F1 (95), and Spec Compliance B F1 (92) gave I1.
- **Merged:** Logic B F2 (88), Contract B F3 (88), and Spec Compliance B F2 (90) gave S2.
- **Merged:** Contract B F4 (88) and Spec Compliance B F4 (85) gave S3.
- **Merged:** Error Handling B F2 (88), Contract B F5 (82), and Spec Compliance B F3 (85) gave S4.
- **Merged:** Logic B F5 (85), Contract B F2 (88), and Spec Compliance B F6 (80) gave S5.
- **Merged:** Logic A F1 (85), Contract A F2 (70), Concurrency A F2 (80) and F4 (62), and Spec Compliance A F3 (72) gave S6.
- **Merged:** Logic B F3 (85), Concurrency B F2 (62), and Spec Compliance B F7 (72) gave S7.
- **Merged:** Logic A F2 (82) and Contract A F1 (75) gave S8.
- **Merged:** Logic B F4 (80) and Contract B F8 (74) gave S9.
- **Merged:** Logic A F3 (70), Error Handling A F6 (64), Contract A F3 (68), Concurrency A F3 (70), and Spec Compliance A F2 (80) gave S10.
- **Merged:** Logic B F7 (62) and Spec Compliance B F5 (80) gave S11.
- **Merged:** Contract B F7 (75) and Spec Compliance B F8 (72) gave S12.
- **Merged:** Logic B F6 (72), Error Handling B F3 (72), and Contract B F6 (72) gave S13.
- **Merged:** Error Handling A F5 (66) and Spec Compliance A F4 (68) gave S14.
- **Kept in scope:** S4, S5, and S7 repeat a claim main already made. They stay in scope because the branch made each one the file's official overview, which lint requires and the viewer will show to players.
- **Fix corrected:** S6 (two proposals kept the false half about SaveLoadManager), S8 (the project's own ban on static `../` imports has no test case either), and S14 (`SAVE_FAILED` carries no data).
- **Fix shortened:** S2, S7, S12, and S13, so that they don't list the file's contents. S5 no longer says "over the star map", because the colony fills the screen on a phone.
- **Corrected:** Concurrency A F1, whose rule is at line 105 of the spec, not 91 (S15).

## ovid/fileoverview @ 04cc2d3a — 2026-12-24

Report: `paad/code-reviews/ovid-fileoverview-2026-12-24-01-03-20-04cc2d3a.md`

Rejected:

- **Logic & Correctness A F2 (70)** and **Contract & Integration A F3 (60)**, `src/game/engine/wormholes.js:2-3`. Claim: only lanes from the current system are coloured by fuel, the rest are plain or tinted by region, and critical damage turns lanes red too. Rejected again: a ship can jump only from where it is, so the wording is loose, not false, and the region tint is an omission.
- **Logic & Correctness A F3 (60)** and **Contract & Integration A F2 (62)**, `src/game/utils/seeded-random.js:3`. Claim: "Game code uses this instead of Math.random" ignores `scene.js`. Rejected again: the convention holds for everything that affects play. The one exception is a decorative starfield, set in lint and documented in CLAUDE.md.
- **Logic & Correctness B F4 (64)**, `src/features/tutorial/Tutorial.module.css:2-3`. Claim: beside a station panel the box covers the Routes button it names. Rejected because the overview states the purpose of the positioning, not a result for every layout. The file's own comment and `tutorialText.js` handle the exception.
- **Error Handling & Edge Cases A F1 (68)**, `eslint.config.mjs:573-584`. Claim: the text-only block applies `no-irregular-whitespace` to CSS, HTML, and shell files, where inline disables don't work. Reproduced, but rejected: JSX text gets the same rule, the message is accurate, no tracked file triggers it, and CSS has `\00a0` and HTML has `&nbsp;`.
- **Error Handling & Edge Cases A F2 (60)**, `eslint.config.mjs:136` and `:139`. Claim: a `#!` line with a Windows line ending makes the rule reject a correct overview. Reproduced, but rejected: Prettier rejects such files and bash can't run the scripts, so the project doesn't work on such a checkout anyway.
- **Error Handling & Edge Cases B F1 (66)**, `src/components/BootFailure.jsx:2-3` and `src/error-reporting.js:3`. Claim: encounter crashes go to EncounterErrorBoundary, and crashes outside rendering go to `error-reporting.js`. Rejected again: both sentences only say "not this file", and the other files' overviews state the exceptions.
- **Contract & Integration B F2 (66)**, `src/features/station/StationPeople.module.css:1`. Claim: the overview omits that StationMenu borrows its row styles and that the colony shows the list too. Rejected as an omission; the comment above `.station-row` says the shape is shared.
- **Contract & Integration B F5 (60)**, **Concurrency & State B F1 (62)**, and **Spec Compliance B F3 (60)**, `src/hooks/useGameSound.js:2-3`. Claim: the hook doesn't trigger the encounter alert or jump sounds. Rejected because the overview doesn't say it does: "interface sounds and background sound" fits what the hook plays, and its JSDoc says where the others are played.
- **Concurrency & State A F2 (63)**, `src/game/game-information-broker.js:2-4`. Claim: `cleanupOldIntelligence` deletes entries, and TradingManager owns the stored prices. Rejected again: the deletion is an omission, and InfoBrokerManager does cause the store.
- **Concurrency & State A F3 (60)**, `docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md`. Claim: a jump could start between the click on Enter the Matrix and the end of the viewer's download. Rejected because no viewer code exists to confirm it, and the spec is silent on this rather than wrong. Worth settling when the viewer is built, for example by covering the game as soon as the button is pressed.
- **Spec Compliance B F2 (66)**, `src/features/danger/ConditionStatus.jsx:2-3`. Claim: Combat and Distress Call draw their own readings. Rejected because the overview says "status grids", and both status grids that show ship condition use it.

Rejected in part (the rest of the finding is in the report):

- **Spec Compliance A F1 (74)**, `src/game/state/managers/dialogue.js:5-10`. Claim: the overview keeps a "Responsibilities" list, against the branch's own Style rule, as do `npc-data.js` and `dialogue-trees.js` more mildly. Rejected as style, because nothing in the list is false. See OOSS1.

Changed or merged:

- **Merged:** Logic A F1 (75), Contract A F1 (72), and Concurrency A F1 (72) gave S1.
- **Merged:** Logic B F2 (70), Contract B F3 (68), and Spec Compliance B F1 (88) gave S3.
- **Merged:** Logic B F3 (66) and Contract B F4 (64) gave S4.
- **Merged:** Logic B F5 (61) and Contract B F1 (74) gave S5.
- **Reversed:** S1 was rejected at d6e1dc81 as shorthand. It is never true of the file, and it gives the action to the wrong owner.
- **Kept in scope:** S2, S3, S5, and S6 repeat text already on main. They stay in scope because the branch made each one the file's official overview.
- **Fix corrected:** S3 (two other endgame screens use plain buttons) and S4 (cooperating can also raise standing).
- **Fix reworded:** S1, S2, S5, S6, and S7. S1 also corrects the older comment in the same file.

## ovid/matrix @ 4ae690ae — 2026-12-24

Report: `paad/code-reviews/ovid-matrix-2026-12-24-10-09-22-4ae690ae.md`

Rejected:

- **Contract & Integration B F3 (62)**, `tests/unit/i18n-catalogs.test.js:51`. Claim: `matrix.region.` skips the unused-key check on the strength of a test that doesn't exist. Rejected because all 8 region ids match the catalogs today, and a missing test is not a bug. It is also partly wrong: "moving through the real map" in `matrix-panel.test.jsx` draws every region's name through `t()`, which throws on a missing key. Only the `about` texts of regions it doesn't open are unchecked.
- **Spec Compliance B F6 (65)**, `src/features/matrix/load-viewer.js:8-48`. Claim: replacing dead stylesheet links is an addition nobody asked for. Rejected because the plan promises that reopening after a failed download starts a new attempt, and Vite never asks again for a stylesheet that failed. It touches only same-origin links with no readable rules.
- **Language (fr) F2 (62)**, `matrix.region.screens.about`, `src/i18n/locales/fr/matrix.js:78`. Claim: "L’écran-titre" should be "L’écran titre", as in `endgame.js:120`. Rejected because both spellings are correct French for the same term.

Rejected in part (the rest of the finding is in the report):

- **Error Handling & Edge Cases B F2** and **Logic & Correctness B F2**, `scripts/code-map-regions.js`. Claim: a new manager landing in "Game state and saves" is a misfiling. Rejected because the spec wants each folder to have a default region. Only a new top-level folder is a problem. See S1.

Changed or merged:

- **Merged:** Logic B F2 (85), Error Handling B F2 (80), Contract B F1 (88), and Spec Compliance B F3 (78) gave S1.
- **Merged:** Error Handling A F3 (62), Error Handling B F1 (70), and Concurrency A F2 (72) gave S6.
- **Merged:** Logic B F4 (62) and Contract B F2 (68) gave S11.
- **Merged:** Logic A F3 (60) and Contract A F2 (60) gave S17.
- **Merged:** Spec Compliance A F3 (72) and Spec Compliance B F4 (66) gave S8.
- **Split and merged:** Spec Compliance B F5 (88) went into OOSA1 and OOSA2, with Spec Compliance A F1 (88) and F2 (82).
- **Fix corrected:** I1 (hold on a real drag or the wheel; ignoring presses just after a move would also ignore real drags), I2 (compare only with a star directly under the pointer), S1 (add a test, don't delete the row), S2 (correct the spec, don't split the download), S10 (catch inside `show`), S11 (keep the wait after a click that opens something), and S13 (don't rebuild the scene).
- **Fix extended:** S9 (mock `console.error` in the test), S15 (update the panel test), and S18 (add a glossary row).

## ovid/matrix @ 1c316980 — 2026-12-24

Report: `paad/code-reviews/ovid-matrix-2026-12-24-10-46-30-1c316980.md`

Rejected:

- **Language (es) F2 (60)**, `matrix.up`, `src/i18n/locales/es/matrix.js:7`. Claim: "Subir" on a button reads as "Upload", so it should be "Subir un nivel". Rejected because the current translation is also correct: "subir" means to go up, there is nothing to upload in the viewer, and `matrix.source.failed` uses the same verb. The longer label is a preference.

Changed or merged:

- **Merged:** Logic A F1 (76) and Concurrency A F1 (66) gave S1.
- **Merged:** Error Handling B F1 (82) and Contract B F1 (85) gave OOSS1.
- **Moved out of scope:** OOSS1. Both specialists anchored it to `src/hooks/useFocusTrap.js:18-22`, which this branch wrote. The fault is in `ShipNamingDialog.jsx:47`, which it didn't touch, and `main` behaves the same.
- **Fix corrected:** S2 (scale both zoom limits, don't store a ratio), S3 (clear the fade only for names that leave), S8 (a separate test, because the Escape test asserts that the viewer stays open), and OOSS1 (fix the dialog, not the shared guard).
- **Fix narrowed:** S6 (a lower radius helps only in part on a phone).

## ovid/matrix @ eeed8ae7 — 2026-12-24

Report: `paad/code-reviews/ovid-matrix-2026-12-24-11-09-47-eeed8ae7.md`

Rejected: none. The agents raised one finding, and the verifier kept it.

Changed or merged:

- **Kept in scope:** S1. The branch didn't touch the backlog entry, but its fix in 1c316980 made the entry false.

## ovid/comments @ 13939585 — 2026-12-24

Report: `paad/code-reviews/ovid-comments-2026-12-24-13-34-53-13939585.md`

Rejected: no whole finding. These parts of Spec Compliance B's two findings were dropped:

- **Spec Compliance B F2 (68)**, `tests/unit/narrative-event-cooldown.test.js:77`. Claim: the test can't fail and lacks an `XXX`. Rejected because it can fail: if the cooldown broke, `checkEvents` would return `dock_generic_rumor` and the assertion would run.
- **Spec Compliance B F2 (68)**, `info-broker-utils-purity.property.test.js`, `info-broker-purchase-feedback.test.jsx`, `inspection-outcomes.property.test.js`, and `inspection-probability-scaling.property.test.js`. Claim: the same. Rejected because they are weak or conditional, but not shown to be unable to fail, and `docs/backlog.md` describes each one.
- **Spec Compliance B F1 (88)**, `src/game/game-events.js:86`. Claim: the `break` needs a comment. Rejected because a missing comment isn't a bug, and the deleted one was false.

Changed or merged:

- **Merged:** Contract B F4 (62) and Concurrency B F1 (85) gave I2.
- **Merged:** Logic A F2 (72), Error Handling A F3 (68), and Spec Compliance A F1 (70) gave S1.
- **Merged:** Logic A F1 (72), the comment half of Contract A F3 (72), and Spec Compliance A F2 (68) gave S2.
- **Merged:** Error Handling A F2 (74), Contract A F4 (72), and Concurrency A F1 (78) gave S3.
- **Merged:** Logic B F1 (75), Error Handling B F1 (80), Contract B F1 (72), and Concurrency B F2 (80) gave S4.
- **Merged:** Contract B F3 (65) and Concurrency B F3 (68) gave S12.
- **Split:** Contract A F2 into S6 and OOSS4, F3 into S2 and OOSS2, and F5 into S7 and OOSS3. The comment is in scope; the runtime bug is on `main` too.
- **Fix corrected:** S1 (don't guard `updateCargo` or `updateShipCondition`, which the game itself calls), S2 (not "how old the prices are": known prices are recalculated without changing `lastVisit`), I1, S5, S6, S7, S8, and S13 (reworded), S14 (narrowed to two files), and OOSS1 (names the test that pins the current value).
- **Severity:** S13 lowered from Important to Suggestion, because following it causes no defect.
- **Moved in scope:** S13. The branch didn't touch the backlog entry, but deleting the comments made it false.
- **Class changed:** S9, S10, and OOSS5 came from the Security lens. They are false comments in a game with no server or accounts, so they are Contract.

## ovid/comments @ e14af53c — 2026-12-24

Report: `paad/code-reviews/ovid-comments-2026-12-24-14-08-47-e14af53c.md`

Rejected: no whole finding. These parts were dropped:

- **Logic & Correctness A F1 (82), Spec Compliance A F1 (80), and Spec Compliance B F1 (76)**, `src/game/state/managers/outcome.js:302-327`. Claim: report the kidnapped job as a `failedJobs` entry, so the existing "job failed" line shows its cost. Rejected because that line says the job's cargo is gone, and `failedJobs` is documented as jobs that lost their cargo.
- **Logic & Correctness A F1 (82), Spec Compliance A F1 (80), and Spec Compliance B F1 (76)**, `src/game/state/managers/outcome.js:317`. Claim: move the job's faction loss out of `kidnapFactionRep`. Rejected because it isn't needed if the new record leaves `factionRep` empty, and it would break the `civilians: -11` assertion at `tests/unit/outcome-manager.test.js:107`.
- **Contract & Integration A F1 (88)**, `src/game/state/managers/outcome.js:303-304`. Claim: the new inline comment covers only karma and factions. Rejected because the sentence is true; the test name and `apply`'s doc are what overclaim.
- **Error Handling & Edge Cases B F1 (64)**, `src/main.jsx:26`. Claim: the doc should end "the title screen then says why". Rejected because unreadable browser storage shows no message, as `docs/backlog.md` records.

Changed or merged:

- **Merged, then split:** Logic A F1 (82), Logic B F2 (80), Contract A F1 (88), Spec Compliance A F1 (80), and Spec Compliance B F1 (76) gave S1, OOSS1, and OOSS2. Cole's jobs never close a board, so the two losses hit different jobs and can be fixed separately.
- **Split:** Logic B F1 into S3 and OOSS4, Concurrency B F1 into S4 and OOSS5, and Spec Compliance A F3 into S7 and OOSS6. The part this branch wrote is in scope; the older part is not.
- **Fix corrected:** S3 (goes by the entry's age, not a visit), S4 (reworded), S5 (last clause dropped), OOSS1 (its own field and message), OOSS2 (names the flag and message the notice needs), OOSS3 (says what the change does to a debt re-borrowed inside a period), and OOSS6 (adds systems with no entry or only orbited).

## ovid/comments @ d2d8504d — 2026-12-24

Report: `paad/code-reviews/ovid-comments-2026-12-24-14-34-52-d2d8504d.md`

Rejected: no whole finding. These parts were dropped:

- **Error Handling & Edge Cases A F1 (75)**, `src/game/state/managers/debt.js:169-173`. Claim: resetting the interest day in `borrow` when debt was 0 would also fix it. Rejected because clearing the debt and borrowing again on the same day would restart the period with no day passing, and debt from fines and station fees would be missed.
- **Contract & Integration A F1 (64)**, `src/game/state/managers/debt.js:169-173`, and **Concurrency & State A F1 (72)**, `:170-173`. Claim: starting the period in `updateDebt` when debt goes from 0 to above 0 would also work. Rejected for the same same-day loophole.
- **Logic & Correctness B F2 (64)**, `src/game/state/managers/debt.js:171-174`, and **Spec Compliance A F1 (70)**, `:169-173`. Claim: accepting the one-time charge is also reasonable. Not adopted, because the repair is one statement and broke no related test.
- **Logic & Correctness A F2 (72) and Contract & Integration A F2 (80)**, `src/game/state/managers/outcome.js:21-22`. Claim: reword the sentence to list the three exceptions. Rejected because the comment beside the wiring already says it, and the comment rules want a fact in one place.
- **Concurrency & State B F1 (72)**, `src/features/station/StationMenu.jsx:164-170`. Claim: probably out of scope. Rejected because the branch adds a kind of notice to the queue, so a kidnapping plus a missed deadline now loses one where `main` queued only one.
- **Spec Compliance A F2 (64)**, `docs/plans/2026-12-01-npc-services.md:1394`. Claim: date the whole change 2026-12-24. Rejected because the checkpoint half changed on 2026-12-14.

Changed or merged:

- **Merged:** Logic A F1 (80), Logic B F2 (64), Error Handling A F1 (75), Contract A F1 (64), Concurrency A F1 (72), Security A F1 (78), and Spec Compliance A F1 (70) gave S1.
- **Merged:** Logic B F1 (78) and Concurrency A F2 (66) gave S2.
- **Merged:** Logic A F2 (72) and Contract A F2 (80) gave OOSS1.
- **Disagreement settled:** Spec Compliance B called the plan line a dated plan and not a finding; Spec Compliance A reported it. Kept as S6, because the repo amends such documents and the line records a decision the branch reversed.
- **Moved in scope:** S4 and S6. The branch touched neither line, but it made both worse.
- **Fix corrected:** S2 (adds the field's doc in `game-state.d.ts`), S5 (reworded), S6 (gives both dates), and OOSS1 (delete, don't reword).
- **Class kept:** S1 also came from the Security lens. It gives an attacker nothing, so it stays Logic.

## ovid/comments @ e1846185 — 2026-12-24

Report: `paad/code-reviews/ovid-comments-2026-12-24-14-54-19-e1846185.md`

Rejected: no whole finding. These parts were dropped:

- **Logic & Correctness A F1 (72)**, **Error Handling & Edge Cases A F1 (80)**, and **Spec Compliance A F2 (64)**, `src/game/state/game-coordinator.js:819-821`. Claim: accepting the reset on load and correcting only the comment is also a fix. Not adopted, because the repair is one condition, and accepting it leaves open the loophole for which the review at d2d8504d rejected two other fixes.
- **Spec Compliance A F2 (64)**, same lines. Claim: test only whether `lastInterestDay` is a full period behind. Changed to test either date, because a checkpoint already due at zero debt also proves that a day passed without debt.
- **Logic & Correctness A F1 (72)** and **Contract & Integration A F1 (80)**, same lines. Claim: move only the dates that are overdue. Changed to reset both dates and `borrowedThisPeriod` when either is overdue, because one overdue date proves the others are stale.
- **Spec Compliance A F1 (76)**, `docs/plans/2026-12-01-npc-services.md:1395`. Claim: the note should also mention the reset on load. Dropped, because S1's fix narrows that reset to older saves. "Still keeps the old dates" became "can still meet the old dates", which is also true while a reload can reset them.

Changed or merged:

- **Merged:** Logic A F1 (72), Error Handling A F1 (80), Contract A F1 (80), Concurrency A F1 (86), and Spec Compliance A F2 (64) gave S1.
- **Kept separate:** S2 shares its cause with S1, but the line stays false after S1 is fixed.
- **Kept in scope:** S3. `main` had the same false clause, but the branch rewrote the comment and corrected its twin in the panel.
- **Fix corrected:** S1 (written out as a method, with a test), S3 (matches the panel's comment), and OOSS1 (matches the doc in `debt.js`).

## ovid/uat @ e95cfb48 — 2026-12-25

Report: `paad/code-reviews/ovid-uat-2026-12-25-10-49-01-e95cfb48.md`

Rejected:

- **Spec Compliance A F2 (62)**, `src/game/data/economic-events.js:37`, `:51`, and `:66`, against `docs/specs/dynamic-economy/design.md:302`, `:314`, and `:325`. Claim: the design doc still gives the old event chances, and `docs/backlog.md` quotes its 5%, so someone could restore them. Rejected because that file opens by calling itself historical and the code authoritative, and its durations and modifiers were already out of date. The backlog entry also says that the chances were cut and to run `make balance`.

Changed or merged:

- **Merged:** Contract B CB-1 (72) and Spec Compliance B F1 (85) gave I1. The effect of fixing the live price feed is now measured, not only traced.
- **Merged:** Contract B CB-2 (75) and Spec Compliance B F2 (76) gave S2.
- **Confidence raised:** Concurrency A F1 (78) gave S1. It rested on a static copy of the page, and the verifier reproduced it in the running app.
- **Fix corrected:** S1. The proposed `e.detail < 2` became a time check, because `DoubleClickGuard.jsx` says a browser may restart that count.
- **Evidence replaced:** Concurrency B F1 (85) gave S4. It counted per good and inferred the event from the price; the verifier compared the events and found fewer cases.
- **Kept in scope:** S4. `main` has the same fault, but the branch edited the call and added a bot that uses it.
- **Claim narrowed:** Logic B F1 (88) gave S3. The stated cut roughly holds for stations near Sol, and for festivals. The figures are the verifier's.
- **Out of scope:** Logic B F2 (85) gave OOSS1. The branch repeats the word "daily" but didn't touch the roll.

## ovid/backlog @ 36c7f0b4 — 2026-12-25

Report: `paad/code-reviews/ovid-backlog-2026-12-25-12-55-45-36c7f0b4.md`

Rejected:

- **Logic & Correctness A F1 (60)**, `src/App.jsx:611`. Claim: holding Job Complete back until the scene ends charges a scene's cost before the job pays, so a player too poor for `dock_cheap_fuel` gets the fuel for less than on `main`. Rejected because `main` already put the scene first: the scene has drawn over Job Complete and held focus since 7d65401f. Waiving the unpaid rest of a cost that isn't a fine is documented behaviour in `OutcomeManager.applyCosts`.

Changed or merged:

- **Fix corrected:** Error Handling A F1 (60) gave S1. The crash flag is keyed on `narrativeCount`, as the boundary is, and not on the step.

## ovid/architecture @ c249a758 — 2026-12-25

Report: `paad/code-reviews/ovid-architecture-2026-12-25-18-46-50-c249a758.md`

Rejected:

- **Logic & Correctness A F2 (62)**, `src/game/state/save-structure.js:77-90`. Claim: an active event with no `modifiers` now rejects the whole save, though pricing and the daily tick tolerate it. Rejected because the check is deliberate and tested ("economic event without modifiers" in `state-structure-rejections.test.js`). Three reviewers sampled the event code's history, and it has always written `modifiers`, so no save the game wrote is known to be affected. Error Handling A saw the same thing and left it below its floor.
- **Spec Compliance B F8 (80, `[OOSA]`)**, `src/game/state/save-structure.js:78-107, 491-501`. Claim: the load checks for events and market conditions are an out-of-scope addition. Rejected because the work was planned: it was asked for in this architecture review's written findings, which that reviewer had not been given, and it follows the rule at `DEVELOPMENT.md:331`. The missing log entry it mentions is in S5.

Changed or merged:

- **Merged:** Logic B F1 (90), Error Handling B F1 (72), Contract B F2 (76), and Concurrency A F1 (75) gave I1.
- **Merged:** Logic A F1 (85) and Error Handling A F1 (60) gave S2.
- **Merged:** Contract A F1 (82) and Contract B F3 (85) gave S3.
- **Merged:** Contract B F4 (80) and Spec Compliance B F5 (62) gave S4.
- **Merged:** Security B's documentation finding (99), Spec Compliance A F3 (92), and Spec Compliance B F6 (97) gave S5.
- **Merged:** Spec Compliance A F1 (85) and Spec Compliance B F2 (82) gave S9.
- **Merged:** Spec Compliance A F2 (70) and Spec Compliance B F4 (65) gave S10.
- **Fix corrected:** I1. Logic B, Contract B, and Concurrency A proposed the fence button's condition for Sell 1. It was tested and doesn't work: the second click runs the next row's handler, which is unguarded when that stack holds more than one unit, and it also drops the last click of a quick run. Error Handling B was right about the dropped click and about the kind of guard needed.
- **Finding widened:** I1. The fence buttons that were held up as the pattern have the same hole, when Fence All is followed by a stack that also offers Fence 5.
- **Fix widened:** S2 covers `world.activeEvents` too, so the sentence in `DEVELOPMENT.md` becomes true for both.
- **Claim narrowed:** S5. Spec Compliance A said that the backlog has no entry for F-10, F-16, F-19, or the rest of F-8. F-19's subject is at `docs/backlog.md:448`, and F-10 and F-16 give their reason and cite where it was decided. Only `generateFavorMission` has no destination.
- **Claim narrowed:** S10. Spec Compliance B's failed evasion, won return fire, failed distress call, and dump cargo are left out. Their hull and fuel figures already come from the combat manager (`getCombatHullDamage`, `getCombatOdds`), and each preview has one such figure.
- **Claim narrowed:** S12. Error Handling B's proposed message for ignored clicks was dropped, because ignoring them is F-2's chosen design. Only the header is wrong.
- **Finding widened:** S7. The line numbers in the `:904` entry are wrong too.
- **Confidence raised:** I1 to 95, S1 from 70 to 88, S2 to 92, S3 to 95, and OOSI1 from 82 to 92, after reproducing each. S4 from 80 to 88, S6 from 95 to 97, S7 from 92 to 95, S8 from 92 to 95, and S10 from 70 to 72, after reading the code.
- **Kept in scope:** I1 and S1. `main` behaves the same, but the branch wrote the guard and claims the result.
- **Out of scope:** Logic B F2 (82) gave OOSI1.

## ovid/architecture @ 6992e7ca — 2026-12-25

Report: `paad/code-reviews/ovid-architecture-2026-12-25-21-08-00-6992e7ca.md`

Rejected:

- **Spec Compliance A F3 (64)**, `src/features/danger/inspectionUtils.js:117-138`. Claim: the panel still adds the fine for a failed bribe or escape to the inspection's fine itself, though F-4 says the charge is decided once. Rejected because nothing shown is wrong. Both amounts already come from `inspection-rules.js`, only one addition is repeated, and `inspection-fine-debt-ui-matches-game.test.js` compares the panel with the game.
- **Spec Compliance A F4 (75, `[OOSA]`)**, `src/game/state/save-structure.js:71-107, 491-504`. Claim: the load checks for events and market conditions are an out-of-scope addition. Rejected for the same reason as in the previous run: the work was asked for in this architecture review's written findings, which that reviewer had not been given, and it follows the rule at `DEVELOPMENT.md:331`. Null sections still load since 90cdf896.

Changed or merged:

- **Merged:** Logic B F1 (80), Error Handling B F1 (88), Contract B F1 (93), Concurrency A F1 (78), and Concurrency B F1 (88) gave I1.
- **Merged:** Logic A F1 (65), Error Handling B F2 (60), and the undo part of Error Handling A F1 (62) gave S1.
- **Split:** Error Handling A F1. The missing save check is OOSS1, because it has its own fix and `main` has it too.
- **Fix corrected:** I1. Plain `clickRow(click, true, …)`, which every reviewer proposed for Sell All, makes a double-click on Fence 5 sell the rest of the stack at 390 px.
- **Finding widened:** I1 covers the Buy buttons, which no reviewer raised.
- **Layout claims settled:** I1. Contract B found no overlap at 1000x800, and Logic B thought Move to Hidden the least likely case. Both kinds of overlap occur at all three window sizes measured.
- **Fix corrected:** S1. Error Handling B's `finishHead()` alone leaves the two-story case stuck.
- **Claim narrowed:** S1. A choice whose own effects always throw was already stuck on `main`, where each try also charged its days again.
- **Claim narrowed:** S2. `applyEncounterOutcome` is left out: it applies the game's rules, and `production-build-gameplay.test.js` calls it in a production build on purpose. F-1's status reason is left out too, because it speaks of the eleven setters the report listed, and those are gated.
- **Fix changed:** S4. Deleting the entry is right only if S1 is fixed.
- **Claim narrowed:** S5. "Claims that failed: none" is left out, because that line is about claims in the architecture report.
- **Confidence raised:** I1 to 97, S1 to 80, and OOSS1 from 62 to 85, after reproducing each. S3 from 78 to 85, after running the lint. S4 from 90 to 92 and S6 from 88 to 95, after reading the code.
- **Kept in scope:** I1, because the branch wrote the guards and claims the result, and S6, because the branch made the line wrong.
- **ID corrected:** OOSS1. The verifier gave `643daa34`, which doesn't match the documented hash. `20c598fe` does, computed as for the previous entry.

## ovid/architecture @ 26082d35 — 2026-12-25

Report: `paad/code-reviews/ovid-architecture-2026-12-25-22-51-35-26082d35.md`

No whole finding was rejected.

Rejected in part:

- **Spec Compliance B F1 (80), sub-claim**, `src/features/trade/TradePanel.jsx:438-442` with the F-2 status reason. Claim: the status reason is wrong that Fence All ignores every later click, because on a 10-unit stack two quick clicks on Fence 5 run the second as Fence All (5). Rejected because it doesn't happen: a run left 5 units, not 0. The two buttons share the id `fence-5-0`, but their React key is the label, so the Fence 5 button leaves the page and the app-wide filter drops the next click.
- **Error Handling B F1 (76), proposed fix**, `src/components/first-click.js:168-173`. Claim: an "unclaimed" run state that the first `repeatClicks` button claims fixes the near miss. Rejected because every `firstClickOnly` button stays dead (Pay, Sell All, and OK were tested).
- **Logic B F1 (80), part of the proposed fix**, `tests/unit/double-tap-choices.test.jsx`. Claim: render the dialog after the `document.body` click. Rejected because the cases then pass even with the guards removed.

Changed or merged:

- **Merged:** Logic B F1 (80) and Error Handling B F1 (76) gave I1.
- **Merged:** Contract A CA-1 (72) and Spec Compliance A F1 (76) gave S1.
- **Merged:** Spec Compliance A F2 (72) and Spec Compliance B F1 (80) gave S3.
- **Merged:** Contract B F2 (85) and Spec Compliance B F3 (93), with a note from Error Handling B, gave S4.
- **Merged:** Contract B F1 (85) and Spec Compliance B F4 (90), with a note from Concurrency B, gave S5.
- **Merged:** Contract A CA-2 (85), Contract B F3 (80), and Spec Compliance B F5 (85) gave S6.
- **Finding widened:** I1. Error Handling B named only the trade panel's `repeatClicks` buttons, but all three exports are affected.
- **Claim narrowed:** I1. On touch, Chromium moves a miss of about 4 px onto the button, so it takes a wider miss.
- **Severity raised:** I1 is Important, not the Suggestion that Error Handling B gave. It is a regression on the main trade and finance buttons, and there is no limit to the presses lost.
- **Finding widened:** S1 covers `incrementDangerFlag` and `incrementPriceKnowledgeStaleness` too.
- **Claim narrowed:** S3. The rethink entry lacks its outcome but isn't wrong as history.
- **Finding widened:** S3 includes the F-2 status date, which is earlier than two of the commits it lists.
- **Finding widened:** OOSS1. The desktop Find Star has no value either, not only the phone toolbar's.
- **Confidence raised:** I1 to 97, S1 to 92, S2 from 62 to 90, and OOSS1 from 68 to 92, after running each. S3 to 88, S4 to 97, S5 to 95, S6 to 97, and OOSA1 from 68 to 75, after reading the code and the records.
- **Kept in scope:** S1, S5, and S6. The lines are old, but the branch wrote the rule that S1 breaks and made the other two false.

## ovid/architecture @ dfdcaa94 — 2026-12-25

Report: `paad/code-reviews/ovid-architecture-2026-12-25-23-43-56-dfdcaa94.md`

No whole finding was rejected.

Rejected in part:

- **Spec Compliance A F2 (60), sub-claim**, `src/game/state/game-coordinator.js:2028` and `:2044`. Claim: `modifyKarma` and `modifyFactionRep` break the raw-setter rule in the same way as `modifyRepRaw`. Rejected because both apply `standingChange`, and `modifyKarma` also records a stat and checks achievements. Encounter outcomes use them as the game's own action.
- **Contract A CA-1 (72), alternative fix**, `src/game/state/game-coordinator.js:1185`. Claim: narrow the wording if `recalculatePricesForKnownSystems` should stay open. Rejected because only tests call it, and gating it breaks none of them.
- **Concurrency B CS-B1 (78), first proposed fix**, `src/components/first-click.js:187`. Claim: let a click through whenever `runButton` isn't null. Rejected because it drops the documented refusal of the crossing press and leaves the `firstClickOnly` neighbors dead (tested with Pay).
- **Logic B LC-B2 (70), proposed fix**, `src/components/first-click.js:73-80`. Claim: it is enough that the miss began its own run. Rejected because two misses and then Buy 1 goes dead again (tested), and the existing near-miss tests don't catch it.
- **Spec Compliance A F1 (80) and Spec Compliance B F2 (66), sub-claim**, `paad/architecture-reviews/2026-12-21-tramp-freighter-architecture-report.md:149`. Claim: F-1's status reason is wrong to say "All eleven setters". Rejected for the same reason as in the 6992e7ca run: it speaks of the eleven that the report listed, and those are gated.

Changed or merged:

- **Merged:** Concurrency B CS-B1 (78), Error Handling B F1 (74), and Contract B CB-1 (76) gave S1.
- **Merged:** Contract A CA-1 (72) and the `modifyRepRaw` part of Spec Compliance A F2 (60) gave S5.
- **Merged:** Spec Compliance A F1 (80) and Spec Compliance B F2 (66) gave S7.
- **Claim narrowed:** S1. Clicks at the centers of the two buttons are 80 px apart and all work, so it takes two clicks near the shared edge. The `firstClickOnly` neighbors lock out less often than the code suggests, because the panel usually moves after the first press.
- **Claim narrowed:** S2. A quick click on a modal's backdrop after one on its body is left out, because the modal's own guard refuses it on purpose.
- **Claim narrowed:** S3. It was shown on desktop only.
- **Finding widened:** S1 covers Sell All followed by Sell 1 or Fence 5, and Pay followed by its neighbor.
- **Finding widened:** S5 covers `removeCargoForMission` and `registerQuest`, which no reviewer raised.
- **Fix replaced:** S1, S2, and S3 share one tested patch in place of three separate fixes.
- **Severity set:** S1 is a Suggestion, though the near miss in the 26082d35 run was Important. This one needs two clicks near a shared edge, not a single miss anywhere around the button.
- **Confidence raised:** S1 to 97, S2 from 72 to 95, S3 from 70 to 96, and S4 from 90 to 97, after running each. S5 to 90, S6 from 90 to 97, and S7 to 88, after reading the code and the records.
- **Kept in scope:** S5 and S6. The lines are old, but the branch wrote the rule that S5 breaks and made S6 false.

## ovid/architecture @ c318e403 — 2026-12-26

Report: `paad/code-reviews/ovid-architecture-2026-12-26-07-13-05-c318e403.md`

No whole finding was rejected.

Rejected in part:

- **Concurrency B F1 (78), narrative part**, `src/features/narrative/NarrativeEventPanel.jsx:118-122`. Claim: a third quick click makes a permanent story choice the player hasn't read. Rejected because no story in the game can do it. Both authored chains (`src/game/data/narrative-events.js:462` and `:1000`) lead to a step with one choice, and the news broadcast (`src/game/data/news-snippets.js:98`) offers the same "Switch it off.", with no effects, in both steps. The reviewer's test used an invented story. A future chain whose second step has two or more choices would have the fault.
- **Concurrency B F1, proposed fix**, `src/features/dialogue/DialoguePanel.jsx` and the cargo rows. Claim: put the step in the button's key, and set a flag on `run` when a row goes. Replaced by the tested patch in S1. From reading the code, new keys would drop keyboard focus after every reply, as the reviewer warned (not run).
- **Concurrency B F1, detail**, `src/components/first-click.js:104-106`. Claim: the pressed button's center may move up to 2 px. The code compares sums of opposite edges, so it may move 1 px.
- **Spec Compliance A F3 (75), sub-claim**, `paad/architecture-reviews/2026-12-21-tramp-freighter-architecture-report.md:324`. Claim: this is F-19's status date. It is F-16's, which is correct. F-19's is at `:356`.

Notes from reviewers with no findings that the verifier disagreed with:

- **Logic B**, `src/components/first-click.js:79-84`. Claim: a third quick press on a neighboring button is intended, reused rows included. Rejected for dialogue and trade, where the button now acts on something else (S1). It holds for neighbors that keep their meaning, such as Buy 10 and Buy 1.
- **Contract B**, `DEVELOPMENT.md:392`. Claim: the click section agrees with the code. Rejected: see S2.

Changed or merged:

- **Merged:** Spec Compliance A F1 (80) and Spec Compliance B F1 (82) gave S2.
- **Merged:** Spec Compliance A F3 (75), Spec Compliance B F2 (85), and Spec Compliance B F3 (78) gave S4.
- **Claim narrowed:** S1 covers dialogue and trade, not story events.
- **Finding widened:** S1 covers Sell 1 on a last unit followed by Sell All, which sells the whole next stack. No reviewer raised it.
- **Confidence raised:** S1 from 78 to 96 and S3 from 65 to 72, after running them. S2 from 82 to 95 and S4 from 85 to 95, after reading the code and checking every commit.
- **Kept in scope:** S3. The lines are old, but the branch wrote the rule they break.

## ovid/architecture-2026-12-26 @ 68b3d4c3 — 2026-12-26

Report: `paad/code-reviews/ovid-architecture-2026-12-26-2026-12-26-09-02-00-68b3d4c3.md`

No whole finding was rejected.

Rejected in part:

- **Logic A A2, Error Handling A F2, Contract A F2, and Spec Compliance A F1, board cargo**, `src/game/state/save-structure.js:708`. Claim: a bad `missionCargo.quantity` on a board job belongs in S1. It does make Accept throw, but nothing is recorded and the save still loads.
- **Logic A A2, Error Handling A F2, Contract A F2, Concurrency A F1, and Security A F2, proposed fix**, `src/game/state/save-structure.js:713`. Claim: require a numeric deadline on every board job. Replaced by a check only where the deadline is present. A job without one makes only Accept throw, so refusing the whole save would be worse.
- **Logic A A3, impact**, `src/game/state/save-structure.js:331`. Claim: the player can never advance time again. Any change to that reputation, or clearing the debt, ends it.
- **Logic A A3, reachability**, same line. Claim: only an edited save can hold a bad value. A save from between 0af00903 and 81c368b3 (2025-12-16) could hold a fraction.
- **Security A F1 and F2, class and severity**, `src/game/state/save-structure.js:708`. Claim: a security flaw, Important at most. The save is the player's own browser storage, there is no backend, and the game has no save import. Whoever can write that storage can already delete the save.
- **Spec Compliance A F1 and F2, severity**, `src/game/state/save-structure.js:708` and `tests/property/save-loader-any-input.property.test.js:119`. Claim: Important. Lowered to Suggestion, because only a damaged save reaches the bug.

Notes from reviewers that the verifier disagreed with:

- **Error Handling B**, `src/game/state/managers/encounter-trigger.js:405`. Claim: the debt-free story bypassing the failed record is sound, because it can't come back at every dock. It still comes back in the same session (S2).
- **Concurrency B**, `src/game/state/managers/event-engine.js:344`. Claim: chained stories are sound, because neither loops. `jump_salvage` returns after its cooldown and charges fuel again (S2).
- **Logic B**, the lifetime of the `failed` record. Incomplete: it misses the `showDebtFree` route (S2).

Changed or merged:

- **S1** merges Logic A A1 and A2, Error Handling A F1 and F2, Contract A F1 and F2, Concurrency A F1 and F2, Security A F1 and F2, Spec Compliance A F1 and F2, and Spec Compliance A F3 (b).
- **S2** merges Logic B F1, Error Handling B F1, Contract B F1, Concurrency B F1, and Spec Compliance B F2.
- **S3** merges Spec Compliance A F3 (a) and (c), Spec Compliance B F1, and Contract B F3.
- **Confidence:** each merged finding takes its reviewers' highest number: S1 92, S2 68, S3 90. S4 (72), S5 (62), and OOSS1 (72) are unchanged. The verifier reproduced S1, S2, and OOSS1.
- **Kept in scope:** S1. The gaps are older than the branch, but the branch wrote the function and the promises they break.
- **Moved in scope:** S4. The line is untouched, but the branch made it out of date.
- **Moved out of scope:** OOSS1. The branch neither caused nor worsened it.

## ovid/simplified-chinese @ 0be7b07b — 2026-12-26

Report: `paad/code-reviews/ovid-simplified-chinese-2026-12-26-10-37-47-0be7b07b.md`

Rejected:

- **Language (zh-Hans) 7**, `danger.text.tier.authority.cold` and `achievements.factionStanding.suspicious`. Claim: "Suspicious" is 可疑 in one panel and 受怀疑 in the other. Both are correct, and they belong to different scales in different panels. French and Spanish also use two words, and 受怀疑 keeps the faction label apart from the karma label 可疑.
- **Language (zh-Hans) 10**, `narrative.cole_first_payment_hint.1`. Claim: 真正脱离这种生活的船长？他们…… copies English syntax. Asking a question and answering it is ordinary in Chinese, and the catalog does it naturally elsewhere.
- **Language (zh-Hans) 12**, `dialogue.tanaka_barnards.hint.debt`. Claim: 被人牵着线的人 copies "strings attached". Chinese has the same puppet image, and 受制于科尔 just before it makes the meaning plain.

Rejected in part:

- **Spec Compliance A 1, severity**, `src/features/navigation/SystemPanel.jsx:332`. Claim: Important. Lowered to Suggestion, because it is one space in one panel.
- **Spec Compliance B 2, proposed fix**, `hud.mobile.*`. Claim: remove the spaces or use ：. The labels read well and have little room, so S7 records the exception instead.
- **Language (zh-Hans) 3, 5, and 13, proposed texts**. Claims: 估摸着, 田中这样的人的信任, and 盘算盘算自己手里有什么底. The first is too colloquial for the narrator, the second stacks two 的, and the third breaks the line's rhythm. Replaced in S13, S14, and S19.
- **Language (zh-Hans) 4 and Contract B 1, proposed texts**, `instructions.goal.debt` and `title.shipNaming.story`. All correct Chinese, but 利息越滚越多 fits both places.

Notes from reviewers that the verifier disagreed with:

- **Spec Compliance A**, `DEVELOPMENT.md`. Claim: it holds no stale list of languages. Line 527 does (S1).

Changed or merged:

- **S1** merges Contract A F3 and Spec Compliance A 3. **S2** merges Contract A F2 and Spec Compliance A 1. **S3** merges Logic B 2 and Error Handling B 1. **S5** merges Contract A F1 and Spec Compliance A 4. **S10** merges Contract B 1 and Language (zh-Hans) 4. Each takes its reviewers' highest confidence.
- **S7:** Spec Compliance B 2, plus a side note from Logic B 2. Confidence raised from 66 to 70.
- **S5 widened:** the simple fix would break Japanese, which the list formatter gets right, so the guide must change with it.
- **S12 widened:** to every line of Okonkwo's with 孩子, so that he doesn't alternate.
- **Moved in scope:** S1 and part of S2. The lines are untouched, but adding Chinese made them wrong.

## ovid/simplified-chinese @ f13ec5e8 — 2026-12-26

Report: `paad/code-reviews/ovid-simplified-chinese-2026-12-26-11-18-49-f13ec5e8.md`

Rejected:

- **Spec Compliance B 1**, `src/i18n/locales/zh-Hans/missions.js:18`, `:19`, `:24`, and `:29` (`passenger.refugee.line.0`, `passenger.refugee.line.1`, `passenger.scientist.line.0`, and `mission.cole.cole_passenger.passengerLine`). Claim: passengers call the captain 你, where the guide's "same split as French" gives 您. That row of the guide is about NPCs with a `register` or `captainRegister` in `npc-data.js`, and passengers have neither. 你 is neutral between adult strangers, unlike French "tu", and 求你了 is a set phrase, so the current text is correct.
- **Language (zh-Hans) 5**, `dialogue.cole_sol.greeting.heatCritical` (`dialogue-cole.js:11`). Claim: 一字不差 is only for reciting, so 照我说的做，一字不差 tells the player to repeat Cole's words. 照我说的做 already says it is about doing, and the idiom extends naturally to following spoken orders to the letter. The proposed 不折不扣 is a preference.

Rejected in part:

- **Logic B 1, proposed regex**, `i18n-simplified-chinese-typography.test.js:61`. It flags `Curtis “Ovid” Poe` and would need an exception. S5 has one that doesn't.
- **Error Handling B 2, proposed regexes**, the same file, `:41` and `:46`. Correct, but widened in S5 to more marks.
- **Error Handling B 1 and Contract B 1, proposed fixes**, `hud.activeMissions.cargoProgress`. A general check with mixed stand-ins is replaced in S7 by one assertion on `{good}`. `{good}{held}/{needed}` runs the name into the number.
- **Contract A 1, proposed fix**, `vasquez-whisper-coverage.test.js:81`. Claim: use a substring match for languages without spaces. `\p{Script=Latin}` in S4 works for all four languages with no branch.
- **Language (zh-Hans) 1 and 2, proposed texts**, `dialogue.chen_barnards.backstory_2`, `dialogue.chen_barnards.bad_deal`, and `dialogue.okonkwo_ross154.agree.gift`. 避开同样的错 and 真有口才 are replaced in S8 and S9 by more idiomatic wording.

Traced, no finding:

- **Concurrency A, open question**, `src/features/station/PanelContainer.jsx`. Could Escape, pressed while composing in the mobile star finder, close a station panel? Not reachable: opening the map on a phone closes the panel first, and nothing can open one while the map is up.

Changed or merged:

- **S1** merges Logic A 1, Contract A 2, and Spec Compliance A 3. **S5** merges Logic B 1 and Error Handling B 2. **S6** merges Logic B 2 and Spec Compliance B 2. **S7** merges Error Handling B 1 and Contract B 1. Each takes its reviewers' highest confidence.
- **Moved in scope:** S2, S3, and S4. The lines are untouched, but the branch made them wrong or incomplete.

## ovid/simplified-chinese @ 9bf4f283 — 2026-12-26

Report: `paad/code-reviews/ovid-simplified-chinese-2026-12-26-11-39-52-9bf4f283.md`

Rejected: nothing in full.

Rejected in part:

- **Spec Compliance A 1 and B 1, proposed CSS fixes**, `css/base.css:40`. Claim: give Chinese `em` a colour, such as `--color-muted`, or another style that isn't a slant. Colour alone is a weak cue for narration, needs a contrast check, and leaves the 17 stray spaces. Brackets fix both (I1).
- **Spec Compliance A 1, the count**. Claim: about half of the 38 messages with asterisks are affected. Exactly 17 have an action in the middle of speech. The other 21 are loan reminders wholly inside asterisks, which still read correctly.
- **Spec Compliance A 2, the contradiction**, `docs/adding-a-language.md`, sections 2 and 5. Claim: the guide gives two opposite rules about spaces. Section 2 covers spaces between Chinese and digits or Latin letters, and section 5 exempts JSX spaces on purpose. Only its reason is wrong, and only after ： (S4).
- **Spec Compliance A 2**, `src/features/tutorial/Tutorial.jsx:237`. Claim: `第一趟 1/7` breaks the rule. The label has no ：, and the counter is a separate, smaller element with its own left margin, so the gap reads well.
- **Spec Compliance A 2, proposed fix**. Claim: move each separator into its message through `withElements`, or widen the exception in section 2. A trailing space in the en, es, and fr labels does the first with less code, and the second would approve the flaw.
- **Error Handling B 1, proposed regexes**, `i18n-simplified-chinese-typography.test.js:41` and `:46`. Correct, but they miss a full stop after a digit and a space beside 《》. S2 has wider ones.
- **Error Handling B 2, proposed fix**, the same file, `:126`. Claim: replace the `{good}` test with a second check and an allow-list. One combined pattern does both (S3).

Traced, no finding:

- **Other JSX `{' '}`**, in `MissionBoardPanel.jsx:236`, `UpgradesPanel.jsx:123`, `MatrixPanel.jsx:89` and `:114`, and `TitleScreen.jsx:130`. None follows a ：.

Changed or merged:

- **I1** merges Spec Compliance A 1 and B 1, at the higher confidence and severity.
- **S1** (Spec Compliance B 2) went from 76 to 85, and **S2** (Error Handling B 1) from 72 to 80, after the verifier ran the exact fixes.
- **S4** (Spec Compliance A 2) was narrowed to labels that end in ：, and widened by three places the finding missed: `RepairPanel.jsx:549`, `ErrorBoundary.jsx:38`, and `BootFailure.jsx:21`.

## ovid/simplified-chinese @ 46ad795b — 2026-12-26

Report: `paad/code-reviews/ovid-simplified-chinese-2026-12-26-11-53-48-46ad795b.md`

Only the Chinese language reviewer ran, at the user's request.

Rejected: nothing in full.

Rejected in part:

- **Language (zh-Hans) 1, proposed text**, `src/i18n/locales/zh-Hans/dialogue-traders.js:47` (`dialogue.rodriguez_procyon.ship_care`). Claim: end the line with 这是搭档之间的情分. It is natural Chinese, but 情分 adds a sentiment the English doesn't have. S1 uses 你跟她是搭档 instead.

## ovid/simplified-chinese @ 3d557321 — 2026-12-26

Report: `paad/code-reviews/ovid-simplified-chinese-2026-12-26-13-46-12-3d557321.md`

Rejected: nothing.

Merged: Spec Compliance B 1 and Logic & Correctness B 1 are the same finding (S1).

## ovid/simplified-chinese @ 746ae4fe — 2026-12-26

Report: `paad/code-reviews/ovid-simplified-chinese-2026-12-26-15-22-20-746ae4fe.md`

Rejected:

- **Error Handling B 2**, `tests/unit/i18n-simplified-chinese-typography.test.js:165`. Claim: the scan for a space added after a label misses a label held in a variable, a `t()` call split over lines, parentheses in the parameters, and a plain space before a tag. All true, but it is a limit of the check, not a defect. No component has the fault today, and it would take putting back a `{' '}` that no language needs now. A text scan can't tell which key `{tierLabel}` holds, so the proposed scan wouldn't settle that case either.

Rejected in part:

- **Error Handling B 1, proposed fix**, the same file, `:80`. Claim: put the check for a space before `%` inside the rule for Chinese beside values. The `hud.mobile.*` keys are exempt from that rule, so S1 makes it a rule of its own.
- **Spec Compliance B 1, its own doubt**, `docs/plans/2026-12-15-i18n-design.md:180`. Claim: plan docs may be frozen history. They aren't: this design was corrected after it was implemented, and others have dated "Later" notes.
- **Spec Compliance A 1, the plan document**, `docs/plans/2026-12-15-i18n-plan.md:58`. Cited as out of date too. It records steps already carried out, so it stays as it is.

Changed or merged:

- **S2** merges Spec Compliance A 1 and B 1, at the higher confidence.
- **S1 widened:** to the spaced-hyphen rule at `:65`, and to ₡ before a number.
- **Moved in scope:** S2, S3, and S4. The lines are untouched, but the branch made S2 and S4 wrong and S3 worse.

## ovid/portuguese @ 71bb204a — 2026-12-26

Report: `paad/code-reviews/ovid-portuguese-2026-12-26-17-08-52-71bb204a.md`

Rejected:

- **Error Handling B 2**, `src/i18n/locales/pt-BR/hud.js:22-23` (`hud.activeMissions.abandon.fee`). Claim: the abandon dialog shows "? você pagará…" in lower case. It doesn't: `ActiveMissions.jsx:141` passes the terms through `capitalizeFirst`, in every language and whichever term comes first.
- **Language (pt-BR) 4**, `src/i18n/locales/pt-BR/narrative.js:165` (`narrative.passenger_wealthy_tip.1`). Claim: "Ele oferece" gives a random passenger a gender. "Ele" agrees with "Seu passageiro rico" in the line before, which the proposal leaves.
- **Language (pt-BR) 9**, `src/i18n/locales/pt-BR/narrative.js:125` (`narrative.cole_first_payment_hint.1`). Claim: "saem mesmo desta vida" suggests dying. "Sair desta vida" is the usual phrase for leaving a way of life; the one for dying is "partir desta vida".
- **Language (pt-BR) 11**, `src/i18n/locales/pt-BR/upgrades.js:35` (`quirk.leaky_seals.flavor`). Claim: "ouvir o assobio lá do porão" means hearing the hold from elsewhere. It also reads as hearing it from the hold, which is the English sense.
- **Language (pt-BR) 12**, `src/i18n/locales/pt-BR/game-encounters.js:63` (`game.config.okonkwo.gave.0`). Claim: "açambarcar" is a word from Portugal. It is standard in Brazil too, if formal, means exactly "to hoard goods", and suits Okonkwo.
- **Language (pt-BR) 13**, `src/i18n/locales/pt-BR/dialogue-traders.js:65` (`dialogue.rodriguez_procyon.maintenance_matters`). Claim: "mantém a gente vivo" may give the player a gender. "A gente" includes the speaker, and Rodriguez is he/him, so the masculine is his.

Rejected in part:

- **Contract & Integration B 1, the French half**, `src/i18n/locales/fr/story.js:25,28`. Claim: "1 000 000 crédits" needs "de". The OQLF says exact amounts are written in digits and drop it.
- **Error Handling B 1, part of its regex**, the Portuguese player-gender test. Allowing "se for" flags "Se for descoberto", and allowing "ainda" before the verb flags "Você ainda está nas…". S2 avoids both.
- **Spec Compliance A 3, the alternative fix.** Claim: add the tests to the guide's "Change these" table. Looping over the catalogs makes that unnecessary.
- **Spec Compliance B 2, the related note**, `endgame.credits.solToPavonis`. "Do Sol a Delta Pavonis — 19,89 AL" is a distance, where the guide allows "do Sol".

Changed or merged:

- **I1 moved in scope:** the line is untouched, but the Portuguese text this branch adds causes the overflow.
- **I2** merges Logic & Correctness A 1, Error Handling A 1, Contract & Integration A 1, and Spec Compliance A 2.
- **S1** merges Logic & Correctness A 2, Error Handling A 3, Contract & Integration A 2, Spec Compliance A 1, and Spec Compliance B 1. It adds the English credits, which none of them named.
- **S2** merges Logic & Correctness B 1 and 2, and Error Handling B 1.
- **S3** merges Error Handling B 3 and Spec Compliance B 3.
- **S4** went from 85 to 70, because sources disagree on "de" after a number in digits. Its Spanish half is OOSS1.
- **S5** merges Spec Compliance B 2 and Language (pt-BR) 7.
- **S6** is narrowed to the ship-name test, because S1's test covers the other.

## ovid/portuguese @ b818dadb — 2026-12-26

Report: `paad/code-reviews/ovid-portuguese-2026-12-26-20-58-19-b818dadb.md`

Rejected:

- **Spec Compliance B 3**, `tests/unit/i18n-brazilian-portuguese-typography.test.js:18-28`. Claim: no test holds most Portuguese messages to a no-break space before AL. `station-panels-phone-fit.test.js:272` checks every message in every catalog, and its regex flags "20 AL" and "{distance, number, ::.0} AL".
- **Language (pt-BR) 5**, `src/i18n/locales/pt-BR/matrix.js:81` (`matrix.region.screens.about`) and `endgame.js:114` (`endgame.postCredits.returnToTitle`). Claim: "tela de título" and "tela inicial" are two names for the title screen. Both are usual in Brazil, each appears once, and neither misleads, so it is a preference.

Rejected in part:

- **Logic & Correctness B 2, all but the gerund gap**, the Portuguese player-gender test, `:47-63`. Claim: it also misses "Você tem sido honesto", "Você parecia cansado", "Eu era novo aqui", "Eu estarei pronto", and "Sou um homem de palavra". The test says it catches common shapes, not every one, and no message has any of these.
- **Spec Compliance B 1, the pronoun part**, the same test, `:79`. Claim: it should catch "Ele se inclina" after Vasquez's name. A pronoun in these lines is usually Tanaka's, so a pattern would need a count kept by hand.
- **Error Handling A 1, the alternative fix**, `src/i18n/locales/zh-Hans/`. Claim: put U+2060 between number and unit in Chinese. Nothing promises it, and nobody saw a split.

Changed or merged:

- **I1** (Contract & Integration B 1) has a different fix for `narrative.passenger_complaint_comfort.0`, which reads more naturally and fits the family too.
- **S1** merges Contract & Integration B 2 and Language (pt-BR) 1.
- **S8** merges Error Handling B 1 and the gerund part of Logic & Correctness B 2.
- **S10** merges Logic & Correctness A 2, Error Handling A 1, and Spec Compliance A 2.
- **S11** (Spec Compliance A 1) is anchored to the tests this branch edited, not to the guide.

## ovid/portuguese @ 2533e043 — 2026-12-26

Report: `paad/code-reviews/ovid-portuguese-2026-12-26-21-19-59-2533e043.md`

Rejected:

- **Error Handling B 2**, `src/i18n/locales/pt-BR/hud.js:28-29` (`hud.activeMissions.abandon.npc`) and `BARE_NPC_NAME` in the Portuguese glossary test. Claim: "a opinião que {name} tem de você" lacks an article before "Chefe de Estação Kowalski", and the test misses it. The grammar point is right, but no player can see the message: it needs a job whose `penalties.failure.rep` names a real NPC, and `mission-generator.js` sets only `faction`. If a job ever gets such a penalty, reword the message and add `que` to the pattern.
- **Language (pt-BR) 3**, `src/i18n/locales/pt-BR/matrix.js:81` (`matrix.region.screens.about`). Claim: "tela de título" here and "tela inicial" in `endgame.postCredits.returnToTitle` are two names for one screen. Rejected at `b818dadb` too: both are usual in Brazil, each appears once, and neither misleads.

Rejected in part:

- **Contract & Integration B 1, one side note.** Claim: only Portuguese contradicts itself within one panel. French does too: its `game.negotiation.passengerSeized` is neutral and its `app.encounterOutcome.jobKidnapped` is masculine.
- **Language (pt-BR) 1, the first proposed wording**, `trade.panel.moveToHidden`. "Mover para o compartimento oculto" would wrap inside the button at 375px, by the CSS. S3 uses "Mover para a carga oculta".

Changed or merged:

- **S1** merges Contract & Integration B 1 and Spec Compliance B 1. Their notes on Spanish and French became OOSS1 and OOSS2.
- **S4** (Language (pt-BR) 2) has a smaller fix than the one proposed: "alguém" for "alguns".

## ovid/portuguese @ c861a2d4 — 2026-12-26

Report: `paad/code-reviews/ovid-portuguese-2026-12-26-22-55-09-c861a2d4.md`

Rejected:

- **Contract & Integration A 1**, `src/features/refuel/RefuelPanel.jsx:159`, `src/features/upgrades/UpgradesPanel.jsx:232`, and `src/features/danger/OutcomePanel.jsx:319`. Claim: these signs are written outside `t()`, so they get no word joiner, and a line can end in "-" with the credits on the next. The joiner is missing, but no player can see a split:
  - The refuel discount row never appears, because no NPC has `discountService: 'refuel'`. If one ever does, the row will need the fix.
  - The upgrade cost row is flex, and its longest text needs about 180px of the roughly 250px a 320px phone leaves. That is worked out from the CSS, not measured in a browser.
  - In the outcome panel, `.change-item` wraps, so the whole amount moves to the next line first.
- **Spec Compliance A 2**, `RefuelPanel.jsx:159` and `UpgradesPanel.jsx:232`. Claim: the same, and the refuel discount label touches its amount. Rejected for the same reasons; the label is in the row that never appears.
- **Language (pt-BR) 2**, `src/i18n/locales/pt-BR/dialogue-tanaka.js:31` (`dialogue.tanaka_barnards.about_work.howFar`). Claim: "Além quanto?" isn't a normal question, and should be "Quanto mais além?". Spoken Brazilian Portuguese puts "quanto" last when echoing someone, and the player is echoing Tanaka's "Muito além." A preference, judged without an outside source.

Rejected in part:

- **Contract & Integration B 1 and Error Handling B 1, the French job title**, `src/i18n/locales/fr/missions.js:10` (`mission.passenger.title`). Claim: "Passager : {name}" calls a woman a man. It is a label before a colon, as on a ticket, and French normally leaves those masculine.
- **Error Handling B 1, Contract & Integration B 1, and Spec Compliance B 2, one message**, `game.mission.notAtPassengerDestination` in Spanish and French. No screen shows it: `MissionCompleteNotifier` completes only jobs that have already passed that check. It stays in the fix because the wider test patterns match it.

Changed or merged:

- **S1** merges Spec Compliance A 1 and Spec Compliance B 1. Their optional replacement note is dropped, because the guide's next bullet covers `{good}`.
- **OOSS1 and OOSS2** merge Error Handling B 1, Contract & Integration B 1, and Spec Compliance B 2, split by language.
- **OOSS1 and OOSS2 moved out of scope:** Error Handling B anchored its finding on the new glossary rows. It is now on the messages, which this branch didn't touch. The refugee and wealthy portraits were already women on main, though `ad70b92d` now gives those types more women's names.
- **Test patterns:** Error Handling B's `el`, `le`, and `au` are left out. Nothing matches them today, and they can be ordinary generic uses.

## ovid/station-images @ 908ee6e8 — 2026-12-27

Report: `paad/code-reviews/ovid-station-images-2026-12-27-09-49-35-908ee6e8.md`

Rejected: none. The agents raised one finding, and the verifier confirmed it.

## ovid/german @ 77dd43cb — 2026-12-27

Report: `paad/code-reviews/ovid-german-2026-12-27-11-40-04-77dd43cb.md`

Rejected:

- **Language (de) 6**, `src/i18n/locales/de/achievements.js:49` (`achievements.factionStanding.suspicious`). Claim: "Verdächtig" should be "Misstrauisch", because it makes the faction look suspect. The current word is also correct: the label gives the player's standing, as "Geachtet" and "Gern gesehen" do in the same list, and Chinese reads it the same way.
- **Language (de) 8**, `src/i18n/locales/de/game-ship.js:12` (`game.trade.noFence`). Claim: "Kein Hehler hier kauft das" copies the English word order. It is grammatical German, so this is a preference between two good translations.
- **Spec Compliance B 4**, `src/i18n/locales/de/narrative.js:27` (`narrative.dock_generic_rumor.tip`). Claim: the dockworker shortens words, but the guide names only Rusty, Wei Chen, Zara, and Lucky. The guide doesn't say that only those four do. Its firm rule, that nobody who says *Sie* does, holds.

Rejected in part:

- **Logic & Correctness A 1**, `src/features/hud/MobileHUD.module.css:45`. Claim: the branch needlessly clips the ship name in languages that already worked. In all 96 measured cases it shows at least as much of the name as main did. S2 keeps the wasted space. The second suggested fix, a large shrink on the ship name, is dropped: the warnings still stack, and the name drops to as little as 0px.
- **Logic & Correctness B 2**, `tests/unit/i18n-german-player-gender.test.js:39-42`. Claim: allow two adjectives before "Captain". That falsely flags `dialogue.tanaka_barnards.greeting.line.stage4Pending`.
- **Error Handling B 2**, the English `jobs.board.onTimeBonus`. "If delivered on time" can be said of people.

Changed or merged:

- **I1** merges Contract & Integration B 1 and Language (de) 1 and 2, with the language reviewer's wording, which fits both messages.
- **S3** was not reproduced by its lens. The verifier reproduced it by marking the text as a language with no dictionary. Only `.rec-text` overflowed; `.factor-text` has the same gap.
- **S5, OOSS1, and OOSS2** split Error Handling B 2 into the German wording and the same fault in older languages. Its "die Frist für {destination}" is replaced, because it reads oddly before a star's name.
- **S7** merges Spec Compliance B 1 and Language (de) 5, with the "hier" of the second.
- **S9** merges Contract & Integration A 1 and Spec Compliance A 1.
- **S10** merges Contract & Integration A 2 and Spec Compliance A 3.
- **S13** merges Logic & Correctness B 2 and Spec Compliance B 3.
- **Backlog IDs:** the verifier hashed them with SHA-256. They are recomputed with SHA-1, as the format says.

## ovid/german @ a9abcb6d — 2026-12-27

Report: `paad/code-reviews/ovid-german-2026-12-27-12-13-05-a9abcb6d.md`

Rejected: no finding was rejected whole.

Rejected in part:

- **Language (de) 1**, `src/i18n/locales/de/cargo.js:28-31` (`cargo.manifest.illegal` and `cargo.manifest.restricted`). Claim: "wird … beschlagnahmt" and "kann … beschlagnahmt werden" clash with the plural good drawn above them. The current text is also correct: each is a note on its own line with its own label, and leaving out "die Ware" there is normal German. S5 keeps `danger.warning.restrictedGood`, where the good's name is in the sentence.
- **Language (de) 2**, `src/i18n/locales/de/narrative.js:152` (`narrative.cond_debt_free.3`). Claim: "Zeit herauszufinden, was …" needs a comma after "Zeit". Duden (D 124) counts an infinitive as extended only when something comes before it, so the comma is recommended there, not required. S6 keeps the other four lines.
- **Spec Compliance A 1**, `src/i18n/locales/zh-Hans/station.js:23` and `jobs.board.onTimeBonus`. Claim: 送达 may be a word for goods only. The Chinese reviewer confirmed that it is said of people too, and neither sentence names an object. S2 records that in a comment.

Changed or merged:

- **S2** merges Logic & Correctness A 1, Error Handling B 1, and Spec Compliance A 1. The verifier added the Chinese words for handing over goods, and let the pattern match with any space or none before the noun.
- **S1, S2, and S6** were raised from medium to high confidence, because the verifier reproduced the first two and checked the third against the official rules.

## ovid/german @ deded04d — 2026-12-27

Report: `paad/code-reviews/ovid-german-2026-12-27-12-59-23-deded04d.md`

Rejected:

- **Language (de) 2**, `src/i18n/locales/de/dialogue-station.js:120` (`dialogue.osman_luyten.market_unpredictable.diversify`). Claim: "Breit aufstellen, klingt vernünftig." has a wrong comma and lacks "sich". It is also correct as spoken German: the player echoes Zara's advice and comments on it, with "das" left out. The claim holds only if the infinitive is read as the subject. This was the closer call of the two.
- **Language (de) 4**, `src/i18n/locales/de/dialogue-station.js:168` (`dialogue.osman_luyten.region_talk`). Claim: "Für Medikamente zahlen sie drauf" can mean that they lose money on medicine. Duden's first sense of "draufzahlen" is "drauflegen", the verb proposed instead, and making a loss goes with "bei", not "für".

Rejected in part:

- **Spec Compliance A 1**: a guide row saying that the test passes without the language. S9 makes the test fail instead.
- **Spec Compliance B 1**: the claim that the typography test has no way to exempt a line. Its last test already filters by key.
- **Error Handling A 1**: the right edge given for Portuguese (about 319px at 320px). The verifier measured 327px. Three redundant declarations were dropped from the fix.
- **Contract & Integration B 1**: the wording "der Frachtraum hat sich ins All entleert". S1 uses the German reviewer's text, which is more natural and stays true when the hold is empty.

Changed:

- **S2** is on a line this branch didn't touch. The verifier moved it in scope because the branch changed the English and left the Chinese behind.
- **S1, S2, S3, S4, S8, and S9** were raised from medium to high confidence, because the verifier traced, measured, or ran them.

## ovid/german @ 061025f1 — 2026-12-27

Report: `paad/code-reviews/ovid-german-2026-12-27-13-33-55-061025f1.md`

Rejected:

- **Error Handling B 3**, `tests/unit/i18n-german-glossary.test.js:107`. Claim: the test against a singular verb after a good misses `{good, select, …}` and most verbs. The gap exists, but no message invites the mistake. In English a verb follows the good only in `danger.warning.restrictedGood`, whose form the pattern covers. The proposed pattern was never run.
- **Error Handling B 4**, `tests/unit/i18n-german-player-gender.test.js:17`, `:23`, and `:33`. Claim: the test misses compounds ("Frachterpilot"), greetings with no comma ("Hallo Fremder!"), and "einem Händler wie dir". The test's header says that it catches the common shapes, not every one. No current line gives the player a gender.

Rejected in part:

- **Error Handling B 1**, `tests/unit/i18n-german-typography.test.js:44`. Claim: the number rule misses an English thousands comma ("100,000 Credits"). No English or German message holds a literal number like that; amounts come through `{n, number}`. The hyphen half is S4.
- **Error Handling B 2**, `tests/unit/i18n-german-glossary.test.js:142`. Claim: the test should also catch the formal *Sie*, and "Schau", "Sieh", and "Nimm". Nothing in the guarded lines or their English suggests them, and a *Sie* check needs special cases for the start of a sentence. The rest is S5.
- **`game.ship.effect.distressChance` in the other languages** (mentioned by Contract & Integration B and Language (de), and put to the verifier by the orchestrator): the English, French, and Portuguese are terse, not wrong. Each uses the singular name of the combat option. The review of 9b63ee6 rejected the French for the same reason (FR16). The Spanish and Chinese are OOSS2 and OOSS1.

Changed or merged:

- **S1** merges Logic & Correctness A 1, Error Handling A 2, and Contract & Integration A 1. Its minimum width is 220px, because the 11rem and 12rem two of them proposed are narrower than the Spanish list, which would still shrink.
- **S2** merges Contract & Integration B 1 and Language (de) 1, which proposed the same text.
- **I1**: Error Handling A proposed opening the list upward, or moving the picker to the top of the popover. The verifier made the popover scroll instead, which also helps when the popover is taller than the window.
- **S3** was raised from 65 to 75, because the verifier traced all three callers of the luck roll.

## ovid/german @ 19614e76 — 2026-12-27

Report: `paad/code-reviews/ovid-german-2026-12-27-13-59-51-19614e76.md`

Rejected:

- **Language (de) 2**, `src/i18n/locales/de/tutorial.js:26-27` (`tutorial.buyRestricted`). Claim: "In jedem System sind andere Waren reguliert" wrongly says that every system has its own list. It is also correct: "in jedem … andere" is the ordinary German way to say that something varies from place to place. The English generalizes as loosely, because two systems in the same zone restrict the same goods. The Chinese also says that they all differ. The advice, to check before every jump, is right.

Rejected in part:

- **Error Handling B 1**, `game.broker.rumor.price`: the alternative fix "die Preise gerade richtig gut sind". It would bring the doubt in the English (OOSS1) into the German.
- **Language (de) 1**, the same message: the wording "die Preise … richtig günstig". A price is *niedrig*; a good is *günstig*.
- **Language (de) 3**, `dialogue.kim_tau_ceti.request_loan`: the wording "nachweislicher Erfahrung". S3 uses "nachgewiesener", which is more usual.

Changed or merged:

- **I1** merges Error Handling B 1 and Language (de) 1.
- **S2** was raised from 72 to 80, because the verifier traced the value, and the list on the same panel already calls it "Einheiten".
- **OOSS1** was not raised by a reviewer. It came from the orchestrator's question about the English behind I1.

## ovid/personalization @ c52f7385 — 2026-12-27

Report: `paad/code-reviews/ovid-personalization-2026-12-27-15-07-00-c52f7385.md`

Rejected:

- **Logic & Correctness A 3** and **Error Handling A 2**, `src/game/utils/captain-name.js:15` (`UNSAFE`). Claim: names with the flags of England, Scotland, or Wales are refused, though other emoji are accepted. This is true, but the design doc's "Name rules" refuse format characters and allow only ZWJ and ZWNJ, and the code does exactly that.
- **Error Handling B 5**, `src/components/CaptainNameSetting.jsx:21-25`. Claim: a name typed in the settings menu is lost without notice when the menu closes. The field has its own "Save name" button, so closing the menu without it discards the edit, as is usual. Saving on blur is a design preference. The loss the player doesn't choose is I2.
- **Contract & Integration B 4**, `tests/unit/i18n-french-player-gender.test.js:223-258`, `tests/unit/i18n-spanish-player-gender.test.js:168-203`, and `tests/unit/i18n-brazilian-portuguese-player-gender.test.js:212-248`. Claim: the same 35 lines are copied into three tests. It is a matter of style: the copies agree, and the guide tells translators to copy these files.
- **Language (es) 2**, `src/i18n/locales/es/narrative.js:110` (`narrative.jump_quiet_moment.2`). Claim: "comandantes de carguero" should become "capitanes" once the player chooses a form. The current text is correct: the design leaves mentions of captains in general alone, and *comandante* is the glossary's term.

Rejected in part:

- **Spec Compliance B 1**, `epilogue.reputation.remembered`. Claim: it breaks the design by using the name in third-person narration. The narrator addresses the player as "you", and the name stands in for that "you".
- **Logic & Correctness B 3**, **Contract & Integration B 3**, and **Spec Compliance B 1**: strangers' lines (`vasquez_epsilon.greeting.firstMeeting`, `liu_wolf359.greeting.neutral`) and loan notices (`greeting.loanDueToday`) are arguable, not clear violations of the name rule. S2 lists them apart.
- **Contract & Integration A 1**, **Concurrency & State B 1**, and **Spec Compliance A 1**: the fix `readStoredForms() ?? forms`. When a write fails and storage has no value for the language, it loses a choice that the current code keeps.
- **Logic & Correctness A 1** and **Error Handling A 1**: the fix of storing `'neutral'`. It doesn't cover a failed write.
- **Error Handling B 1**: both proposed fixes. `overflow-y: auto` on the title screen alone scrolls the art away, and a scroller on `.menu-content` clips the open language list.

Changed or merged:

- **I2** merges Logic & Correctness B 1 and Error Handling B 2.
- **S1** merges Logic & Correctness A 1 and 2, Error Handling A 1, Contract & Integration A 1, Concurrency & State A 1 and 2, Concurrency & State B 1, and Spec Compliance A 1.
- **S2** merges Logic & Correctness B 3, Contract & Integration B 3, and Spec Compliance B 1. The verifier lowered it from important to suggestion.
- **S3** merges Logic & Correctness B 2 and Error Handling B 3.
- **S4** merges Contract & Integration B 2 and Spec Compliance B 2. The verifier lowered it from important to suggestion, because no text is wrong today.
- **S7** is the branch's part of Error Handling A 3. The older part, at line 55, is OOSS1.
- **S8** merges Error Handling A 4 and Spec Compliance A 5.

## ovid/personalization @ f600df35 — 2026-12-27

Report: `paad/code-reviews/ovid-personalization-2026-12-27-15-58-06-f600df35.md`

Rejected:

- **Contract & Integration A 2** and **Spec Compliance A 3**, `docs/specs/react-migration/tasks.md:157,170-172`, `docs/specs/ship-personality/requirements.md:68,147`, and `docs/specs/ship-personality/design.md:625,737`. Claim: these still say a blank ship name becomes "Serendipity". This is true, but they record finished work: `DEVELOPMENT.md` calls `docs/specs/` "older feature specs" and `react-migration` "historical". The branch did update the requirement and the property that the ship-naming test cites.
- **Spec Compliance A 2**, `src/game/state/managers/ship.js:229-235` (`updateShipName`). Claim: a blank ship name is refused only in the dialog, against the rule to gate actions in the manager. No failure is reachable: `App.handleShipNamed` is the only caller and passes a checked name. The manager stores the default for a blank, as its comment says, and a new game already starts with that name. Making it refuse is a design choice.

Rejected in part:

- **Logic & Correctness A 1**, **Contract & Integration B 1**, and **Spec Compliance A 1**, `src/i18n/index.js:383` (`formatWith`): the proposed code change to treat 。 like ".". The dot belongs to the name and 。 ends the Chinese sentence, so they are different marks. This rests on the Chinese reviewer's reading of CY/T 154-2017 and the verifier's judgment, not on a clause about this exact case.
- **Contract & Integration B 1**, same line. Claim: a name typed with a Chinese full stop (雷耶斯。) gives 。。. The verifier reproduced it, but no real name or abbreviation ends in 。, and the design keeps a name as typed.
- **Spec Compliance B 1**, `dialogue.tanaka_barnards.hint.rep`. Claim: players blocked at stages 4 and 5 often see the line. The rewards of the stages before already reach those thresholds, so it returns there only if reputation drops.

Merged:

- **S2** merges Logic & Correctness A 2, Error Handling B 1, and Spec Compliance B 2.
- **S4** merges Logic & Correctness A 1, Contract & Integration B 1, and Spec Compliance A 1.

## ovid/personalization @ 3899265e — 2026-12-27

Report: `paad/code-reviews/ovid-personalization-2026-12-27-18-20-08-3899265e.md`

Rejected:

- **Spec Compliance A 2**, `src/game/state/game-coordinator.js:852` (`restoreState`). Claim: when the first load fails after the state events have begun, the failed save's captain name stays in the message layer. The verifier reproduced it in a scratch test, but no player can reach it. The only first load is in `initializeGame()`, which calls `initNewGame()` before React renders, and that clears the name. The title screen's Continue button loads only when a game already exists. The design doc's sentence is about the previous game's name, and here there is none.

Rejected in part:

- **Error Handling B 1**, `src/features/station/StationPeople.module.css:58-62`: the proposed fix, `hyphens: auto; overflow-wrap: anywhere` on the badge, is only the second choice in S1. It stops the overflow, but splits words that fit today. The verifier also corrected the default-size overflow from 7.6px to 3.6px, because the game's scrollbars are 11px wide, not 15px.
- **Language (fr) 1**, `epilogue.reputation.remembered`: the wording "quelqu’un" alone. It drops "trader"; S2 uses "quelqu’un du métier".

## ovid/personalization @ 292be214 — 2026-12-27

Report: `paad/code-reviews/ovid-personalization-2026-12-27-18-59-20-292be214.md`

Rejected:

- **Spec Compliance B 3**, `src/i18n/locales/fr/dialogue-traders.js:102` and `src/i18n/locales/de/dialogue-traders.js:95` (`dialogue.rodriguez_procyon.region_talk`). Claim: Rusty calls a named captain "capitaine" or "Captain" here, and neither the design nor the guide lists the line as an exception. The documents allow it. The guide says to use the name in the same lines as the English and to keep the title elsewhere, and the English here is "Sol Sphere, kid", with no name or title. The design's exceptions are for lines whose English has the title. The French word was chosen on purpose in the review of `b823aac6` (S3), and the French and German reviewers both call the current text correct.

Rejected in part:

- **Error Handling B 1**, `src/components/CaptainNameField.jsx:32-35`: the possible fix of `scroll-margin-bottom` on the captain's field, which the reviewer already doubted. Measured, it shows the message after a click on Confirm, but not after Enter.
- **Spec Compliance B 2**, `docs/plans/2026-12-27-captain-name-design.md:129`. Claim: `.outcome-label` in `OptionCard.module.css` got no wrapping change. It inherits `overflow-wrap: anywhere` on a phone.

## ovid/personalization @ 635566da — 2026-12-27

Report: `paad/code-reviews/ovid-personalization-2026-12-27-22-29-37-635566da.md`

No finding was rejected outright.

Rejected in part:

- **Spec Compliance B 1**, `docs/plans/2026-12-27-captain-name-design.md:125-130`: parts of the proposed wording. "Service rows share the row shape" isn't new, since `main` already had one shape for people and services. "Encounter labels (…) wrap or break" is too broad: only the distress call's cost labels changed, and only the headings of the jump warning and negotiation panels.
- **Contract & Integration B 1**, same lines: parts of the proposed wording. The threat badge drops below its label only when it can't fit beside it. The labels are outside the option cards, so they need their own bullet.
- **Spec Compliance A 1**: moving both commits to their own branch as an equal choice. `4175c480` can't move cleanly without the People list commits.

Merged and split:

- **S1** merges Contract & Integration B 1 and Spec Compliance B 1.
- **OOSA1** and **OOSA2** split Spec Compliance A 1. **OOSA2** also merges Spec Compliance B 2.

## ovid/normalize-languages @ 7cb3e1c0 — 2026-12-27

Report: `paad/code-reviews/ovid-normalize-languages-2026-12-27-23-13-16-7cb3e1c0.md`

Rejected:
1. **Spec-A 5**, src/i18n/locales/{en,de,zh-Hans}/narrative.js and `title.shipNaming.story`.
   - Claim: narrative events and opening text never reflect the choice in en, de, and zh-Hans.
   - Reason: the spec limits the work to "characters, passengers, factions, and the epilogue", and the finding itself says the user should decide which reading holds. Narrative events have no forms in French either, and only one line each in Spanish and Portuguese. The one real breach, `tanaka_intro`, is I2.
2. **Spec-B 6**, src/i18n/locales/en/missions.js:22-31 (`passenger.*.line.*`), also de and zh-Hans.
   - Claim: ordinary passengers ignore the choice.
   - Reason: no language has forms in those lines, so no player gets less than another. The spec doesn't require every passenger line to change, and the Cole passenger's line does.
3. **Language (de) 4**, src/i18n/locales/de/story.js:95 (`epilogue.reflection.neutral`).
   - Claim: German drops the captain's rank in the forms.
   - Reason: the German neutral option ("Du hast einen Frachter geflogen") doesn't say "Captain" either, so a form costs nothing and the rule isn't broken. "Ein Mann, der seinen Frachter flog" is a correct rendering.
4. **Language (fr) 2**, src/i18n/locales/fr/dialogue-traders.js:109 (`dialogue.chen_barnards.greeting.neutral`).
   - Claim: "Encore un marchand" loses Chen's habit of dropping articles.
   - Reason: it is the natural, correct French for "Another trader.", and she keeps articles in other lines. "Nouveau marchand" could also mean someone new to the trade.
5. **Language (pt-BR) 2**, src/i18n/locales/pt-BR/dialogue-tanaka.js:190 (`dialogue.tanaka_barnards.greeting.line.stranger`).
   - Claim: "esteja interessado em algum negócio" means a deal, not a matter to raise.
   - Reason: "business" allows both readings, *negócio* covers both, and she is talking to a trader. The current translation is also correct.
6. **Language (zh-Hans) 8**, src/i18n/locales/zh-Hans/dialogue-tanaka.js:97 (`dialogue.tanaka_barnards.mission_2_complete`).
   - Claim: Chinese should add "a man/woman of your word" as English does.
   - Reason: the Chinese keeps the meaning and changes only the term of address, which is what the spec asks. English and German are the deviation (S9). 你 with 先生/女士 is ordinary Chinese.
7. **Language (zh-Hans) 9**, src/i18n/locales/zh-Hans/dialogue-tanaka.js:274 (`dialogue.faction.attitude.veryHigh`).
   - Claim: 事业真正的弟兄/姊妹 is a literal copy and out of voice.
   - Reason: 弟兄 and 姊妹 are normal for comrades in a cause, and the structure matches the accepted neutral line, so this is a preference. The proposed 好兄弟 contains 兄弟, which the guide and the glossary test ban.

Rejected in part:
8. **Logic-A 1, Logic-B 4, Spec-A 2, Spec-B 1**, src/i18n/locales/en/dialogue-traders.js:80 and src/i18n/locales/de/dialogue-traders.js:28 and :79 (`ask_tip`, `greeting.neutral`; not every lens named all three lines).
   - Claim: sir/ma'am and Chef/Chefin cost the captain their rank.
   - Reason: both show as much respect as the title. The rule forbids only a bare man/woman, and the guide lists Chef/Chefin as an approved term. The junior or peer terms went to S1.
9. **Logic-B 6, Spec-A 3, Spec-B 4**, src/i18n/locales/en/dialogue-tanaka.js:254 (`dialogue.yumi_delta_pavonis.greeting.line.round0`).
   - Claim: English "Dude" / "Girl" are unequal.
   - Reason: as an opening exclamation, "Girl," is peer slang and matches "Dude," in tone and age. Three of the reports that raise it concede this. Removing `girl` from `GENDERED` is rejected with it. The German pair is S4.
10. **Spec-B 2**, src/i18n/locales/zh-Hans/dialogue-traders.js:177 (`dialogue.whisper_sirius.greeting.trusted`).
    - Claim: 你 with 先生/女士 clashes as the German does.
    - Reason: 先生 and 女士 are commonly used with 你. Unlike "mein Herr", they don't require the formal pronoun.
11. **Language (zh-Hans) 7**, src/i18n/locales/zh-Hans/dialogue-station.js:130 and :138 (`dialogue.osman_luyten.greeting.neutral`, `.market_intel`).
    - Claim: 帅哥/美女 should be 哥们儿/姐们儿.
    - Reason: 帅哥/美女 is an ordinary address from a trader, the guide lists it, and nothing is lost in these lines. The replacement is banned in all four lines. Lines 122 and 124 survive as S7 with other wording.
12. **Language (zh-Hans) 1**, src/i18n/locales/zh-Hans/story.js:69: only the proposed 男商人/女商人 is replaced (see I3). The finding stands.
13. **Logic-B 6**, src/i18n/locales/de/dialogue-tanaka.js:257: only the proposed "Großer/Große" is demoted to an alternative (see S4). The finding stands.

## ovid/normalize-languages @ 12e3db6e — 2026-12-27

Report: `paad/code-reviews/ovid-normalize-languages-2026-12-27-23-33-26-12e3db6e.md`

No finding was rejected outright.

Rejected in part:

1. **Logic-B 1, Error-B 1**, src/i18n/locales/en/game-npc.js:36 and the other five catalogs (`game.mission.cole.mandatory`).
   - Claim: this line needs the form too.
   - Reason: `buildColeFavorOffer` always puts it last in the same message, after the offer, so it can't be the first thing Cole says.
2. **Six of the seven lenses behind I1**, src/i18n/locales/es/game-npc.js:31 (`game.mission.cole.cole_intimidation.offer`).
   - Claim: all three offers need a term of address in all six catalogs.
   - Reason: this one already differs by form, through *lo/la/le* with *usted*. 17 lines change, not 18.
3. **Spec-A 1**, tests/unit/i18n-captain-messages.test.js:74-84 (S1).
   - Claim: it is Important, or else the spec and the test comment could be narrowed.
   - Reason: a message that has forms comes first unless the player pays and meets Cole in the same docking, so it is a Suggestion. The spec states the intent plainly, and the insertions are small.
4. **Spec-B 2**, `dialogue.kowalski_alpha_centauri.greeting.family` (S3).
   - Claim: a gendered noun for "professional" would do in every language.
   - Reason: English *professional* and German *Profi* have one form. Only pt-BR takes the noun.
5. **Language (de) 1**, src/i18n/locales/de/dialogue-traders.js:24 (S4): only the proposed "Wie kann ich helfen, Chef?" is replaced, by the address in the greeting. The finding stands.

Considered and not reported:

- **Verifier**, src/i18n/locales/de/dialogue-cole.js:20 (`dialogue.cole_sol.greeting.heatLowWarm`): the forms say "mein zuverlässigster Kunde" and neutral "auf Sie ist wenigstens Verlass". Both praise reliability and differ only in degree.

## ovid/normalize-languages @ 5cbe5f2e — 2026-12-27

Report: `paad/code-reviews/ovid-normalize-languages-2026-12-27-23-48-37-5cbe5f2e.md`

No finding was rejected outright.

Rejected in part:

1. **Logic-A 1**, tests/unit/i18n-captain-messages.test.js:264-277 (S1).
   - Claim: the sibling tests in the file format each line with the register.
   - Reason: only some do. The others read both wordings on purpose, because they look for a wrong word in any of them. The finding stands.
2. **Spec-A 1**, same lines (S1).
   - Claim: it deviates from the spec.
   - Reason: every line in the game meets the spec, and only the test that guards it is weak. Merged under Logic.

Considered and not reported:

- **Verifier**, src/game/data/npc-data.js:348 (`formsOfAddress`), with Cole's warmer greetings and his favor offers.
  - Claim: from reputation 90 he says *tu*, and most of those lines then ignore the form in de, es, and fr, even for a captain he has never met.
  - Reason: he starts at -20, and getting to 90 without once talking to him isn't realistic. *Tu* leaves out the formal term on purpose.

## ovid/indonesian @ 9a16f708 — 2026-12-28

Report: `paad/code-reviews/ovid-indonesian-2026-12-28-01-18-44-9a16f708.md`

1. **Logic & Correctness (A) F9**, tests/unit/i18n-indonesian-glossary.test.js, Okonkwo rule
   - Claim: Ignores -mu and kau.
   - Reason: i18n-family-address.test.js already rejects kamu, kau, and -mu in every `dialogue.okonkwo_ross154.*` line in the formal form, and Anda at family.
2. **Language (id) 7**, dialogue-cole.js:139 `dialogue.okonkwo_ross154.greeting.hostile`
   - Claim: "luka di mata" reads as an eye injury.
   - Reason: A common figure for inner hurt, and it leads naturally into "tempat penyembuhan" from a pastor.
3. **Language (id) 31**, dialogue-tanaka.js:278 `dialogue.faction.karma.veryBad.lawful`
   - Claim: "berbau masalah" is a gaze that smells.
   - Reason: Berbau is an established figurative verb for "hinting at"; the current text is understood and idiomatic.
4. **Language (id) 40**, repair.js:42-43 `repair.panel.donorLabel`, `repair.panel.cannibalizeButton`
   - Claim: "Kanibal" is only a noun.
   - Reason: It is the bare command form of the verb used at repair.js:20 ("dikanibal"), just as "Tambal Darurat" is on the button beside it.
5. **Language (id) 42**, danger-text.js:6 `danger.text.tier.authority.trusted`
   - Claim: One tier name in two forms.
   - Reason: A different scale from the NPC tiers, with its own names (Teladan, Buronan); "Tepercaya" is correct and never shown as the NPC tier.

## ovid/indonesian @ ee02bebe — 2026-12-28

Report: `paad/code-reviews/ovid-indonesian-2026-12-28-09-30-21-ee02bebe.md`

No finding was rejected outright.

Rejected in part:

1. **Contract & Integration (B) 1**, game-encounters.js:11 `game.combat.modifier.source` (S3)
   - Claim: "Tabiat: Sensor Peka: +5%" collides with the colon the panel adds.
   - Reason: it reads as category, item, and value, and Brazilian Portuguese has the same form. Changing it is a preference.
2. **Contract & Integration (B) 1**, app.js:45 `app.encounterOutcome.crewEscalates` (S3)
   - Claim: "Gagal: awak perompak makin ganas: Kuat (…)" runs two colons together.
   - Reason: the second colon introduces the new level after a full clause, so the sense is clear. German is built the same way.

## ovid/indonesian @ d6c3e6c2 — 2026-12-28

Report: `paad/code-reviews/ovid-indonesian-2026-12-28-10-02-57-d6c3e6c2.md`

No finding was rejected outright.

Rejected in part:

1. **Logic & Correctness (A) F1 and Error Handling & Edge Cases (A) F2**, `danger.combat.returnFireFailureJobs` and `danger.inspection.hiddenPenalty` (S1), the fix
   - Claim: replace the colon before `{jobs}` with a dash and change nothing else.
   - Reason: after a list with commas, the dash can seem to explain the whole list, and the debt would still follow the last job's cost. The report has a semicolon, the dash, and the debt beside the fine.
2. **Logic & Correctness (A) F1 and Error Handling & Edge Cases (A) F2**, the same keys in the six older languages
   - Claim: one fault of this branch, across seven catalogs.
   - Reason: those lines are older than the branch, and it doesn't change how they behave. They are out of scope, as `9b180fd9`.

## ovid/clean-landing-page @ 4aad426d — 2026-12-28

Report: `paad/code-reviews/ovid-clean-landing-page-2026-12-28-11-14-52-4aad426d.md`

Rejected:

1. **Logic & Correctness (B) 4**, tests/property/ship-name-sanitization-dialog.property.test.jsx:77-79 and tests/property/import-resolution.property.test.js:246-251
   - Claim: they assert the length in UTF-16 units, not in characters as the player sees them.
   - Reason: ship-manager.test.js:38-47 already pins the real rule with emoji. The generators make only printable ASCII, where the two counts are equal.
2. **Contract & Integration (A) 2**, docs/specs/react-migration/design.md:523-570 and tasks.md:154, 156
   - Claim: the `ShipNamingDialog` sample and the task list use names this branch removed, and contradict Properties 57 and 58.
   - Reason: they are the plan of a finished migration and were already wrong on main. The branch updated the parts that set rules.
3. **Language (pt-BR) 1**, `components.captainForm.neutral`
   - Claim: "Neutro" should agree with "forma", as "Neutra".
   - Reason: the current text is also correct. It names a grammatical gender, as "No masculino" and "No feminino" beside it do.

Rejected in part:

1. **Logic & Correctness (B) 2**, tests/unit/ship-naming-dialog.test.jsx:43, 48 and tests/property/ship-name-sanitization-dialog.property.test.jsx:140 (S9)
   - Claim: typing the default name can't tell a submitted name from a lost one.
   - Reason: other tests submit and trim names that aren't the default. Only the case in captain-settings.test.jsx stands.
2. **Contract & Integration (A) 1**, docs/plans/2026-12-27-captain-name-design.md:57 (S5)
   - Claim: the warning about `sanitizeShipName()` is stale.
   - Reason: it describes the code as it was when the task was set, not a standing decision.
3. **Security (A) 1**, src/game/utils/ship-name.js:18 (S2), the bug class and the fix
   - Claim: the finding is a security one, and `/<[^<>]*>/g` fixes it.
   - Reason: no attacker can supply a name, so it is Error Handling. The pattern leaves tag-shaped text from nested input, which an existing property test forbids.

## ovid/clean-landing-page @ 2658803c — 2026-12-28

Report: `paad/code-reviews/ovid-clean-landing-page-2026-12-28-11-34-37-2658803c.md`

No finding was rejected outright.

Rejected in part:

1. **Contract & Integration (A) 1 and Spec Compliance (B) 1**, src/features/title-screen/TitleScreen.jsx:165 (S1), the severity
   - Claim: Important.
   - Reason: the settings can still be reached from the colony with the HUD's Dock button, or on a phone turned to more than 600 px wide. Nothing is lost.
2. **Contract & Integration (A) 1**, src/features/endgame/PostCreditsStation.jsx (S1)
   - Claim: the colony has no undock and no map.
   - Reason: the HUD's Dock button undocks there (src/App.jsx:351-352), and `undock()` has no check for the credits.
3. **Spec Compliance (B) 1** (S1)
   - Claim: a phone player can't turn Background off without starting a new game over the finished one.
   - Reason: the same routes. Opening the naming dialog doesn't write a save either; Confirm does.
4. **Spec Compliance (B) 1**, tests/unit/sound-modal.test.jsx:147 and tests/unit/captain-settings.test.jsx:186 (S1), as the place of the fault
   - Claim: the tests pin the wrong behaviour.
   - Reason: they pin a deliberate choice about the title screen. The gap is at the colony.
5. **Contract & Integration (A) 1 and Spec Compliance (B) 1** (S1), the alternative fix
   - Claim: show the controls on the title screen only when there is a save, or a finished one.
   - Reason: it brings back what the branch removes on purpose. The colony is where they are missing.
6. **Contract & Integration (B) 1**, notes/uat.md:127 (S2), the fix
   - Claim: change "Serendipity" to "Rocinante".
   - Reason: "Rocinante" is in no catalog, so the scan can't flag it. The warning should go.
7. **Spec Compliance (A) 2**, docs/specs/ship-personality/requirements.md:68, :144-148 (S4)
   - Claim: the branch made the blank-name rules (4.3 and 10.4) stale, and the requirements should be rewritten.
   - Reason: main's dialog already refused a blank name. It is the spec of a finished feature, so a note is enough.

## ovid/japanese @ 25c66b08 — 2026-12-28

Report: `paad/code-reviews/ovid-japanese-2026-12-28-12-48-50-25c66b08.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec B, finding 8 | `tutorial.js:12` (`tutorial.replay`), `components.js:34` (`components.errorBoundary.reload`) | Two button labels are longer than they need to be | Both are correct translations ("Replay tutorial", "Reload Application"). The finding only compares text widths; nothing was rendered, and no overflow or bad wrap was shown. It is a preference. |
| Language (ja), finding 10 | `game-ship.js:84` (`game.ship.failure.hullBreach`), `danger.js:284` (`danger.failure.breachDescription`) | 貨物室の空気が宇宙に噴き出しました narrows the loss to air | The English is "the hold vented to space", which is literally that. The current text is also correct, and `danger.failure.breachEffects` (`danger.js:287`) states the cargo loss. |
| Language (ja), finding 16 | `game-npc.js:29` (`game.mission.cole.cole_passenger.offer`, polite branch) | 友人を一人、乗せていただきます doesn't say who carries the friend | 〜ていただきます is a standard firm "you will do this for me". It suits Cole's cold politeness, and the context (his friend, the captain's ship, a job offer) settles who carries whom. The current text is also correct. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic A 1, Error A 1 | `css/base.css:51` | Main proposal: `break-word` in the bare `:lang(ja)` rule, with `anywhere` on the specific items | `:lang(ja)` would beat a one-class `.upgrade-name { overflow-wrap: anywhere }`, and upgrade names overflow by 24-25 px at 320 px. The rule must move to `:root:lang(ja)`. |
| Logic A 1, Error A 1, Contract A 1 | `css/base.css:51`, `.finance-btn` | Alternative: exempt only the finance buttons and keep `anywhere` global | It fixes the buttons but leaves min-content at one character everywhere else. |
| Spec A 1 | `docs/adding-a-language.md:464-468`, `SystemPanel.module.css:131` | Fix: add `overflow-wrap: normal` beside `keep-all` on each label | It treats each label separately. Moving the global rule to the root with `break-word` removes the cause. The guide update from this finding is kept in I1. |
| Spec B 3, Language (ja) 6 | `danger.js:45, 65, 153, 154, 196, 209, 212, 215, 223, 225, 231, 320, 390`; `trade.js:46, 48` | からの is needed in the compact labels too | As a label or before a number (当局の評判−5), the short form is normal and clear. Spec B itself says these can stay. |
| Spec A 3, Spec B 5 | `dialogue-station.js:144` | Change Zara's line to 兄さん / 姉さん | The English is a joking "boss man / boss lady", and the current words fit it. The guide is what needs the exception. |
| Spec B 2 | `matrix.js:60-61` | Severity Important, the length argument, and 依存先 / 依存元 as the fix | It affects only the code viewer. Length alone is not a bug. 依存元 is itself ambiguous. |
| Spec B 7 | `upgrades.js:39` onward | Alternative fix: change the strings to です・ます | Plain item text is standard in Japanese games. Only the guide needs the change. |

## ovid/japanese @ 95f8f9f8 — 2026-12-28

Report: `paad/code-reviews/ovid-japanese-2026-12-28-13-13-34-95f8f9f8.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Contract A, finding 2 | `css/variables.css:206-210`; `src/components/LanguageSelect.jsx:16-20`; `src/components/CustomSelect.jsx:296` | The picker draws 日本語 in a Chinese font on other pages, and 简体中文 in a Japanese font on a Japanese page | Both labels were rendered with both font lists on macOS. At 16 px they look the same, and at 60 px the difference is barely visible. Every character is correct and readable. |
| Spec A, finding 1 | `docs/adding-a-language.md:99-105`; `missions.js` (`passenger.fullName.eastAsian`); `src/game/mission-text.js:140-147` | The 田中 `select` contradicts ADR 0019 and `CLAUDE.md`, and the guide's reason is only partly true | It is the author's recorded decision after the last review. The guide names the ADR and says why the case is safe, and `passenger-names.test.js` pins 田中ジュン. The reason holds: `i18n-catalogs.test.js` requires the English placeholders, so an id needs one in every language or a new exemption. |
| Spec B, finding 1 | `src/i18n/locales/ja/npcs.js:6`; `dialogue-traders.js:137, 184, 187`; `docs/adding-a-language.md:75, 99-100` | ウェイ・チェン should be チェン・ウェイ, or the guide should limit the surname-first rule | The guide's NPC row records ウェイ・チェン as the choice, and the surname-first rule is in the passage on generated passenger names. A katakana name in Western order with a dot is normal for a character known by an English-order name. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic A, finding 2 | `i18n-japanese-glossary.test.js:95` | Widening only the lookahead catches `tu {行くわ}` | く isn't in the class before わ. The fix in S2 widens that class too. |
| Logic A, finding 3; Error A, finding 1 | `tests/japanese-address.js:22-24` | Their separate patterns | Replaced by one merged pattern, which also fixes また？ and どうぞ。 |
| Contract A, finding 1 | `TradePanel.module.css:399` | Alternative fix: `overflow-wrap: anywhere` | Not needed. With the rule deleted, nothing overflows in any language from 320 to 430 px. |
| Error B, finding 1 | `dialogue-tanaka.js:192` (`stage2Done`) | Change its つ to 個 for consistency | The value is always 5, and 5つ is correct. |
| Language (ja), finding 2 | `story.js:8, 10` | 15の星系 and 30の星系 are wrong | Both are normal Japanese at 10 and above. A change there is only for consistency. |

## ovid/japanese @ 399f3db5 — 2026-12-28

Report: `paad/code-reviews/ovid-japanese-2026-12-28-13-46-32-399f3db5.md`

Rejected outright: none.

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic B, finding 1 | `src/game/data/dialogue/captain-vasquez.js:76-107` | The example that joins Vasquez's `metBefore` greeting with `goodKarma` | The code never makes that pair: `metBefore` is used only below warm, and `goodKarma` only at warm or better. The `warm`, `friendly`, and `family` greetings do show the fault. |
| Logic B, finding 1 | `src/game/data/dialogue/whisper.js:62-90` | Whisper has the fault at warm or better | Only the `warm` greeting ends in ？. `friendly` and `trusted` end in 。 and join correctly. |
| Logic B, finding 1; Error A, finding 2 | `dialogue.faction.karma.*`, `dialogue.faction.attitude.*` in the other catalogs | Fix: drop the leading space in every catalog | With `trim()` in `joinSentences()`, the other seven languages stay the same, and no catalog or existing test has to change. |
| Logic A, finding 2; Contract A, finding 1; Spec A, finding 1 | `docs/adding-a-language.md:596-599` | Alternative fix: narrow the wording to "compares `getLocale()` with one language" | It leaves `css/base.css` out of a table that claims to list every such file. One pattern and one row fix both. |
| Logic A, finding 2; Contract A, finding 1 | `tests/unit/i18n-language-guide.test.js:25-26` | The pattern also misses `locale === 'ja'`, `useLocale() === 'ja'`, and `getLocale() !== 'ja'` | True, but no file in `src/` has any of these today. S1's fix adds the first one only to `src/i18n/index.js`, which already has a row. |
| Spec B, finding 1 | `docs/adding-a-language.md:78` | Alternative fix: record the exception in the guide and make the other lines match it | It would change eight correct lines to suit two. |
| Language (ja), finding 2 | `src/i18n/locales/ja/dialogue-tanaka.js:297` | The polite wording `…目をしておいでです` | It is old-fashioned beside its siblings, which use いらっしゃる. The report uses `していらっしゃいます`. |

## ovid/japanese @ 898fe435 — 2026-12-28

Report: `paad/code-reviews/ovid-japanese-2026-12-28-14-39-03-898fe435.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec B, finding 1; Language (ja), finding 1 | `danger.js:45, 65, 154, 155, 197, 210, 213, 216, 224, 226, 232, 321, 391`; `trade.js:46, 48` | 当局の評判−5 must be 当局からの評判−5, and the fence button contradicts its accessible label | Decided at 25c66b08 for the same lines, and nothing here is new. That report already cited the accessible label as the right form for a sentence. These lines are labels or fragments that end in a number, not sentences such as 評判が悪い. The visible and spoken fence texts differ in the same way in English. The glossary pattern stops at が and を because only a sentence can be misread. |
| Language (ja), finding 2 | `dialogue-tanaka.js:296-297`, `dialogue.faction.karma.veryBad.lawful` | 厄介事を抱えた目 sounds sympathetic; use 厄介事を起こしそうな目 | The current wording is also correct. The English can mean "troubled" too. Spanish, French, and Portuguese keep the image of the eyes; German, Indonesian, and Chinese choose the wary sense. 厄介事 is bad business, not sorrow, so someone who carries it is someone to be wary of. The line was reworded one commit ago on the last review's advice. |
| Language (ja), finding 3 | `dialogue-cole.js:199`, `dialogue.okonkwo_ross154.help.whatHelp` | どんな助けをしてくれるの isn't natural | It is grammatical, has the right meaning, and suits both registers. 力になる is smoother, but that is a preference. |
| Spec B, finding 3 | `dialogue-cole.js:73, 49`, `defiant_response.neutral`, `debt_talk.high` | Plain sentences in Cole's formal text must become です・ます | The report at 25c66b08 asked for `そちらは私に借金がある。` in both branches. Cole's data asks for "short clipped sentences" (`npc-data.js:59`), and polite sentences surround them. |
| Spec B, finding 4 | `dialogue-tanaka.js:13`, `greeting.vasquezUnderstood` | The captain's polite line must say バスケス船長, not バスケス | Yuki Tanaka, whom the captain is answering, says plain バスケス in her own polite lines. Repeating the name as she says it is correct. The guide's さん rule is about the captain's name. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic A, finding 1 | `tests/japanese-address.js:26` | Its replacement for the か pattern | Its list of exceptions lacks 確, なぜ, なに, どちら, ほか, and いくつ, and it also matches か before a space, 。, or the end of the text. The report's version needs か？. |
| Logic A, finding 2 | `rusty-rodriguez.js:54`, `whisper.js:105` | Move `\n\n` from the messages into the code | The code and catalogs are right; only the guide is wrong. |
| Spec A, finding 1; Contract A, finding 1 | `docs/adding-a-language.md:259-263` | That this branch caused the `loanOwed` error | It is on `main`, so it is out of scope, as `e5143d94`. |
| Spec B, finding 2 | `ja/hud.js:10` | Alternative fix: take out the space, or use ： | The space keeps the name apart from the number, and the test records it as deliberate. |

## ovid/consequences @ d9960d71 — 2026-12-28

Report: `paad/code-reviews/ovid-consequences-2026-12-28-18-01-06-d9960d71.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Language (pt-BR), finding 3 | `pt-BR/ship-loss.js:18` `shipLoss.bill.title` | "O que custou" is an unfinished clause; use "Quanto custou" | It is a normal clause with a dropped subject. The rows include time and jobs, which "quanto" fits less well. A preference. |
| Language (ja), finding 3 | `ja/ship-loss.js:16` `shipLoss.rescued.tow` | Plain つもりです states the speaker's own intention | It is also grammatical for a third person, and コール is the subject of the clause before it. |
| Language (ja), finding 5 | `ja/ship-loss.js:34` `shipLoss.bill.defaulted` | 借りたお金 should be 融資 | The meaning is right, and the catalog already says 借りたお金 for these loans (`dialogue-traders.js:238`). A preference. |
| Language (ja), finding 6 | `ja/danger.js:110` `danger.risk.destroys` | おそれ should be 恐れ, as elsewhere | Both spellings are correct. A spelling variant, not a second word for a game term. |
| Language (zh-Hans), finding 4 | `zh-Hans/ship-loss.js:10, 12` `shipLoss.cause.fleePirates`, `fleeCustoms` | 躲避 and 逃避 mean avoid or evade; use 甩掉 | The catalog uses these verbs for fleeing: `achievements.js:37`, `danger.js:34, 220`. |
| Language (zh-Hans), finding 5 | `zh-Hans/ship-loss.js:14` `shipLoss.rescued.tow` | 救援队 is a rescue team, not a salvage crew | The crew rescues the captain, and the title is 获救. 打捞 suggests recovering a wreck from water. |
| Language (id), finding 2 | `id/ship-loss.js:16-17, 26`, `id/instructions.js:32` | derek/menderek is a crane or a roadside tow truck | They are the ordinary Indonesian for towing and its fee, used consistently here. The proposal also adds "ke tempat aman", which the English doesn't say. |
| Language (fr), finding 4 | `fr/ship-loss.js:12, 14, 16` `shipLoss.cause.*` | "Le vaisseau a été perdu en fuyant…" is a dangling gerund | The gerund's subject is the ship, which was fleeing or fighting. |
| Language (fr), finding 7 | `fr/instructions.js:33` `instructions.ship.wear` | "Dans une partie difficile" means a game going badly | It is contrasted with "Dans une partie normale", and the modes have those names. The English has the same second reading. A preference. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Spec B, finding 1 | `paad/adrs/0022`, Consequences | The ADR should be corrected too | That section doesn't say when the rescue happens. "First dock" stands under "Why a stake", where it correctly describes the earlier measurement. |
| Language (es), finding 2 | `es/ship-loss.js:16-17` | "les pagó" | It is plural, but refers to the singular "un equipo". |
| Language (fr), finding 1 | `fr/ship-loss.js:18` | "équipe de récupération" | "équipe de secours" was not wrong. |
| Language (fr), finding 6 | `fr/ship-loss.js:6` | "Disparition avec le vaisseau" | It can again be read as "went missing". |
| Language (id), finding 3 | `id/ship-loss.js:6` | "Gugur" | It is for people who fall in service. |

## ovid/consequences @ d95bed30 — 2026-12-28

Report: `paad/code-reviews/ovid-consequences-2026-12-28-18-56-59-d95bed30.md`

Rejected outright: none.

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic B, finding 2 | `ship-loss.js:154`, `navigation.js:310` | Trading at the arrival prices after days have passed is wrong in itself | It is the documented rule: "Fixed on arrival until the ship leaves" (`game-state.d.ts:162`, ADR 0020), and the spec says that the 21 days count as any other days do. Only the disagreement between screens, and its new size, survive as S2. |

## ovid/consequences @ 5f0e69a6 — 2026-12-28

Report: `paad/code-reviews/ovid-consequences-2026-12-28-21-35-07-5f0e69a6.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Language (ja), finding 1 | `ja/ship-loss.js:16` `shipLoss.rescued.tow` | 返してもらうつもりです has no subject, so it can read as the speaker's own intention | The topic, 費用を払ったの ("the one who paid"), is identified as Cole and carries into the clause, and the narrator on this screen never speaks as "I". Naming コール again is a preference. It was also rejected at d9960d71. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Spec B, finding 1 | `src/App.jsx:324-327` | Choosing a star in Find Star during a fatal flight opens the system panel, which shows the loss early | Every way to select a star returns on `isInputLocked` during a flight (`StarMapCanvas.jsx:319, 397`), and the lock is set in the same synchronous run as the loss. Confirmed by running. Only a map that crashes in mid-flight has no lock. The lane color survives as S1, with a different fix. |

## ovid/consequences @ 349afb15 — 2026-12-28

Report: `paad/code-reviews/ovid-consequences-2026-12-28-22-12-53-349afb15.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Error Handling A, finding 1 | `src/sound/jump-sound.js:21` | On a short flight that loses the ship, the jump sound is scheduled in the past, so its spool-up is cut off and the engine comes in abruptly | The delay is negative on about half of these jumps (-0.63 s at worst), but Web Audio clamps a past start time to now. Measured in headless Chrome, the engine's gain still rises smoothly, in 0.4 s instead of 1 s, and peaks on time. A negative absolute time would throw, but no normal path reaches it. |
| Language (pt-BR), finding 1 | `pt-BR/instructions.js:31` `instructions.ship.wear` | "No jogo normal / No jogo difícil" must be "No modo Normal / No modo Difícil" | The current text is grammatical, right in meaning, and clear from the contrast. "Modo" would match the label better, but that is a preference. A similar French claim was rejected at d9960d71. |
| Language (de), finding 1 | `de/ship-loss.js:17-18` `shipLoss.rescued.tow` | "hat dich abgeschleppt" can be read as slang for picking someone up | It is the everyday way to say that one was towed. The salvage crew and the bill in the next sentence rule out the slang. A preference about tone. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic A, finding 1 | `save-structure.js:482` | Moving the package between the hold and the hidden compartment was how players lost the tag | Since 67658fbc (2026-02-20), before Cole's courier favor existed, the trade panel offered no such move for job cargo. The route was storing it with an NPC and taking it back. |

## ovid/blender-1 @ 4188e7ef — 2026-12-29

Report: `paad/code-reviews/ovid-blender-1-2026-12-29-10-32-04-4188e7ef.md`

Rejected outright: none.

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Spec A, finding 5 | `scripts/stations/measure.mjs:61-71` | A tile could go over 48 KB unnoticed, and the pixel limit is ignored | `tiles()` (`kit.py:832`) lowers the quality until each tile fits in 48,000 bytes, and `app.js:708-713` caps the canvas at 8 million pixels. The unchecked texture limits survive as S11. |
| Spec A, finding 6 | `scripts/stations/viewer/app.js:802-845` | Showing no painting while loading, and having no lost-context handler, are defects | Those rules describe the game's docking screen, and this is a development viewer. The rest is in I1 and S12. |
| Error Handling B, finding 3 | `scripts/stations/kit.py:1181` | A part with more than 65,536 corners could fail the save | The limit of 2,500 stored triangles allows at most 7,500 corners per station. The unplaced part survives as S6. |
| Contract A, finding 6 | `scripts/stations/viewer/index.html:489` | An import that can't be resolved in the viewer would fail the game's dependency scan | Vite logs the error, and the dev server carries on without that pre-bundling pass. The needless scan survives as S10. |

## ovid/blender-1 @ f29072e3 — 2026-12-29

Report: `paad/code-reviews/ovid-blender-1-2026-12-29-11-35-44-f29072e3.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec A, finding 4 | `scripts/stations/viewer/app.js:799-800, 817, 820-824` | The viewer should show the painting while a model loads, and when the WebGL context is lost | Those rules describe the game's docking screen, and this is a development viewer that the game doesn't use. Part of the same claim was rejected at 4188e7ef. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic B, finding 5 | `scripts/stations/viewer/app.js:387` | Moving the bay gap with `+ .05 / bay` | The gap would still cut the last centered pane. I1 gives values that were checked numerically. |
| Error Handling B, finding 1 | `scripts/stations/build.sh:20-29` | `trap 'kill "${pids[@]}"'` | It reaches only the `run` subshells, not Blender. S9 has a version tested on a stand-in. |
| Concurrency B, finding 1 | `scripts/stations/build.sh:21-30` | `kill -TERM 0` in the trap | Under `all.sh` it would hit the shared process group. S9 avoids that. |
| Error Handling A, finding 2 | `scripts/stations/viewer/app.js:721` | Testing `st?.fit` alone is enough | A station loaded before already has `fit`, so a bad frame then throws at `:741`. S6 also tests `painted()`. |
| Contract B, finding 3 | `scripts/stations/station_32.py:65-66` | Switching to `lander()` avoids the cream look | `lander()` is cream with rust by default (`kit.py:274`). |
| Spec A, finding 1 | `scripts/stations/NOTES.md:73` | Someone would build a 126 m villa | The row records what was done, and the script already holds the 1.4. Only the stale wording survives, as S16. |

## ovid/blender-1 @ 71e62f4c — 2026-12-29

Report: `paad/code-reviews/ovid-blender-1-2026-12-29-12-30-44-71e62f4c.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec A, finding 3 | `scripts/stations/NOTES.md:45` | Station 5 has two covered window strips, so the note's "one" is wrong | The current code gives 1 of 75, by running the kit's own `covered()` on a copy. `build/station_5.log` says 2 because it is older than the last edit to `station_5.py`. |
| Error Handling B, finding 2 | `scripts/stations/kit.py`, `put()` and `save()` | `decompose()` silently drops shear from a placement | True of the mechanism, but nothing triggers it. The largest error over every placement of all four stations is 0.0000004, and no step in NOTES.md leads to such a matrix. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic B, finding 1 | `scripts/stations/station_7.py` | A `mats` option is enough to make the materials double-sided | `surface()` hard-codes `side` (`viewer/app.js:295`), and `steel` and `brass` need it too. See I1. |
| Logic B, finding 2 | `scripts/stations/station_7.py:84-86`, `station_0.py:70-98` | Dropping `bottom=False` costs 216 triangles on Sirius, and 88 and 216 on Sol | These parts cast shadows, so the cost is double. S1 gives a fix that costs nothing. |
| Logic B, finding 4 | `scripts/stations/station_0.py:103-104` | The foot can't take a second corner cut, so cap the shaft | Matching the two corner cuts closes the slit at no cost. |
| Spec A, finding 1 | `scripts/stations/station_5.py:71` | `cy` of about 0.515 fixes the phone crop | The beacon only grazes the edge, and the "Drag to turn" note lands on the pad. S5 gives values that were tried. |
| Spec A, finding 2 | `scripts/stations/viewer/app.js:273` | The default mirror comes out black | With those values Sirius's mirrors came out darker and grayer, not black. |

## ovid/blender-1 @ 480f705a — 2026-12-29

Report: `paad/code-reviews/ovid-blender-1-2026-12-29-13-10-15-480f705a.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Logic A, finding 3 | `scripts/stations/station_7.py:138-139` | Sirius's two shutter panels overlap by 0.02 units, which would flicker | The overlap is real, but closing it in the viewer changed at most 2 pixels of 1.5 million over seven turns, and the flicker test in `check.mjs` passed. Placing the second copy at z = 1 is harmless if the file is being edited anyway. |
| Spec A, finding 5 | `docs/stations/STYLE-GUIDE.md:244` against stations 12, 31, 45, 51, 56, and 73 | Pages that ask for 45 to 65 percent break the 70 to 85 percent rule, so a builder can't tell which wins | Each page opens by saying that it holds "what is particular to this station", so its own figure wins over the general one. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Spec B, finding 1 | `scripts/stations/viewer/app.js:638` | A larger `cy` would also bring the sun into the phone view | It would put the station's center about 80 percent of the way down the frame. Only a lower camera works. See I1. |
| Contract A, finding 1 | `scripts/stations/viewer/app.js:394` | Pass the converted threshold as a second uniform | `check.mjs` lights every room by setting only `dark` to 0, so a second uniform would leave some dark. S1 converts inside the shader. |
| Error Handling A, finding 1 | `scripts/stations/build.sh:8` | Test Blender with `[ -x "$BLENDER" ]` | It refuses a command name found on the PATH. S5 uses `command -v`. |
| Spec A, finding 8 | `scripts/stations/check.mjs` | `SPIN` must change to match | Only if the spin rate changes. Correcting the page's figures touches no code. |

## ovid/blender-1 @ d1c19fa0 — 2026-12-29

Report: `paad/code-reviews/ovid-blender-1-2026-12-29-14-32-30-d1c19fa0.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Contract B, finding 2 | `scripts/stations/viewer/app.js:686-687` | `v.cx` and `v.cyShift` are read, but no station sets them, and someone could set `cx` expecting it to work like `cy` | Nothing sets or documents them, but nothing goes wrong either. This is unused code, not a bug. Removing both is harmless if the file is being edited anyway. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Contract A, finding 2; Spec A, finding 1 | `docs/stations/station-6.md:43`, `station-82.md:43` | Pages 6 and 82 also contradict the phone rule | Both start from a low camera and give no angle, so "a little higher" can still fit under the limit. |
| Contract A, finding 2; Spec A, finding 1 | `docs/stations/station-45.md`, `station-50.md` | Rewording the phone lines is enough | Page 50's desktop view has the same fault. See S2. |
| Spec A, finding 2 | `docs/stations/STYLE-GUIDE.md:239` | Change "well under 10" to a figure that 9 meets | Sol and Sirius lose the sun on the phone at a total of 8. |
| Error Handling B, finding 1 | `scripts/stations/check.mjs:328-337` | Adding `t=abc&turn=abc` to the address tests the fix | The check passes with the bug present. It needs its own assertion. See S5. |
| Concurrency A, finding 1 | `scripts/stations/build.sh:11` | The old build is deleted, and every Blender is killed | Not reproduced. From zsh, the script died before the `rm` in all 10 runs. From bash 3.2, the build carried on. The lost shell is real. See S4. |

## ovid/blender-2 @ 93997f83 — 2026-12-29

Report: `paad/code-reviews/ovid-blender-2-2026-12-29-18-10-52-93997f83.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Concurrency A, finding 1 | `scripts/stations/check.mjs:193` | Two runs of `check.mjs` at once share `build/bare.png`, so one can judge the other's picture | The shared path is real, but nothing runs two at once, and `all.sh` runs the scripts in turn. Speculative. |
| Spec A, finding 5 | `scripts/stations/station_19.py:21` | Procyon's star has strength 0.95, and the guide says 1.15 | `NOTES.md:193` lists "less glare" among 19's changes, which covers it in part. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic B, finding 4; Contract A, finding 1; Contract B, finding 4 | `scripts/stations/viewer/app.js:642-646` | Steady red beacons are a defect at 6, 14, 19, 23, 33, 36, 46, 49, 50, 52, 53, 57, 64, 65, 91, and 105, and red lamps should be split off automatically | The guide lets a beacon move but doesn't require it, and only page 0 asks for a pulse. Splitting them would make station 5 blink, and its page says "Nothing blinks". See S25. |
| Spec B, finding 10 | `scripts/stations/station_64.py:25` | The brown dwarf's light is too strong and too red | `NOTES.md:215` records "Red gleam, darker". |
| Spec B, finding 5 | `scripts/stations/station_76.py:13` | Too few dark windows | `NOTES.md:220` records "brighter cabins". |
| Error Handling B, finding 1 | `scripts/stations/station_76.py:189` | Crater rims are painted on the drum and the cable | Not confirmed. The missing paint on the rocks is real. See S12. |

## ovid/blender-2 @ 753f273a — 2026-12-29

Report: `paad/code-reviews/ovid-blender-2-2026-12-29-19-29-25-753f273a.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec A, finding 6 | `scripts/stations/station_1.py:158-175` | Six ships break the style guide's limit of five | The page asks for "five ships at once" and, separately, "One tug creeps toward an empty clamp". The model has exactly that, and a page's own figure wins over the general rule. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Spec B, finding 6 | `scripts/stations/station_46.py:203` | The tug and barge at 46 are too short | The page calls all three "market boats", and the rule is for tugs and barges. |
| Spec B, finding 4 | `scripts/stations/station_63.py:123` | Dropping all 150 unlit lanterns is a fault | It drops more than the page asks, but they are dark anyway. |
| Spec B, finding 3 | `scripts/stations/station_39.py:186` | Hut 5 is the nearest to the camera | It is the second nearest. With the view's roll, hut 4 is nearer. |
| Spec A, finding 3; Spec B, finding 4 | stations 1, 12, 15, 16, 76, and 91 | Adding `small=True` is enough | It would leave holes, detached torn ends, or bare rocks, or there is no fixed far side. See S4. |
| Concurrency B, finding 1 | `scripts/stations/station_75.py:54` | Rotating the rows to index 7 or 11 gives a clear section | Rooftop blocks stand at 68, 72, and 108 degrees and would print there instead. |
| Concurrency B, root fix | `scripts/stations/kit.py:1564` | Keep the first copy's scale for every `plain` part | It would re-bake every rod and block. Make it opt-in. See S9. |
| Logic A, finding 3 | `scripts/stations/station_14.py:222` | Start the arm at (5.3, 0, 0) with a slide of -1.7 | It reaches past the range that was checked for clearance. See S11. |
| Concurrency A, finding 1 | `scripts/stations/build/check-65.txt` | Station 82's 7% against 43% shows the shared picture | 82 was rebuilt between the two runs. The other stations' figures do show it. See I3. |

## ovid/blender-2 @ 03c9071a — 2026-12-29

Report: `paad/code-reviews/ovid-blender-2-2026-12-29-21-12-06-03c9071a.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec B, finding 4 | `scripts/stations/station_92.py:101-109` | The train is about 700 m long, not 620 m | That counts the dock ring. The page gives the ring its own size and speaks of docking "in line with the train". The pods alone measure 600 m, within 4%. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Concurrency A, finding 3 | `scripts/stations/station_0.py:60-81` | Station 0's bare rim sections show a skylight's print | The print is real, but those six sections are under the spokes' feet, which cover it. See S1 for station 11. |
| Error Handling A, finding 2 | `scripts/stations/station_35.py:9-46` | The sun is at turns 205 to 260, so `swing=150` keeps it on the negative side | Those are another station's figures. Station 35's are 95 to 155 on desktop and 110 to 135 on the phone. The value 150 still works. See I7. |
| Logic B, finding 1 | `scripts/stations/station_36.py:116-130` | Move the back's ring, hoop, and beams, or cut the sections' bottom faces | `bk.plain = True` cures it without moving anything. See I5. |
| Logic B, finding 2 | `scripts/stations/station_42.py:119` | End the truss at `ZS[-1] + 0.4` | Its rods stick out 0.06 past its end and would still reach the dock. See S8. |
| Spec B, finding 1 | `scripts/stations/station_46.py:22-23` | The second star's place is Important | One small missing point of light spoils nothing in view. See S26. |

## ovid/blender-2 @ 72b26dbb — 2026-12-29

Report: `paad/code-reviews/ovid-blender-2-2026-12-29-22-17-34-72b26dbb.md`

Rejected outright:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Concurrency A, finding 2 | `scripts/stations/station_6.py:53, 110-123` | The first stack's duct lost its contact shadow, and the other two kept theirs | True, but only on faces that look at the stack. Neither the specialist's six pictures nor the verifier's shows it, and the only cure offered would change every station that uses `plain`. |

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Logic B, finding 1 | `scripts/stations/station_73.py:223-236` | The left bank's gap isn't from a recent fix | e2acdf72 took it from 0.62 to 2.10 units. The claim holds for the other three. See I1. |
| Logic B, finding 1 | `scripts/stations/station_73.py:235` | Start the bank at `(1.45, -3.0)` | It leaves 0.03 units showing. See I1. |
| Contract B, finding 1; Logic B, finding 1 | `scripts/stations/station_73.py:245` | Put a block under the turret | It would store 2,504 of 2,500 triangles. See S9. |
| Logic B, Contract A, Contract B, and Spec B, coverage notes | `scripts/stations/station_45.py:23` | The camera is fine at the lowest tilt | They measured its height, or looked in the default window only. See I2. |
| Contract A, finding 1 | `scripts/stations/kit.py:740` | Moving the pane toward the axle is enough | It leaves a slit under the pane's middle. See I3. |
| Error Handling B, finding 3 | `scripts/stations/station_56.py:192` | Start the dock at `X[1] + 14.8` | The gap stays the same, because the cage has no frame at that end. See S13. |
| Logic A, finding 5 | `scripts/stations/station_14.py:161` | Alternate the plates with `(i // 6) % 2` | It gives three crossings instead of two. See S19. |
| Logic A, finding 7 | `scripts/stations/station_19.py:135` | Change the rib to 0.88 and nothing else | The block inside it comes loose. See S22. |
| Logic B, finding 5; Error Handling B, finding 2 | `scripts/stations/station_50.py:216` | Lower the crane's lamp to 0.24 or 0.22 | Both leave a gap. See S15. |
| Logic B, finding 5 | `scripts/stations/station_67.py:135` | 10 of the 14 tears are loose, and a shift of 0.07 closes them | All 14 are, and 0.07 leaves a gap. See S21. |
| Logic B, finding 5 | `scripts/stations/station_63.py:122` | Place the lanterns at 0.972 | Most stay loose. See S21. |
| Logic B, finding 4 | `scripts/stations/station_53.py:89` | Rollers at 3.24 | They would graze the turning frames. See S20. |
| Logic B, finding 3 | `scripts/stations/station_50.py:105-118` | The hole is a triangle | It has four corners. See S8. |
| Concurrency B, finding 3 | `scripts/stations/station_49.py:166` | Run the lamp from 0.3 to 0.7 | It meets the hazard cuffs. See S12. |
| Error Handling B, finding 4 | `scripts/stations/station_49.py:120` | Offset the nets by `s * 0.30` | One stays 0.03 units off. See S14. |

## ovid/three-js-upgrade @ 0832b15f — 2026-12-30

Report: `paad/code-reviews/ovid-three-js-upgrade-2026-12-30-10-30-33-0832b15f.md`

Rejected outright: none.

Rejected in part:

| Lens | Location | Part rejected | Why |
|---|---|---|---|
| Spec Compliance B, checked list | `scripts/stations/viewer/app.js:118` | A bloom strength of 0.14 equals the old 0.42 | The old blend multiplied by the source alpha, so the strength counted twice. See S3. |
| Error Handling B, checked list | `scripts/stations/viewer/app.js:425-439` | The `( 1.0 - F )` darkening is too small to report | Its average of 1 to 5% hides the views toward the sun, where removing the factors cuts the error by about 70%. See S4. |
| Spec Compliance B, finding 1 | `scripts/stations/viewer/app.js:425-439` | Severity Important | Only developers use the viewer, and the difference is subtle. Lowered to Suggestion. See S4. |
| Logic A, finding 1; Contract A, finding A1 | `src/game/engine/three-setup.js:29-36` | Panning puts Sol behind the camera | Panning moves in the plane of the screen, so Sol's depth stays the same. It also takes a zoom and a turn. See S1. |
| Logic A, finding 1 | `src/game/engine/three-setup.js:29-36` | Zooming in and looking outward puts Sol behind the camera | The camera always faces the view's center, so that must be moved off Sol first. See S1. |
| Logic A, finding 2 | `tests/unit/three-setup.test.js:92-107` | A test can expect no error and an unchanged drag | The drag is the same without the override, and `dispatchEvent` doesn't rethrow. The test must listen on `window`. See S2. |
| Spec Compliance A, finding 2 | `src/game/engine/three-setup.js:69-71` | Drop the `_onPointerUp` override if no visible case exists | One does: a finger lifting from a panel during a mouse drag throws without it. See S2. |

## ovid/new-station-ui at 78e85fd6 — 2026-12-30

Rejected:

| Lens | Location | Claim | Why |
|---|---|---|---|
| Error Handling A, finding 1 | `src/features/station-3d/station-scene.js:555-568`, `:592-593` | `resize`, `setShape` and the synchronous branch of `setQuality` call `render()` without the try/catch that `tick()` has, so a throw reaches the error boundary or the ResizeObserver instead of `giveUp` | The asymmetry is real, but no condition was found by reading that makes `composer.render()` throw on these paths. Shader rejection and context loss arrive through callbacks, not throws. Confirming it needs a new test that makes the fake renderer throw. |
| Spec Compliance A, finding 2 | `src/features/station-3d/station-scene.js:580-594` | The `{ samples: 0 }` step swaps render targets and draws without `warmUp` or `checkAll`, so shaders may compile on a live frame | The passes are kept when the composer is rebuilt (comment at line 583), so their shaders are not made again. Whether the driver prepares again for the new target kind can't be confirmed by reading. The plan names only the shadows step as needing a re-prepare, and the test "changes resolution, glow, and samples without compiling anything" pins the current behaviour. |

## ovid/new-station-ui at 37c2c0f0 — 2026-12-30

Report: `paad/code-reviews/ovid-new-station-ui-2026-12-30-14-24-59-37c2c0f0.md`

Rejected:

| Lens | Location | Claim | Why |
|---|---|---|---|
| Logic & Correctness B, finding 1 | `src/features/station-3d/station-show.js:113-115` | `update()` clears the crash marker when the tab is hidden while shaders still compile, so a driver crash during a hidden compile leaves no marker | The code does this, but it is the specified behaviour. Plan step 6 says "Clear it when 3D stops or the page is hidden", and `DEVELOPMENT.md` says closing a laptop's lid must not count as a crash. The proposed fix would make an OS kill of a hidden tab read as a crash. |
| Error Handling B, finding 2 | `src/features/station-3d/station-show.js:193-195` | `pagehide` clears the marker and nothing listens for `pageshow`, so a page restored from the back/forward cache draws without a marker | The trigger can't be confirmed from the code. It needs a browser that skips `visibilitychange` on navigation and still restores the page from the cache. The browsers known to skip it (Safari before 14.5) have no WebGL2, which the renderer needs. Current browsers fire `visibilitychange` on leaving and on restore, which runs `update()`. |

## ovid/new-station-ui at 939020ef, 2026-12-30

Report: `paad/code-reviews/ovid-new-station-ui-2026-12-30-15-08-44-939020ef.md`

### Rejected in full

- **Spec Compliance**, `src/features/station-3d/station-scene.js:451-462` (`prepare`)
  - **Claim:** the glow's shaders are compiled and checked even when glow is off, against the plan's rule to leave unused skies out, so a driver that rejects one sends a model that would never glow back to the painting.
  - **Why rejected:** the plan says to prepare the glow's shaders with no condition, and states the leave-out rule only for skies. Compiling them always is what lets `setQuality({ glow: true })` run without a compile, which a test pins. A driver that rejects only a glow shader can't be confirmed by reading.
- **Spec Compliance**, `src/App.jsx:662` (the `mapOpen` branch at `:649`)
  - **Claim:** opening the map unmounts `StationMenu` and disposes the 3D scene where other covers pause it, so each return from the map loads and compiles again.
  - **Why rejected:** the code does this, but the plan asks only that drawing stop when the map hides the station, and it does. The `mapOpen` branch is older than this branch. It remains a design choice: keep `StationMenu` mounted and pass `mapOpen` into `covered` if the reload is unwanted.

## ovid/matrix at 8bfba490, 2026-12-30

Report: `paad/code-reviews/ovid-matrix-2026-12-30-17-01-08-8bfba490.md`

Rejected:

| Lens | Location | Claim | Why |
|---|---|---|---|
| Spec Compliance, finding 2 | `src/game/render-config.js:408` (`arcPull: 0.8`), `src/features/matrix/matrix-beams.js:186-198` | Raising `arcPull` from 0.35 makes the beams nearly straight, losing what tells them apart from wormholes, and the spec does not list the change | The beams are still curved, so the spec's "One curved beam" is met, and the change is a deliberate edit in the commit that quietens the sphere. Whether they now look like wormholes can't be confirmed by reading; nobody viewed them. |

## ovid/architecture at a9c32e7f, 2026-12-30

Report: `paad/code-reviews/ovid-architecture-2026-12-30-18-48-28-a9c32e7f.md`

Rejected: none. The verifier confirmed all nine findings.

## ovid/architecture at 9ebb3782, 2026-12-30

Report: `paad/code-reviews/ovid-architecture-2026-12-30-19-39-16-9ebb3782.md`

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec Compliance, noted as below the bar | `src/features/dialogue/DialoguePanel.module.css:89`, `src/features/station/StationPeople.module.css:121` | Commit 7b194e54 says each reputation level has one color on every screen, but neutral text is `--color-text` here and `--rep-neutral` in the encounter panels | Both are near-white and no other level is, so no player can misread a level. The dialogue's text color is older than the commit. Only the commit message is slightly too broad. |

## ovid/russian at e462268b, 2026-12-31

Report: `paad/code-reviews/ovid-russian-2026-12-31-00-54-18-e462268b.md`

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec Compliance | `src/i18n/locales/ru/danger.js:125`, `danger.risk.destroys` | «Может погубить ваш корабль» contradicts commit e462268b, which says «корабль потерян» throughout | The translation is correct. English makes the same distinction: this label says "Could destroy your ship", and the messages that commit changed say the ship is lost. Six other languages also say "destroy" here. |
| Language (ru) | `src/i18n/locales/ru/dialogue-cole.js:200`, `dialogue.vasquez_epsilon.greeting.civilianFriend` | The «там» in «ты помогаешь там людям» copies "out there" and points nowhere | It is correct, colloquial Russian. Vasquez is on a station, speaking to someone who still flies, so «там» means out on the routes, as in Vasquez's other lines. The alternatives are a preference. |

## ovid/russian at 5f78f3bb, 2026-12-31

Report: `paad/code-reviews/ovid-russian-2026-12-31-10-32-59-5f78f3bb.md`

Rejected: none. This run was language reviews only, and the verifier confirmed the one finding.

## ovid/test-roadmap at 09881d45, 2026-12-31

Report: `paad/code-reviews/ovid-test-roadmap-2026-12-31-12-42-57-09881d45.md`

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Contract & Integration | `docs/backlog.md:652` | "lists 213 weak tests, these included" is false for two items above it: the dead `Math.random` mock in `state-ownership-safety-net`, and `...overrides` in `createTestGameState`. Neither has a W number. | True, but it needs no action. Phase 19 names both jobs, so following the plan can't lose them. |
| Contract & Integration | `tests/property/reload-plays-on.property.test.js:141` | The comment says that established games lead to "debts paid off", but Cole's debt of 100,000 can't be cleared in 60 steps | The comment doesn't say Cole's debt. NPC loans are repaid in these games, so it is true as written, and the test makes no claim to cover a debt-free game. |
| Spec Compliance | `paad/test-roadmap/test-suite-analysis.md:267` (R18) | A news broadcast that restarts after a reload breaks the rule, and was written in as an exception instead of being logged as a finding | It is documented design: `event-engine.js:61` says that content is never saved, so a reload rebuilds the step. It costs the player nothing, R18 and the design doc record it, and the test limits it to that one story. |

## ovid/test-roadmap at 1de257e8, 2026-12-31

Report: `paad/code-reviews/ovid-test-roadmap-2026-12-31-14-45-23-1de257e8.md`

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Spec Compliance | `tests/property/second-game-is-fresh.property.test.js:146` | The "load another save" property never forces a dead captain or an open encounter, and no first game has a refused or repaired load, so its `loadError` and `loadRepairs` comparisons are always empty | True, but it needs no action, because other tests cover each part. A load replaces the ship loss and the open encounter with the rest of the state. `delete-save.test.js:82` covers saving again after a death, `load-error-reporting.test.js` covers clearing a load error, and `load-repair-notice.test.jsx:69` and `:76` cover clearing the repairs. |

## ovid/test-roadmap at e2c5bf59, 2026-12-31

Report: `paad/code-reviews/ovid-test-roadmap-2026-12-31-16-15-27-e2c5bf59.md`

No whole finding was rejected. The verifier dropped one part of each:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Error Handling & Edge Cases | `tests/property/books-balance.property.test.js:287` (part of S1) | Buying one unit too many is only ever tried on tritium and electronics | False. Grain and parts ask for 1 to 20 units, which can be more than fits, and ore and medicine ask for 1 when the hold is full. |
| Spec Compliance | `docs/plans/2026-02-21-cole-debt-system-design.md:82` (part of OOSS1) | The "Auto-Withholding" steps must be corrected too | They are out of date, but they record the original design, so they need no action. |

## ovid/test-roadmap at 338436af, 2026-12-31

Report: `paad/code-reviews/ovid-test-roadmap-2026-12-31-18-59-34-338436af.md`

No whole finding was rejected. The verifier dropped these parts:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Error Handling & Edge Cases | `tests/property/danger-warning-system.property.test.jsx:132` (part of S3) | The property must also become async and wait for the jump to settle | Not needed. With only the two console mocks removed, all three properties fail when the jump throws. |
| Error Handling & Edge Cases | `tests/property/danger-warning-system.property.test.jsx:132` (part of S3) | The problem is limited to the "should never crash" property | Too narrow. The same mocks hide a failed jump in the other two, which start far more jumps. |
| Concurrency & State | `tests/property/danger-warning-system.property.test.jsx:166` (part of S5) | After a failing run, the game is still mid-jump | False. These games have no animator, so the jump has already finished. What carries over is its new day, events, and any open encounter. |
| Concurrency & State | `tests/property/danger-warning-system.property.test.jsx:166` (part of S5) | The used game may also hold a ship loss | Can't happen here. A fatal forecast always opens the Jump Warning, and the test never clicks Proceed. |
| Concurrency & State | `tests/property/danger-warning-system.property.test.jsx:166` (part of S4) | `suspendSaves()` is also needed to stop the rest of an async jump from setting the timer again | Nothing is left to run after the click. The fix is still right, because it clears the pending timer. |
| Concurrency & State | `tests/property/danger-warning-system.property.test.jsx:166` (part of S4) | On main, at most one save was pending at the end | Measured: 2. The comparison with about 70 still holds. |
| Contract & Integration | `tests/integration/service-panel-discounts.integration.test.jsx:36` (part of OOSS1) | Closing the backlog entry on this branch is part of the problem | The entry was about tests that always skip, and it offered deleting them as a fix. They checked nothing, so the gap is older than the branch. |
| Contract & Integration | `tests/integration/service-panel-discounts.integration.test.jsx:36` (part of OOSS1) | Removing the discount row altogether would leave every test passing | Not confirmed. Only a wrong percent and a wrong saving were tried. |
| Spec Compliance | `tests/unit/market-information.test.js:32` (part of S2) | The gap counts against phase 7's "Catches:" line about a rumor naming the dearest system | That bug is caught. S2 is a gap in the test, not a false claim in the roadmap. |

## ovid/test-roadmap at 5618982a, 2026-12-31

Report: `paad/code-reviews/ovid-test-roadmap-2026-12-31-21-12-03-5618982a.md`

No whole finding was rejected. Three reviewers reported the same defect (S1), and the verifier rejected these fixes for it:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Contract & Integration | `tests/property/zone-specific-encounter-rates.property.test.js:3` (fix for S1) | Shorten the header to 1.4 to 1.6, and add 1.7 to 1.9 to the header of `inspection-probability-scaling.property.test.js` | Both edits fail `source-rule-locks.test.js`, which requires a tag to list exactly the requirements its design property lists. |
| Logic & Correctness | `tests/property/zone-specific-encounter-rates.property.test.js:3` (fix for S1) | Compare `calculateInspectionChance` with the zone's rate in this file | It repeats `inspection-probability-scaling.property.test.js:48`, and it is wrong for systems 0 and 1, whose rate is multiplied. |
| Spec Compliance | `tests/property/zone-specific-encounter-rates.property.test.js:3` (fix for S1) | Move the inspection half of design Property 2 into Property 8 | It would probably work, but it rewrites a correct design where a note in the header is enough. |

## ovid/test-roadmap at 0f0845b1, 2026-12-31

Report: `paad/code-reviews/ovid-test-roadmap-2026-12-31-21-40-10-0f0845b1.md`

No reviewer reported a finding. Two mentioned a point they rated below the reporting floor, and the verifier rejected both:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Error Handling & Edge Cases | `tests/property/dialogue-dynamic-text.property.test.js:113` | "should never leave an NPC without a line" can't detect an empty `ask_tip` line, because `showDialogue` always adds the tip or the no-tip line to it | True, but the player still reads a line, which is all the test claims. |
| Spec Compliance | `tests/property/zone-specific-encounter-rates.property.test.js:5` | The note says the inspection rates are checked in `inspection-probability-scaling.property.test.js`, but that file compares with `DANGER_CONFIG`, so it would miss a changed number | The note is true: that file checks that each zone's rate is applied. `tests/fixtures/game-constants/constants.json` holds the numbers, so a change still fails the suite. |

## ovid/test-roadmap at 8a35cc99, 2027-01-01

Report: `paad/code-reviews/ovid-test-roadmap-2027-01-01-00-04-40-8a35cc99.md`

One whole finding was rejected, the first below. The rest are rejected parts of findings that were kept.

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Error Handling & Edge Cases | `tests/e2e/star-map.spec.js:63` | Random background stars make the dark-sky check fail in about 1 to 1.9% of runs | The estimate counted every star near the patch as bright enough to fail, but few drawn stars reach 120. In 25 real starfields, 9 of 24,750 clear patches did (0.04%). The patch itself read 14 in all 10 runs of the test's steps. |
| Logic & Correctness, Concurrency & State, Error Handling & Edge Cases | `tests/e2e/two-tabs.spec.js:94` (part of I1) | The save race also makes this test fail | It waits a second before it acts, and a late write changes only the second tab, which it doesn't check. |
| Logic & Correctness | `tests/e2e/star-map.spec.js:85` (part of I2) | The count of panels can pass before a wrongly opened panel appears | A panel is on the page as soon as the click returns (10 of 10 runs). The real fault is where the click lands. |
| Spec Compliance | `tests/unit/close-button-names.test.js` (part of S4) | The removed check for a literal `aria-label="Close"` has no replacement for `src/features/dev-admin/` | True, but not a problem. That tool is for development only, and its button is named "Close dev admin panel". Elsewhere, `i18n-literal-locks.test.js` rejects literal labels. |
| Spec Compliance | `src/components/ErrorBoundary.jsx:70` and `src/features/danger/OutcomePanel.jsx:265` (part of S4) | Two buttons named only "Close" are never checked | They show the word "Close", so their name matches what the player sees. The rule is for "×" buttons. |
| Contract & Integration | `DEVELOPMENT.md:47` (part of S9) | It says `make all` runs everything | It says "everything above", and the browser suite's line, below it, says "Not in make all". |
| Contract & Integration | `AGENTS.md:70-78` and `.github/copilot-instructions.md` (part of S9) | They list only the older kinds of test | They are summaries, and nothing in them is false. |

## ovid/test-roadmap at 6ca3bd51, 2027-01-01

Report: `paad/code-reviews/ovid-test-roadmap-2027-01-01-00-47-39-6ca3bd51.md`

One whole finding was rejected, the first below. The rest are rejected parts of findings that were kept.

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Concurrency & State | `docs/backlog.md:920` | The delayed save that fires after a test file ends happened again, so "Seen once" is out of date | It repeats that entry, which already gives the cause and the fix. Nothing shows that this branch causes it. The sighting is real, so the entry now mentions it. |
| Concurrency & State | `tests/e2e/two-tabs.spec.js:85` (part of I1) | Deleting the line would do as well as changing it | `toBeVisible()` passed 5 of 5 runs, and checks that Continue alone stops the first tab. |
| Spec Compliance | `tests/integration/panel-animation-hide.integration.test.jsx:90` (part of S1) | The test could be deleted as a duplicate | Two more assertions make it catch what W163 names, and W163 asked for this test on the real screen. |
| Logic & Correctness | `tests/unit/test-setup-console-outside.test.js:8` (part of OOSS1) | The rewritten test is newly exposed to the 5-second language limit | That was reasoned, not seen. The cause is in `tests/setup.js`, from main, and the fix there covers this test too. |

## ovid/test-roadmap at 3f0dab33, 2027-01-01

Report: `paad/code-reviews/ovid-test-roadmap-2027-01-01-10-34-06-3f0dab33.md`

No whole finding was rejected. The verifier dropped these parts of S1:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Concurrency & State | `tests/property/info-broker-panel-delegation.property.test.jsx:20` (part of S1) | The saves still waiting at the end of each file (1307 on main, 2522 on this branch) measure how many can print the error | They overstate it. Saves already overdue run before Vitest takes jsdom down, so only those from about the last 500 ms can print it: about 130 for this file, not 401. |
| Concurrency & State | `tests/property/repair-panel-delegation.property.test.jsx` and `tests/property/panels-as-react-components.property.test.jsx` (part of S1) | The branch makes these two files worse | Not when measured: repair went from 92 and 100 messages to 87 and 91, and panels from 114 and 114 to 91 and 93. |
| Concurrency & State | `tests/property/info-broker-panel-delegation.property.test.jsx:20` (part of S1) | The file ends in under 500 ms | Its tests take about 2.8 seconds. What matters is that its last saves are less than 500 ms old when it ends. |
| Concurrency & State | `docs/backlog.md:920` (part of S1) | Adding that these files leave hundreds of saves waiting would help to say where the two sightings came from | The number is too high, and it points the wrong way: three or four messages fit small integration files better. |

## ovid/fix-two-tab-save at b7f1ec61, 2027-01-01

Report: `paad/code-reviews/ovid-fix-two-tab-save-2027-01-01-13-01-11-b7f1ec61.md`

No whole finding was rejected. The verifier dropped these parts of S2:

| Lens | Location | Claim | Why rejected |
|---|---|---|---|
| Contract & Integration | `paad/test-roadmap/test-roadmap.md:20` (part of S2) | An agent running a later phase could take the Makefile for breaking a recorded decision, or assume that its final `make all` doesn't start Chromium | There is no later phase: all 20 have a `Landed:` line. |
| Contract & Integration | `paad/test-roadmap/test-roadmap.md:228` (part of S2) | "Add an `npm run test:e2e` script and keep it out of `make all`" contradicts the Makefile | It is an instruction inside Phase 16, which landed on 2026-12-31, and records what that phase was told to do. |

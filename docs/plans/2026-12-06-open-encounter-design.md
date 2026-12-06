# Open Encounter in Game State: Design

## Why

Architecture report `paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md`, flaws F-1 (High) and F-4 (Low).

An open encounter lives only in React state in `src/hooks/useEncounterOrchestration.js`. The jump is committed and saved before the encounter appears, the save holds no encounter, and the resolvers accept any encounter at any time. So a page reload during a pirate or customs encounter escapes it for free. Separately, the mechanical failure panel's `×` button (`MechanicalFailurePanel.jsx:83`) ends the encounter with no choice and no cost.

The hook also owns the pirate phase machine (fight and negotiate open sub-panels, flee becomes `evasive`, a failed negotiation escalates). The coordinator's `resolvePirateEncounter` has its own routing, and only its `surrender` case is reachable from production (F-4).

The choice of API was checked with `/rethink`. The record is in `paad/logs/rethink.md` (2026-12-06).

## Decisions

1. A reload returns the player to the screen they left. The encounter (with any escalation applied) and its phase are saved. The flee-failed message and the outcome screen are not.
2. At most one encounter is open at a time. A jump is refused while one is open. The held-encounter queue is deleted.
3. DangerManager owns the open encounter, next to `dangerFlags`.
4. One game-layer entry point, `game.chooseEncounterOption(choice)`, replaces the hook's routing and the public resolvers.
5. The mechanical failure `×` is removed, along with the unused `onClose` prop on every danger panel. The outcome panel keeps its close.
6. After a reload, Continue goes straight to the encounter screen, with no toast.

## 1. State, ownership and save

- New slice `world.openEncounter: { encounter: EncounterData, phase: 'initial'|'combat'|'negotiation', escalated: boolean } | null`.
  - Only a pirate encounter leaves `initial`.
  - `escalated` lets the game refuse `negotiate`. Today only the button does (`PirateEncounterPanel.jsx:302`).
- DangerManager gains `openEncounter(data)` (throws if one is already open), `getOpenEncounter()`, `closeEncounter()`, and phase and escalation setters used by the choice routing. Every write calls `markDirty()` and emits `ENCOUNTER_CHANGED`.
- `EncounterTriggerManager.dispatch` calls `openEncounter(data)` before emitting `ENCOUNTER_TRIGGERED`.
- The dev panel stops emitting `ENCOUNTER_TRIGGERED` itself (`DevAdminPanel.jsx:426-499`) and calls a game method that opens the encounter and emits. Its triggers are disabled while an encounter is open.
- The game refuses a jump while an encounter is open. The check is in the jump preview, which the jump validates through, so the Jump button is disabled with the reason and the view never leaves the encounter.
- Save: no `SAVE_FORMAT_VERSION` bump. The defaults pass sets a missing `openEncounter` to `null`, as it does for `dangerFlags` (`state-validators.js:936-939`). When present, the validator checks the shape (one of four types, one of three phases, an object encounter, a boolean `escalated`). A malformed value rejects the save. Deep per-type validation of encounter fields is out of scope: it belongs to S:F-1.
- A reload during the jump animation restores the encounter, because the jump and the open encounter are saved together.

## 2. The choice action

`game.chooseEncounterOption(choice)` reads the open encounter and its phase, routes the choice, and returns one of:

| Result | When | Game state |
|---|---|---|
| `{ refused: true, reason }` | No open encounter, a choice not valid for this phase, `negotiate` after escalation, or a resolver refusal | Unchanged |
| `{ kind: 'phase' }` | Pirate initial: `fight`, `negotiate` | Phase becomes `combat` / `negotiation`. Nothing applied |
| `{ kind: 'continued', outcome, applied, encounter }` | Failed flee | Outcome applied, phase becomes `combat`, stays open |
| `{ kind: 'escalated', outcome, encounter }` | Failed counter-proposal | Encounter escalated (`escalateEncounter`), `escalated: true`, phase becomes `initial`. Nothing applied |
| `{ kind: 'resolved', outcome, applied, encounter }` | Everything else, every non-pirate type included | Outcome applied, encounter closed |

- `encounter` is the encounter the choice was made against: the one before escalation for `escalated`, so the outcome screen shows the pirate the player negotiated with.
- `flee` in combat or negotiation maps to `evasive`, as today.
- Escalation now happens when negotiation fails, not on Continue. A reload on that outcome screen lands on the escalated pirate.
- The result is raw: `transformOutcomeForDisplay` is a UI module and stays in the hook.
- If a resolver or the apply step throws, the game closes the encounter and rethrows. Otherwise a broken encounter would return on every reload.
- These come off the facade, with the coordinator calling the managers directly: `resolveEncounter`, `resolvePirateEncounter`, `resolveCombatChoice`, `resolveNegotiation`, `resolveInspection`, `resolveDistressCall`, `resolveMechanicalFailure`.
- `applyEncounterOutcome` stays public for `NarrativeEventPanel` (F-6 covers that).
- The danger-stat increments inside the resolvers are unchanged.

## 3. Hook, App and restore

- `EVENT_STATE_MAP` gains `ENCOUNTER_CHANGED: (state) => state.world.openEncounter`. The hook reads `currentEncounter` and `encounterPhase` with `useGameEvent`.
- Removed from the hook: the encounter and phase `useState`, `heldEncounterRef`, `encounterShowingRef`, the routing branches, `handleEncounterClose`.
- Kept in the hook, display only:
  - The outcome screen as one `useState` of `{ display, encounter }`, built from the result's `encounter`.
  - `combatContext` (the flee-failed line).
  - Reveal timing: `ENCOUNTER_TRIGGERED` switches to the encounter view, waiting for `JUMP_ANIMATION_NEAR_END` during a jump. `pendingEncounterRef` becomes a boolean.
- `handleEncounterChoice` calls `chooseEncounterOption` and acts on `kind`.
- `handleOutcomeContinue` clears the outcome screen, then shows the open encounter's panel if one remains (escalation) or returns to orbit.
- Restore: the title screen's Continue (`App.jsx:300`) goes to `ENCOUNTER` when `game.getOpenEncounter()` is not null, else `ORBIT`.
- The encounter and outcome panels get their own error boundary. When a panel throws while rendering, the boundary calls a game method that closes the open encounter, shows the existing "Something went wrong with this encounter" notice, and returns to orbit. The rule is the same as for a resolver that throws: an encounter that cannot be shown is closed, so it cannot come back on every reload. The generic `ErrorBoundary` offers only a reload, and with the encounter saved, that reload would show the same crash again.

## 4. Testing and sequence

Safety net, committed before any change, through the App-level integration harness (`tests/integration/app-*.integration.test.jsx`). Existing cases are credited where they already cover a behaviour:

1. A failed counter-proposal shows the outcome. After Continue, threat is higher and Negotiate is disabled.
2. A failed flee costs hull and lands on the combat screen.
3. A jump's encounter appears only after the animation's near-end point.
4. Inspection, mechanical failure and distress each resolve, show their outcome, and return to orbit.
5. A resolver that throws shows the "Something went wrong" notice and returns to orbit.

`tests/unit/use-encounter-orchestration.test.jsx` tests hook internals. It is not safety net; its routing cases move to `chooseEncounterOption`.

Tests that call the resolvers through the facade (15 files under `tests/unit/` and `tests/property/`, plus the exception below) call the managers directly instead, for example `game.combatManager.resolveCombatChoice`, so they still test the resolver alone, with nothing applied. The exception is `tests/property/check-matches-action.property.test.js`, which checks that a panel's check matches the game's action: it moves to `chooseEncounterOption`, the action the panels now trigger.

Fix, red/green one test at a time:
- DangerManager's open-encounter API, `markDirty`, `ENCOUNTER_CHANGED`
- Dispatch opens the encounter, and the dev panel opens one through the game
- `chooseEncounterOption`: each result kind, refusal with nothing open, refusal of `negotiate` after escalation, close on throw
- A jump is refused while an encounter is open, and the Jump button is disabled with the reason
- The dev panel's triggers are disabled while an encounter is open
- A save round-trips an open encounter, a malformed `openEncounter` rejects the load, and a save without one defaults to `null`
- After a reload, the panel comes back, escalated and combat phases included
- Mechanical failure has no close button
- An encounter panel that throws while rendering ends in orbit with no encounter open, and the notice shows

Commits: one safety-net commit, then one fix commit covering F-1 and F-4, then a docs commit recording the fix commit's hash in the report. The fix commit comes with the `docs/backlog.md` entry ("Reloading the page escapes an open encounter") marked done and `DEVELOPMENT.md` updated if it describes the encounter flow. `make all` and the full suite pass after every step.

## 5. Mark the flaws resolved in the report

In `paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md`, as part of the fix commit:

1. Add to both the F-1 and F-4 entries:
   - **Status:** Fixed
   - **Status reason:** one line on what changed. For F-1: the open encounter and its phase live in DangerManager and the save, resolvers are reachable only through `chooseEncounterOption`, and Continue restores into the encounter. For F-4: the routing moved into `chooseEncounterOption`, and `resolvePirateEncounter` was deleted.
   - **Status date:** `YYYY-MM-DD HH:MM UTC`
   - **Status commit:** the fix commit's hash, recorded in a follow-up docs commit. An amend would change the hash it records.
2. Hotspots (item 1, about line 616): note that the encounter state and routing no longer live in the hook. The narrative-choice commit (F-6) remains.
3. Next Questions (item 1, about line 622): record the answer to "what a reload in the middle of an encounter shows the player". The player returns to the screen they left, with no toast (Decision 1 and 6).
4. Check the rest of the report for any other flaw this change affects, and update it the same way.

# Backlog

## Tanaka supply donation can take mission cargo

`contributeSupply` in `src/game/state/managers/quest-manager.js` counts and
removes goods by `good` alone, through `removeCargoForMission`
(`src/game/state/managers/ship.js`), which ignores `missionId`. If an active
cargo-run mission is carrying `electronics` or `medicine` (the
`TANAKA_SUPPLY_CONFIG.GOODS`), donating can use up the mission cargo, and the
mission then fails for lost cargo. The legacy branch of `completeMission` uses
the same removal.

Possible fix: skip stacks with a `missionId` when counting and removing in
`canContributeSupply`, `contributeSupply` and `removeCargoForMission`.

Found during pushback on `docs/plans/2026-11-24-npc-cargo-storage-picker-design.md`.

## Cargo-loss mission failures are silent and not saved

`failMissionsDueToCargoLoss` in `src/game/state/managers/mission.js` never
calls `markDirty()` and never adds an entry to `missions.pendingFailureNotices`.
`checkMissionDeadlines` does both. A mission failed by an encounter is not
saved until something else marks the state dirty, and the player gets no
failure notice when they next dock.

Possible fix: queue a notice and call `markDirty()`, the same way
`checkMissionDeadlines` does.

Found during rethink on `docs/plans/2026-11-24-npc-cargo-storage-picker-design.md`.

## Cargo-loss mission failures skip some penalties

`failMissionsDueToCargoLoss` (`src/game/state/managers/mission.js`) applies
only `penalties.failure.faction`. The deadline and abandon paths also apply
`penalties.failure.rep` and `karma`, and the deadline path applies Cole's rep
penalty for Cole favor missions. This may be on purpose (losing cargo to
pirates is not the player's fault). Confirm, then either match the other paths
or add a comment explaining why.

Found during rethink on `docs/plans/2026-11-24-npc-cargo-storage-picker-design.md`.

## Delivery missions pay in full after partial cargo loss

`getCompletableMissions` in `src/game/state/managers/mission.js` treats a
`missionCargo` delivery as completable when any stack with its `missionId`
exists (`hasMissionCargo`), whatever the quantity. If an encounter's
`cargoPercent` loss takes some of the mission's units, the player can still
deliver what is left for the full reward. This may be on purpose (forgiving
design). Confirm, then either check quantity or add a comment explaining why.

Found during rethink on `docs/plans/2026-11-24-npc-cargo-storage-picker-design.md`.

## Mission Complete dialog ignores a failed claim

`handleComplete` in `src/features/missions/MissionCompleteNotifier.jsx` calls
`completeMission` and discards the result, then advances as though the claim
succeeded. `getCompletableMissions` already pre-filters with the same checks,
so a failure needs state to change between listing and clicking. Low risk, but
a failed claim should show its `reason` rather than vanish silently.

Found during rethink on issue #57.

## Cole passenger favor template would crash on completion

A Cole favor passenger template in `src/game/state/managers/debt.js` has no
`passenger` object, so `calculatePassengerPayment` would throw on
`mission.passenger.satisfaction`. Unreachable today: the `favorMission` from
`checkCheckpoint` is discarded (`events.js`) and never reaches
`missions.active`. Fix before wiring favor missions up.

Give that `passenger` object a `type` from `PASSENGER_CONFIG.TYPES` too.
Without one, `passenger_complaint_comfort`'s `generateContent`
(`src/game/data/narrative-events.js`) returns `{}`, and the complaint shows
the static `narrative/passenger_business` portrait for Cole's associate.

Found during rethink on issue #57. Portrait note added during rethink of
the `ovid/images-2` agentic review.

## Contested-zone config points at the wrong star

`DANGER_CONFIG` in `src/game/constants.js` (around line 1192) has
`systems: [7, 10], // Sirius, Epsilon Eridani`. Id 10 is `L 726-8 B`, an
unreachable companion star. Epsilon Eridani is id 13. As a result, Epsilon
Eridani never gets the contested pirate and inspection rates.

Possible fix: change `10` to `13`. Add a test that looks up each contested id
in `STAR_DATA` and checks its name.

Found during rethink on multi-star merging (GitHub #56).

## Economic events: at most one new event per type per day

In `EconomicEventsSystem.updateEvents` (`src/game/game-events.js`), the
`break` after `activeEvents.push(newEvent)` exits the inner loop over
systems, not just the current system. So each event type starts at most one
new event per day, and systems earlier in `starData` (low ids) always get
the first roll. The comment says "Only one event per system", and the
config says "5% per day per eligible system", so this probably isn't what
was intended. Systems late in the list rarely get events.

Possible fix: loop over systems on the outside and event types on the
inside, so the `break` means one event per system. Check the effect on
event frequency before changing it, because more events will fire.

Found during pushback on `docs/plans/2026-11-25-navigation-sphere-plan.md`.

## Missions in old saves still name "L 726-8 A" and similar

Missions store their destination name when created. A save made before
multi-star primaries were renamed keeps text such as "Cargo Run:
Registered Freight to L 726-8 A" until the mission ends. Cosmetic only; no
new mission uses the old name.

Possible fix: none needed, or resolve the name from the destination id at
display time.

Found during UAT of `docs/plans/2026-11-25-navigation-sphere-plan.md`.

## Stacked Modals would all close on one Escape

`src/components/Modal.jsx` listens for Escape on the document without
stopping propagation, so if two Modals were open at once, one Escape would
close both. No current flow stacks Modals, and `useFocusTrap` already notes
the same one-at-a-time assumption.

Possible fix: a shared stack so only the top Modal (and trap) handles keys.
Do it when a flow first needs nested dialogs.

Found during the SystemPanel accessibility audit
(`paad/a11y-reviews/a11y-2026-11-25-15-35-10.md`).

## Trade sale feedback is not announced

`src/features/trade/TradePanel.jsx` shows Cole's withholding breakdown after a
sale in a `validation-message` div with no `role`, so screen readers don't
announce it. The other panels use `role="alert"` for this pattern.

Possible fix: `role="status"` on that div. Testing it needs the mocked
`sellGood` to return `withheld > 0` together with a sellable stack.

Found while fixing the SystemPanel accessibility audit.

## Close buttons across panels are all named "Close"

Most panels' `×` buttons use `aria-label="Close"` (Trade, Refuel, Repair,
Upgrades, Missions, Finance, Info Broker, Ship Status, Cargo, Outcome,
Mechanical Failure, Dev Admin, the jump warning). When two are on screen,
screen reader and voice control users can't tell them apart. SystemPanel now
uses `Close <system> panel`.

Possible fix: name each after its panel, e.g. `Close trade panel`.

Found while fixing the SystemPanel accessibility audit.

## Loading a save can resume a stale active dialogue

`state.dialogue` is saved and restored as-is, so a save written while a
conversation was open loads with `isActive: true` and no panel showing it.
No load path resets it; the NPC-recovery path in
`src/game/state/managers/save-load.js` that used to was deleted with F-8.
`clearDialogueState` in `src/game/state/managers/dialogue.js` also skips
`markDirty()`, so a cleared dialogue isn't saved until something else dirties
the state. `DialoguePanel` now tolerates the stale state (see `fb5f280`), so
nothing visible breaks today, but anything else reading `dialogue.isActive`
after a load would see a conversation that isn't happening.

Possible fix: reset `dialogue` to its inactive defaults
(`currentNpcId`/`currentNodeId`/`display` null, `isActive` false) on every
load, in `restoreState` or `addStateDefaults`.

Found while debugging NPC dialogue not opening under StrictMode on `ovid/images`.

## Dialogue panel sits flush left between 500px and 600px wide

At viewport widths from 500px to 600px, the dialogue panel is pinned to the
left edge at its 500px `max-width` (from the `@media (max-width: 900px)` rule
in `css/panel/dialogue.css`), so the station menu shows in the gap on the
right. Real phones are narrower than 500px and get a full-width panel, so
this mostly affects narrow desktop windows and small tablets.

Possible fix: drop the `max-width` inside the 600px mobile rule so the panel
fills the width there.

Found during UAT of the `ovid/images` branch (NPC portraits).

## Gameplay RNG parameters default to `Math.random`

`generateMissionBoard` and its helpers (`mission-generator.js`),
`EventEngineManager.checkEvents` (`event-engine.js`) and `assignShipQuirks`
(`ship.js` and the `game-coordinator.js` facade) take an `rng` argument that
defaults to `Math.random`. Every current caller passes a seeded RNG, but a new
caller that omits it silently loses determinism, against the project rule. Make
the argument required, or throw when it is missing.

Found during the 2026-11-27 CLAUDE.md pushback review.

## Save-failure toasts are invisible on the title and ship-naming screens

`<NotificationContainer />` is only mounted inside the in-game view branch of
`App.jsx`. A `SAVE_FAILED` from `handleShipNamed`'s `saveGame()` shows only if
the player is still in ORBIT within the toast duration.

Found during the 2026-11-27 rethink of the F-1 fix options.

## Dev admin panel hand-builds encounter payloads

`DevAdminPanel.jsx` (~340-405) calls the danger chance calculators and emits
`ENCOUNTER_TRIGGERED` with its own payloads (`threatLevel: 'moderate'`
hard-coded), duplicating the shapes built by
`EncounterTriggerManager.generateEncounter` (`managers/encounter-trigger.js`). They
will drift from the real encounter shapes. Possible fix: have the panel ask the
same generator the trigger pipeline uses.

Found during rethink on the F-2 architecture fix (2026-11-27 report).

## Coordinator facade methods left with only test callers

After the F-2 fix moved trigger rules into `EncounterTriggerManager`,
`GameCoordinator.checkMechanicalFailure` and `GameCoordinator.checkEvents` have
no callers in `src/` (tests only). knip does not see unused class methods.
Possible fix: point those tests at the managers and delete the two facade
methods (see F-18 in the 2026-11-27 architecture report).

Found during the F-2 architecture fix (2026-11-27 report).

## Kidnap penalties apply even when abandoning the passenger mission fails

In `OutcomeManager` (`src/game/state/managers/outcome.js`, ~134-143),
`costs.kidnappedPassengerId` calls `abandonMission` and then applies the faction and karma penalties
regardless of its `{success: false}` result (missing or non-abandonable
mission). Decide whether the penalties should depend on the abandon succeeding.

Found during rethink on the F-4 architecture fix (2026-11-27 report).

## Narrative choices have no error handling

`NarrativeEventPanel.jsx` `handleChoice` has no try/catch. A throw while applying
effects leaves the panel open and the event not marked fired, and the effects
partly applied.

Found during rethink on the F-4 architecture fix (2026-11-27 report).

## Encounter hook still imports a display helper from the features layer

`src/hooks/useEncounterOrchestration.js` imports `transformOutcomeForDisplay`
from `src/features/danger/transformOutcome`. After the F-4 fix this is the only
`src/hooks` -> `src/features` import. It is display-only, so either move it
beside the hook or accept the dependency and say so in DEVELOPMENT.md.

Found during the F-4 architecture fix (2026-11-27 report).

## Service-panel repair discount test never checks anything

`tests/integration/service-panel-discounts.integration.test.jsx` calls
`game.setNPCReputation`, which does not exist on GameCoordinator, and its
RepairPanel cases look for a repair NPC at system 1 and `return` early when none
is found. The only repair NPC is at Procyon (system 19), so those cases pass
without asserting. Repair discounts are now covered by
`repair-panel-charge-matches-display.integration.test.jsx`; this file should be
fixed or the hollow cases removed.

Found during the F-6 architecture fix (2026-11-27 report).

## Early-repayment reduce-to-fit underpays by 1 credit on float boundaries

`DebtManager.quotePayment` reduces a payment that can't cover its fee with
`Math.floor(credits / (1 + EARLY_REPAYMENT_FEE_RATE))`. Floating point makes
`33 / 1.1` come out as `29.999…`, so with 33 credits the player is offered ₡29
(+₡3 fee) when ₡30 (+₡3) is affordable. The label still matches the charge; the
player just pays slightly less than they could. An integer search for the
largest `a` with `a + ceil(a * rate) <= credits` would fix it. The property
test `debt-payment-quote.property.test.js` pins the old formula and would need
its oracle updated alongside.

Found during the F-6 architecture fix (2026-11-27 report).

## The coordinator's updateCredits does not mark state dirty

`StateManager.updateCredits` (`src/game/state/managers/state.js`) sets credits
and emits CREDITS_CHANGED but never calls `markDirty`; every current caller
marks dirty itself. A new caller that relies on `game.updateCredits` alone
would lose the change on reload unless something else marks dirty first.

Found while writing the F-11 safety net (2026-11-27 report).

## Tests still reset lastSaveTime "to avoid debouncing"

The 1 s save throttle is gone, so `lastSaveTime` is now only a record of the
last write. `npc-extensibility.test.js`, `manager-coverage-gaps.test.js` and
`danger-state-persistence.property.test.js` still set it to 0 with comments
about debouncing. The resets are harmless but misleading; remove them, and
consider dropping the `lastSaveTime` accessor from GameCoordinator if nothing
else reads it.

Found during the F-11 architecture fix (2026-11-27 report).

## Critical-damage design doc says day advance triggers degradation

`docs/plans/2026-02-18-critical-damage-confinement-design.md:25` says the
emergency patch's days "advance through normal day-advance logic (triggers
degradation, loan checks, etc.)". `EventsManager.updateTime`
(`src/game/state/managers/events.js:95-145`) runs loan, debt, market and
mission-deadline checks but no ship degradation. Either the doc is wrong or
degradation was meant to happen there.

Possible fix: correct the doc, unless degradation on idle days is intended.

Found during rethink on `paad/code-reviews/ovid-architecture-2026-11-27-18-12-55-86f198a.md`.

## Two synced events are never emitted, so the negotiation intel offer never appears

`CURRENT_SYSTEM_CHANGED` and `INTELLIGENCE_CHANGED` have entries in
`EVENT_STATE_MAP` (`src/game/constants.js`), but nothing in `src` emits them.
`InspectionPanel.jsx:36` reads `CURRENT_SYSTEM_CHANGED`, so it gets the value
at mount and never updates after that. Nothing writes `state.world.intelligence`
either, so `NegotiationPanel.jsx:51` (`hasIntelligence`) is always false and
the "intel offer" option can never be shown.

Possible fix: have InspectionPanel read `LOCATION_CHANGED` and drop
`CURRENT_SYSTEM_CHANGED`. For intel, either give the option a real data
source or remove it and the event.

Found during rethink on the F-10 architecture fix (2026-11-27 report).

## Test capability builders are copied instead of shared

`buildDebtCapabilities` is defined separately in `tests/unit/debt-manager`,
`finance-boundary-tests` and `tests/property/cole-debt` tests, and
`makeCapabilities(overrides)` is redefined in `base-manager`,
`base-manager-seeded-random-gaps` and `navigation-manager-event-compatibility`
tests. Each copy drifts on its own when manager wiring changes.

Possible fix: move each into one shared helper under `tests/`, or test those
managers through `createTestGame()`.

Found during rethink on the F-5 cargo-writer fix (2026-11-27 report).

## The dialogue engine writes NPC state itself

`selectChoice` in `src/game/game-dialogue.js` (`shouldAwardRepGain`, around
lines 333-339) pushes into `npcState.repGainsClaimed` on the live record that
`getNPCState` returns. That makes the dialogue engine one more writer of the
NPC slice outside `NPCManager`, the same kind of problem as architecture flaw
F-5.

Possible fix: an `NPCManager` method such as `claimRepGain(npcId, key)` that
returns whether the key was new, called through the dialogue API.

Found during the F-5 dialogue-API fix (2026-11-27 architecture report).

## resolveEncounter passes a state argument both resolvers ignore

`GameCoordinator.resolveEncounter` (`src/game/state/game-coordinator.js`,
the `inspection` and `mechanical_failure` cases) passes `this.getState()` to
`resolveInspection(choice, _gameState)` and
`resolveMechanicalFailure(failureType, choice, _gameState)`. Neither reads
it; both delegate to their managers without it. The vestigial parameter
suggests the resolvers read state they don't.

Possible fix: drop the parameter from both facade methods and their callers,
including the tests that pass a state.

Found during the F-5 read-only state view fix (2026-11-27 architecture report).

## Dynamic imports use parent-relative paths that a lint rule won't catch

`src/game/state/managers/dialogue.js` (around lines 133 and 166) uses
`import('../...')`. ESLint's `no-restricted-imports` ignores dynamic
`import()`, so an alias-enforcement rule would not flag these. Convert them by
hand if the alias codemod goes ahead.

Found during the lint-enforcement rethink (2026-11-28).

## jscpd skips the largest source files at its default settings

jscpd's default `maxLines` is 1000. `constants.js`, `game-coordinator.js`,
`star-data.js` and `state-validators.js` are all longer, so they are skipped
without warning. A duplication gate needs `--max-lines` raised and
`--min-tokens` at about 40. At 50 tokens it missed the historical
`updateStats` copies.

Found during the lint-enforcement rethink (2026-11-28).

## DialoguePanel calls onClose twice when a choice throws

When `selectChoice` throws, `DialoguePanel`'s `handleChoiceSelection` calls
`onClose`. It then calls `clearDialogue()`, which makes `isActive` false while
`wasActiveRef` is still true, so the auto-close effect calls `onClose` again.
The existing tests only assert `toHaveBeenCalled`, so nobody noticed. The
safety net in `tests/integration/dialogue-panel-safety-net.integration.test.jsx`
("a choice that throws synchronously closes the panel with a message")
deliberately does not pin the count. A start that throws calls `onClose` once.

Found while writing the F-20/F-18 safety net (2026-11-29).

## The game trusts the discount the panel passes in

The info broker and repair panels work out the best NPC discount themselves
(`getNPCsAtSystem` plus `getServiceDiscount`, in
`src/features/info-broker/InfoBrokerPanel.jsx` and
`src/features/repair/RepairPanel.jsx`). They pass it to the game's prices,
checks and actions, and the game accepts any value. The discount rule is
therefore owned by the UI, and the code is written out twice.

Possible fix: the game works out the discount for the current system and
the actions stop taking it as an argument.

Found during rethink on the single-source action checks change.

## Repair and sell checks accept malformed numbers

`validateRepair` in `src/game/state/managers/repair.js` accepts an `amount`
of `NaN` (every comparison is false), so a repair would write `NaN` into
credits. `validateSell` in `src/game/state/managers/trading.js` does not check
that `stackIndex` is a whole number, so `validateSell(0.5, 1)` throws on
`stack.missionId`. `validateSell` also checks `quantity` only with
`quantity <= 0`, so a fractional quantity (`sellGood(0, 0.5)` leaves 9.5
units) or `NaN` (written into credits) passes, though `validateBuy` requires a
whole number. `validateCannibalize` in `repair.js` likewise accepts a donation
`amount` of `NaN`. The panels never send these values.

Possible fix: reuse the positive-whole-number check the cargo transfers use.

Found during rethink on the single-source action checks change.

## Two critical systems share one set of cannibalize sliders

The repair panel keeps one slider value per donor system. When two systems
are critical, both patch rows show sliders for the same remaining donor, and
moving one moves the other.

Possible fix: key the allocation by target and donor.

Found during rethink on the single-source action checks change.

## Refuel slider stops at 100% fuel with the Extended Tank

`RefuelPanel` sets the slider max and the "Max" preset from
`calculateMaxRefuel` (`src/features/refuel/refuelUtils.js`), which defaults
`maxFuel` to `SHIP_CONFIG.CONDITION_BOUNDS.MAX` (100). The game's
`validateRefuel` (`src/game/state/managers/refuel.js`) allows up to
`getFuelCapacity()`, which is 150 with the Extended Tank. A player with the
tank and 100% fuel gets a max of 0 and cannot buy the extra 50%. The
affordability half also differs: the panel uses `floor(credits / price)`,
the game `ceil(amount * price) > credits`.

Possible fix: have the panel take its max from the game (pass
`getFuelCapacity()`, or add a game-side `getMaxRefuel`) and delete the
panel's capacity copy.

Found during rethink of pushback on
`paad/code-reviews/ovid-architecture-2026-11-29-15-34-53-184f5ee1.md`.

## Panels that duplicate a game action check

`UpgradesPanel` gates purchases on its own
`upgradesUtils.validateUpgradePurchase`, although the game has
`validateUpgradePurchase` (`src/game/state/managers/ship.js`).
`MissionBoardPanel` re-derives all four `acceptMission` refusals
(`src/game/state/managers/mission.js`). Today the conditions match and only
the wording differs, but a rule changed in the game won't reach the panel.

Possible fix: point UpgradesPanel at the game's check and delete the utils
copy. Add a game-side `validateAcceptMission` that `acceptMission` calls, and
have the board use it. Extend `check-matches-action` to both. Part of F-6.

Found during pushback on
`paad/code-reviews/ovid-architecture-2026-11-29-15-34-53-184f5ee1.md`.

## Encounter choices enforced only in the panel

Three encounter choices are gated only in the UI. The game resolves them
with no check, and `outcome.js` takes what the player has, down to 0:

- the inspection bribe (`InspectionPanel`, `resolveInspectionBribe`), where a
  failed bribe turns the unpaid part into debt;
- engine-failure call for help (`MechanicalFailurePanel`,
  `resolveCallForHelp`);
- responding to a distress call (`DistressCallPanel`,
  `resolveDistressRespond`), which needs fuel and life support.

A gate bug lets the player take the action for less than its cost.

Possible fix: add game-side checks that the resolvers call and the panels
use to gate their buttons. That changes what the game accepts, so decide
what a refusal does mid-encounter. Part of F-6.

Found during pushback on
`paad/code-reviews/ovid-architecture-2026-11-29-15-34-53-184f5ee1.md`.

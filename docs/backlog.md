# Backlog

> **Credit scale.** On 2026-12-03 every credit amount in the game was
> multiplied by 10 (`docs/plans/2026-12-03-credit-scale-x10-design.md`).
> Amounts in entries written before then are on the old scale: read ₡1,000
> as ₡10,000 today. They are left as recorded because several are worked
> examples, such as rounding cases, that only hold at the old values.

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

Update 2026-11-30: the encounter Outcome panel now lists "Job failed: <title>
(its cargo is gone)" (commit 31b7f496). The missing `markDirty()` and the
missing station notice are still open.

Found during rethink on `docs/plans/2026-11-24-npc-cargo-storage-picker-design.md`.

## Job Complete dialog ignores a failed claim

`handleComplete` in `src/features/missions/MissionCompleteNotifier.jsx` calls
`completeMission` and discards the result, then advances as though the claim
succeeded. `getCompletableMissions` already pre-filters with the same checks,
so a failure needs state to change between listing and clicking. Low risk, but
a failed claim should show its `reason` rather than vanish silently.

Found during rethink on issue #57.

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

Update: a flow does stack Modals now. A Job Failed notice opened on top of a Job Complete at Struve 2398; one Escape
closed only the top one, so it works today, but "no current flow stacks Modals" is out of date. Found during UAT of `ovid/improved-typing` on 2026-12-02.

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
`EVENT_STATE_MAP` (`src/game/state/event-state-map.js`), but nothing in `src` emits them.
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

## DialoguePanel calls onClose twice when a choice throws

When `selectChoice` throws, `DialoguePanel`'s `handleChoiceSelection` calls
`onClose`. It then calls `clearDialogue()`, which makes `isActive` false while
`wasActiveRef` is still true, so the auto-close effect calls `onClose` again.
The existing tests only assert `toHaveBeenCalled`, so nobody noticed. The
safety net in `tests/integration/dialogue-panel-safety-net.integration.test.jsx`
("a choice that throws synchronously closes the panel with a message")
deliberately does not pin the count. A start that throws calls `onClose` once.

Found while writing the F-20/F-18 safety net (2026-11-29).

## Two critical systems share one set of cannibalize sliders

The repair panel keeps one slider value per donor system. When two systems
are critical, both patch rows show sliders for the same remaining donor, and
moving one moves the other.

Possible fix: key the allocation by target and donor.

Found during rethink on the single-source action checks change.

## Save repairs on load are logged only in dev builds

When a save loads, `src/game/state/state-validators.js` (cargo and ship config
checks, around lines 48-103) drops or skips bad entries with `devWarn`, and
`ShipManager` skips an unknown installed upgrade the same way. (The NaN credits
and stat counter repairs in `GameCoordinator.restoreState` now use
`console.warn`, since they mark known issue #57 damage.) In production a
player's save can lose data with no trace. Whether each repair is a real
problem or an expected migration step needs deciding before switching them to
`console.warn`.

Found during fix-architecture (F-15) on the 2026-11-27 architecture report.

## Encounter panels are not full-screen on mobile

`.panel-base` encounter panels (`#pirate-encounter-panel`, `#combat-panel`,
`#negotiation-panel`, `#outcome-panel`, …) size themselves with id-level
900px rules (`width: 90vw; max-width: 700px`), which beat the class-only
`.panel-base` mobile rule in `css/variables.css`. On a phone they sit at
90vw against the left edge instead of full-screen.
`tests/unit/encounter-fullscreen-mobile.test.js` claims they "inherit mobile
fullscreen from the .panel-base rule". They don't. They also keep a higher
z-index on purpose (`tests/unit/danger-warning-mobile-zindex.test.js`), so
adding their ids to the `.panel-base` mobile rule needs care. Their
`h2 { padding: 10px }` rules also outrank the shared
`.close-btn + h2` title padding.

Found during UAT on 2026-11-29 (uat/2026-11-29-uat-retirement-notes.md).

## Rumors point at stations off the wormhole network

An Epsilon Eridani rumor said "grain prices are pretty good at L 674-15".
L 674-15 has no wormhole connections, so the tip can't be acted on. At
CD-40 9712 the dockworker announced a medicine spike "at CD-40 9712", the
station the player is already docked at.

Found during UAT on 2026-11-29.

## Cole's day-30 message contradicts Finance

"The lien on your trades just got heavier" fires while Finance still shows 5%
withholding (also F3 in uat/2026-11-25-uat-retirement-notes.md).

Found during UAT on 2026-11-29.

Also: in a new game the "Grace period's over. Interest starts accruing" message arrived on day 46, after interest had
already been charged on day 30. Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Wealthy passenger tips can repeat on one ride

`passenger_wealthy_tip` (src/game/data/narrative-events.js) fires at 50% on
every dock with a wealthy passenger aboard, with only a 5-day cooldown, and
pays ₡500. One ₡171 fare tipped ₡500 at an intermediate stop and again at the
destination. Four tips in about 30 days. Consider once per passenger.

Found during UAT on 2026-11-30 (uat/2026-11-30-uat-retirement-notes.md).

## Reloading the page escapes an open encounter

Encounters are not saved, so refreshing during a pirate or customs encounter
drops it with no cost. Seen at L 726-8 on day 73.

Found during UAT on 2026-11-30.

## Missed Cole check-ins are silent

Missing a check-in raises Cole's attention (0 → 10) with no message. It's visible
only on the next Finance visit. Nothing reminds the player that a check-in is due.

Found during UAT on 2026-11-30.

## Market Data says "N days old" for live prices

`recalculatePricesForKnownSystems` (src/game/state/managers/trading.js)
refreshes every known system's prices daily, so Info Broker → Market Data is a
free live feed while labelled "33 days old". It also undercuts the ₡100
System Intelligence purchase. Separately, Market Data showed Sol electronics
at 81 while Sol's Trade panel showed 18–23 (electronics is restricted at Sol).
Unverified cause.

Found during UAT on 2026-11-30.

## Tanaka hints don't say what they need

`dock_barnards_pre_tanaka` says "visit more systems" without the number (10),
and nothing on screen counts visited systems. Tanaka's "Bring supplies"
doesn't name the goods (5 electronics or medicine), and nothing says the
donated goods are unpaid.

Found during UAT on 2026-11-30.

More: during the 7-day supply cooldown she still says "Bring supplies" and the option is silently missing. At trust 100
the donation still takes 5 goods and gives nothing, with no warning. The Stage 2 and Stage 3 offers never name the reward
(₡3,000 and Advanced Sensors; ₡2,000), which appears only after accepting. Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Station sub-panels clip a wrapped station title

When a long station name wraps ("Barnard's Star Station"), Trade, the dialogue
and other sub-panels cover its second line, and the station's × shows beside
the sub-panel's ×.

Found during UAT on 2026-11-30.

## Price swings outrun the trade spreads

Prices move 20–30% within one jump. Struve tritium went 60 → 49 in 4 days,
Sigma Draconis 48 → 63, and Barnard's ore 19 → 16 between buying intel and
arriving. The spread between neighbouring systems is usually ₡5–12, so paid
intel and dockworker rumours ("medicine through the roof at Sol": ₡25
ten days later) are close to coin flips by arrival. Balance question:
damp the daily drift, or make rumours describe events that last the trip.

Found during UAT on 2026-11-30.

## Passenger on-time bonus is invisible

The Job Board lists a passenger fare (₡135), but delivery pays 10% more
(₡149) from `ON_TIME_BONUS`. Neither the board nor the completion modal
says why. A pleasant surprise, but the player can't plan around it.

Found during UAT on 2026-11-30.

## No warning that cargo is restricted at the destination

Trade marks goods restricted *here*, and the Jump Warning shows the
inspection odds, but nothing says the cargo in the hold is restricted at the
destination (medicine into Struve, a contested system). The player learns the
zone rules only from a fine.

Found during UAT on 2026-11-30.

Also: contraband job cards say only "Discreet delivery. No questions asked."
(`mission-generator.js:268`), and the Cargo Manifest doesn't flag the goods, so the
first sign that a job's cargo is illegal is a customs fine and confiscation. Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Two low-fuel narratives on one dock

Docking on fumes showed `cond_low_fuel` and then `dock_cheap_fuel` straight
after. Both say the same thing; the second one alone would do.

Found during UAT on 2026-11-30.

## The ₡15,000 for "fuel and supplies" is never spent

Tanaka and Vasquez both describe the Stage 5 money as fuel and supplies for the
Pavonis Run, but nothing deducts it: the player ends with the full amount. Either
charge it at "YES, I'M READY" or reword it as proof of solvency.

Found during UAT on 2026-11-30.

## Delta Pavonis is 19.89 LY in the text and 20.0 in the HUD

Tanaka (twice), the jump sequence and the credits say 19.89 light-years (the
real-world figure). The star data gives 19.966, the HUD shows 20.0 LY, and the
epilogue says "Twenty light-years". Pick one source.

Found during UAT on 2026-11-30.

## Repeated greetings after a quest beat

After the Stage 2 claim, Tanaka's greeting repeats "You found all 5 samples…
She examines them carefully" (it doesn't check the claim). Vasquez still
introduces themselves ("I'm Vasquez - used to run freight…") after the player has
delivered Tanaka's letter to them.

Found during UAT on 2026-11-30.

Same after the Stage 1 claim ("The field test data looks excellent") and after the Stage 2 claim at the start of
Stage 3. Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Jump fuel cost is rounded in JSX, not at the calculation layer

`previewJump` / `NavigationSystem.calculateFuelCostWithCondition`
(`src/game/game-navigation.js`) return raw float percentages, and
`SystemPanel.jsx` rounds them in JSX (`Math.round(...fuelCost)`). The jump check
compares raw fuel against the raw cost, so a shown "N% fuel" can be up to 0.5
off the real threshold. CLAUDE.md says to round at the calculation layer.

Found during /agentic-dedup on 2026-11-30.

## Danger warning hand-builds a partial game state

`DangerWarningDialog.jsx` builds `{player:{factions}, ship:{cargo, engine,
upgrades}}` with its own defaults and passes it to `useEncounterProbabilities`.
If `DangerManager`'s chance calculations start reading another field, the
preview silently gets `undefined`. A `game.previewEncounterChances(systemId)`
getter (like `previewJump`) would remove the hand-built shape.

Found during /agentic-dedup on 2026-11-30.

## Intel-offer failure promises a threat increase that never happens

`NegotiationPanel.jsx` tells the player a failed intel offer means
"+15% threat" (`NEGOTIATION_CONFIG.INTEL_OFFER.SUSPICIOUS_STRENGTH_INCREASE`),
but `resolveIntelOffer`'s failure outcome has no `escalate`, so nothing
changes. Only a failed counter-proposal escalates, and `escalateEncounter`
always applies `COUNTER_PROPOSAL.FAILURE_STRENGTH_INCREASE` (10%).
`MEDICINE_CLAIM.LIE_STRENGTH_INCREASE` (20%) is read nowhere. Decide the
rule (escalate per choice, or fix the text) before changing either.

Found while fixing dedup finding I9 on 2026-11-30.

## Service managers still take the discount from the UI

Dedup finding I7 moved the best-NPC-discount lookup into
`NPCManager.getBestServiceDiscount`, but `RepairManager`, the info-broker
methods and `RefuelManager.refuel` still accept a `discount` argument and
trust it. Removing the parameter so the managers look it up themselves
changes many method signatures, hooks and tests.

Found while fixing dedup finding I7 on 2026-11-30.

## Lender loan reminders say "1 days"

The seven lender dialogues in `src/game/data/dialogue/` print the due-soon
reminder as `${daysRemaining} days`, so the day before a loan is due Rusty
says "due in 1 days". `formatCargoAge` in `src/features/trade/tradeUtils.js`
already handles the singular.

Found during UAT of `ovid/dead-or-duplicated` on 2026-11-30.

## NPC dialogue shows raw asterisks and loses paragraph breaks

`DialoguePanel.jsx` renders `dialogueDisplay.text` in a plain `<p>`, but the
lender dialogues append their loan reminder as `\n\n*About that loan...*`. The
break collapses into the greeting and the asterisks print literally ("How can
I help you? *About that loan, captain...*"). Either render the breaks
(`white-space: pre-line`) and the emphasis, or drop the markup from the text.

Found during UAT of `ovid/dead-or-duplicated` on 2026-11-30.

## Cargo Manifest "Current value" is the purchase cost

`CargoManifestPanel.jsx` labels each stack's `cargoValue` (qty × buy price,
per the ship-personality spec, Requirement 5.3) as "Current value" and sums it
as "Total Value". Salvage bought at 0 reads ₡0 while it sells for ₡29 at
Procyon. Either relabel it ("Paid") or value the hold at the docked market.

Found during UAT of `ovid/dead-or-duplicated` on 2026-11-30.

## Distress calls always show the same fallback details

`DistressCallPanel.jsx` shows the same details on every call: severity
"moderate", "Civilian Transport", "3-5 persons" and "2.3 hours". The game never
generated these fields, so commit 9c322708 (`ovid/improved-typing`) dropped
them from the call's type and hard-coded the old fallbacks as text. (The
"Unknown Emergency" type label, from `type: 'civilian_distress'`, is a separate
known issue noted in `docs/npcs.md`.) Either generate the details, seeded per
encounter, or remove the rows from the panel.

Found while writing `docs/new-images.md` on 2026-11-30.

## Combat intensity is always "Moderate"

`CombatPanel.jsx` shows a "Combat Intensity" row, with a colour per level
from `getCombatIntensityColor`, but the value is hard-coded:
`const intensity = 'moderate'` (around line 110). Commit 9c322708
(`ovid/improved-typing`) dropped `combat.intensity`, which only the dev
preview data ever set. Either derive it (for example from `threatLevel`) or
remove the row and the colour helper.

Found while writing `docs/new-images.md` on 2026-11-30.

## Station header ignores the station's name

NPCs live at named stations ("Bore Station 7", "Sol Central", "Eridani Hub"
and others, in `src/game/data/npc-data.js`), and some dialogue uses those
names, but `StationMenu.jsx` always shows `{system.name} Station`. Docking at
Barnard's Star says "Barnard's Star Station" while Wei Chen talks about Bore
Station 7. Either show the NPC's station name in the header for their home
system, or drop the names.

Found while writing `docs/new-images.md` on 2026-11-30.

## Epilogue can leave out Tanaka

The `tanaka` section of `src/game/data/epilogue-data.js` has variants for
rep ≥ 90 and rep ≥ 60, and no default, so it is left out below 60. The final
quest stage needs rep 90, so this only happens if her rep falls after that
stage. Confirm whether it can. If it can't, the ≥ 60 variant is dead text; if
it can, the epilogue should probably still mention her.

Found while writing `docs/new-images.md` on 2026-11-30.

## Dev admin gear covers the credits Skip button

During the end credits, the Dev Admin gear (bottom right) sits on top of the
"Skip" button, so a real click on Skip opens the admin panel. Only matters
when `.dev` is present, but it slows UAT of the credits. Moving the credits
controls left, or hiding the gear during the credits, would fix it.

Found during portrait UAT on 2026-12-01.

## Initial-reputation constants are named after the wrong tiers

`NPC_INITIAL_REPUTATION` in `src/game/constants.js` has `FRIENDLY: 10` and
`HOSTILE: -20`. Under `REPUTATION_BOUNDS`, 10 is Warm (Friendly starts at 30)
and −20 is Cold (Hostile is −50 and below). Father Okonkwo's data and its
comments say he "starts Friendly", and Marcus Cole's say he starts Hostile.
Neither is true, and the NPC services plan nearly built on the wrong value.

Possible fix: rename the keys to `WARM` and `COLD` (and their uses in
`npc-data.js`), keeping the values.

Found during pushback on `docs/plans/2026-12-01-npc-services.md` on 2026-12-01.

## Restricted-goods sale price and sale gating are never used

`TradingManager.calculateSellPrice` (the premium for selling a good that is
restricted elsewhere) and `TradingManager.canSellGood` (selling restricted
goods only with a black market contact) in
`src/game/state/managers/trading.js` are called only by tests
(`trading-restricted-goods.test.js`, `trading-manager-coverage.test.js`,
`restricted-goods-premium-pricing.property.test.js`). `sellGood` pays the plain
market price and never checks restrictions, and the trade panel only shows a
"Restricted" badge. So in play, restricted goods sell anywhere at the normal
price, with no premium and no gate, while the tests make the rules look
implemented.

Possible fix: decide whether the premium and the gate are wanted. If they
are, apply them inside `getSalePrice` / `validateSell` (from the NPC services
work) so the panel and the sale agree. If not, delete the helpers and their
tests.

Found during pushback on `docs/plans/2026-12-01-npc-services.md`.

Seen in play: sold 50 medicine at L 789-6 (restricted there) and electronics at Sol and Alpha Centauri (restricted
there) at the full market price, and bought electronics at Sol while restricted, with no warning. Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Notifications cover the station panel's title

On a desktop viewport (about 1288px wide), a toast such as "Docking fee ₡23
(10% off via Station Master Kowalski)." appears top-centre, on top of the
station panel's heading ("Alpha Centauri Station") for its 3 s lifetime. The
arrival notices from the NPC services work make this more common, because
every arrival dock now shows one.

Possible fix: offset the notification container below the panel header, or
anchor it to a corner that no panel uses.

Found during UAT of the NPC services branch.

## Single-passenger narrative choices change every passenger's satisfaction

`passenger_family_children` and `passenger_complaint_comfort` in
`src/game/data/narrative-events.js` are about one passenger (the family, the
complaining passenger), but their `passengerSatisfaction` effects go through
`modifyAllPassengerSatisfaction`, which changes every active passenger. Giving
the family's children snacks also pleases a business passenger aboard.

Possible fix: a per-mission effect key that targets the passenger the event is
about, if the per-trip difference matters.

Found during pushback on `docs/plans/2026-12-01-passenger-satisfaction-design.md`.

## Fuel costs read as percent but are units

Fuel is stored in units, and capacity is 150 with the Extended Fuel Tank.
`outcome.js:95-96` subtracts `costs.fuel` as units, but `CombatPanel.jsx:330`
("10% fuel") and `narrativeUtils.js:13` show it as a percent. On a ship with the
tank, Dump Cargo's "10% fuel" is about 6.7% of the tank.

The same mix-up is game-wide, not just in costs. Places that show fuel units
with a percent sign:

- Gauges: `CombatPanel.jsx`, `PirateEncounterPanel.jsx`,
  `DistressCallPanel.jsx` ("Fuel Reserves: 150%" on a full Extended Tank) and
  `RefuelPanel.jsx` (current fuel, "Price per %", "Max (N%)"). The HUD
  (`ShipStatus.jsx`, `MobileHUD.jsx`) divides by capacity, so it disagrees
  with them.
- Costs: Dump Cargo and evasive success in `CombatPanel.jsx` and
  `PirateEncounterPanel.jsx`, flee in `InspectionPanel.jsx`, respond in
  `DistressCallPanel.jsx`, jump cost in `SystemPanel.jsx`, narrative choice
  costs in `narrativeUtils.js`, and the `dumpCargoFuel` ship effect label in
  `ship-effects.js` ("+5%").

Possible fix: decide one unit for the player (percent of capacity, or plain
fuel units) and apply it at the calculation layer for every site above in one
change. Mixing the two, screen by screen, is what this entry is about.

Found during pushback on `docs/plans/2026-12-02-ship-effects.md`. Widened
during review of the `ovid/effects` branch, which kept the `dumpCargoFuel`
label's "%" so it matches the combat panel until this is fixed.

## Hidden cargo discovery chance is calculated twice

The chance that an inspection finds hidden cargo is calculated in two places:
by the game when it rolls (`resolveInspection` in
`src/game/state/managers/inspection.js`) and by the inspection panel to show
the odds (`calculateInspectionAnalysis` in
`src/features/danger/inspectionUtils.js`). Both repeat the core-system check,
the zone multiplier, `HIDDEN_CARGO_DISCOVERY_CHANCE`, and now the
`hiddenCargoDiscovery` ship effect. The panel passes the ship effect in as a
sixth positional argument that defaults to 1, so a caller that leaves it out
shows higher odds than the game rolls on a ship with the Sticky Cargo Seal.
`tests/unit/sticky-seal.test.js` and
`tests/property/inspection-outcomes.property.test.js` build the formula a
third time.

Possible fix: have the inspection manager own the calculation (for example
`getHiddenCargoDiscoveryChance(systemId)`) and have the panel read it through
the game facade, the way the combat panel reads `getCombatOdds`. Then drop the
positional parameter.

Found during agentic review of the `ovid/effects` branch.

## Null entries in a save throw during load instead of being rejected

Some code in `src/game/state/state-validators.js` dereferences save entries
without checking them for null:
- `migrateFromV4ToV4_1` reads `npcState.lastTipDay` on each `state.npcs`
  entry.
- `validateStateStructure`'s cargo loop reads `stack.good`.
- `isOrphanedMissionGood` reads `stack.missionId`. It is reached from
  `addStateDefaults` for `ship.hiddenCargo` and `npcs[*].storedCargo`
  elements, and nothing validates those elements.

A save with `null` in any of these places throws a TypeError where it should
fail validation. `save-load.js` `loadGame` catches it, so the player sees the
generic "Save data could not be loaded" rather than a crash. The load still
fails, but for the wrong reason.

Possible fix: have the validator reject null elements in `cargo`,
`hiddenCargo`, `storedCargo` and `npcs` before any migration or defaulting
touches them.

Found during rethink on typing `state-validators.js`.

## Saved preferences are not merged with new defaults

`addStateDefaults` sets `state.preferences` only when it is missing (line
~888). A saved `preferences` object that predates a new preference key keeps
that key undefined. `missions`, `stats` and `dialogue` are merged with their
defaults; preferences are not.

Possible fix: `state.preferences = { ...DEFAULT_PREFERENCES, ...state.preferences }`.

Found during rethink on typing `state-validators.js`.

## Advanced Sensors checked by name instead of by ship effect

The game now decides what Advanced Sensors does through the ship effect
catalogue: the info broker reads `eventVisibility` and pirate chance reads
`pirateEncounterChance`. Two screens still check for the upgrade by its id:
`SystemPanel.jsx` (`upgrades.includes('advanced_sensors')`, to show
connected-system events) and `DangerWarningDialog.jsx` (to list "Advanced
sensors reduce pirate detection"). They agree today because only Advanced
Sensors has either effect. Give another quirk or upgrade one of those effects,
and the game applies it while these screens ignore it.

Possible fix: `SystemPanel` reads `getShipEffect('eventVisibility', ...)`;
`DangerWarningDialog` tests `getShipEffect('pirateEncounterChance', quirks,
upgrades) < 1` (it needs the quirks passed in).

Found during agentic review of the `ovid/effects` branch.

## The pirate Intel Offer option can never appear

`NegotiationPanel.jsx` shows the Intel Offer choice only when
`useGameEvent(EVENT_NAMES.INTELLIGENCE_CHANGED)` returns a non-empty object.
Nothing writes `state.world.intelligence` and nothing emits
`INTELLIGENCE_CHANGED`, so the panel always gets `{}` from the
`event-state-map.js` extractor. The resolver, `resolveIntelOffer` in
`negotiation.js`, separately requires `world.flags.hasPriorIntel`, which
nothing sets either. The option is unreachable end to end.

Possible fix: decide what "having intel" means (for example, a purchase from
the information broker), set one flag for it, and have both the panel and
the resolver read that flag. Or remove the option.

Found while typing `event-state-map.js`.

## Outcome panel shows internal ids as reasons

The karma and reputation lines in `src/features/danger/OutcomePanel.jsx`
(around lines 156 and 185) print `change.reason` as is, so the player sees
"Karma: -1 (distress_call)" and "Authorities: +5 (inspection)". The reason is
an internal encounter id, not player text.

Possible fix: map the id to a label (the panel already has
`formatEncounterType`), or drop the reason, since the panel's title already
names the encounter.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Inspection manifest says "1 units"

`src/features/danger/InspectionPanel.jsx` (around line 131) prints
`{item.qty} units`, so a single unit reads "1 units". `formatCargoAge` in
`src/features/trade/tradeUtils.js` already handles the singular for days.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

Also: with two stacks of the same good, the panel says "RESTRICTED ITEMS: 2" (stacks, not units) and lists
"Electronics, Electronics". Sum by good, and count units. Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Dev Admin karma and faction inputs go stale

`DevAdminPanel.jsx` reads karma and faction reputation once, through
`readInitialInputs` in a `useState` initializer, and nothing updates them
afterwards. After an encounter changes karma (2 → 1) or Authorities (0 → 5),
the panel still shows the old values, and pressing "Set" without retyping
writes the stale value back. Credits, fuel and ship condition don't have this
problem, because they read through `useGameEvent`. Dev-only.

Possible fix: mirror them from `KARMA_CHANGED` and `FACTION_REP_CHANGED`, the
way the credits input does.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Pirates are almost always Moderate on the starting ship

Over 13 pirate encounters across 230 days, every one was "Threat Level:
MODERATE". `determineThreatLevel` (`src/game/utils/danger-utils.js:34`) checks,
in order: hold value over ₡10,000 (Dangerous), over ₡5,000 (Strong), hull
under 30% (Strong), hull under 60% (Moderate), outlaw rep over +50 (Strong),
under −50 (Weak); otherwise Moderate. Hold value is `qty × buyPrice`, so a full
50-unit hold of the dearest good (tritium at about ₡98) is about ₡4,900,
just under the Strong line, and mission cargo counts as ₡0 because its
buyPrice is 0. On the starting ship the cargo tiers can't be reached, and only
a near-wrecked hull or an extreme outlaw reputation changes the tier. The
Weak, Strong and Dangerous art and colours are almost never seen.

Possible fix: scale the cargo thresholds to the ship's capacity (or use the
local market value, counting mission cargo at its reward), so a valuable load
on a small ship can draw a stronger crew.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Customs Cooperate preview hides confiscation, and the outcome says SUCCESS

Carrying contraband for a job, the Cooperate preview in
`src/features/danger/InspectionPanel.jsx` (around line 227) lists only
"RESTRICTED GOODS: ₡1,000 fine, −10 authority reputation". The outcome also
confiscated the goods and failed the job ("its cargo is gone"), and its badge
said SUCCESS in green after a ₡1,000 fine.

Possible fix: name confiscation (and any job it fails) in the preview, and show
a neutral or failure badge when cooperating cost the player.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Encounter outcome badges don't match what happened

`OutcomePanel.jsx` (around line 91) shows Success or Failure from
`outcome.success`, which reads oddly in several places: Cooperate with
restricted goods shows SUCCESS after a fine and confiscation; distress-call
Ignore (a valid "Pragmatic" choice, −1 karma as previewed) shows FAILURE; and a
customs Flee that escaped cleanly shows FAILURE.

Possible fix: let each resolver choose a badge (or none) that matches the
player's view of the result.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## A failed bribe skips the inspection its preview promises

The bribe preview says "FAILURE: Pay ₡2,000, full inspection proceeds", and the
JSDoc of `resolveInspectionBribe` (`src/game/state/managers/inspection.js`,
around line 205) says failure confiscates goods. The code only charges ₡2,000
and −10 authority. At Sol with 50 restricted electronics the bribe failed, and
the player kept every unit with no fine.

Possible fix: run the cooperate outcome after a failed bribe, or change the
preview and the comment to match.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Customs Bribe and Flee resolve on one click

In `InspectionPanel.jsx` the Bribe and Flee cards call `onChoice` directly
(around lines 303 and 360), while pirate and distress options select a card
and then need a Confirm button. A misclick on Bribe costs up to ₡2,000 and
authority standing.

Possible fix: use the same select-then-confirm pattern as the other panels.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## A distress-call delay silently cuts a passenger's fare

Responding to a distress call adds 2 days; with a passenger aboard,
`outcome.js` (around line 168) applies a 'delay' satisfaction hit. Satisfaction
went 50 → 38 (Dissatisfied, ×0.7), so a ₡119 fare plus on-time bonus paid ₡95
instead of about ₡131. The distress panel shows "+2 days" and never mentions
the passenger.

Possible fix: list the passenger effect in the Respond preview.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Refuel shows current plus maximum over 100%

`calculateMaxCapacity` (`src/features/refuel/refuelUtils.js:35`) rounds the
gap up while the panel rounds current fuel to nearest, so "Current 45%" with
"Max (56%)" adds to 101%, and the player is charged for the extra percent.

Possible fix: compute the max from the same rounded value the panel shows.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Abandon confirmation doesn't name the penalty

`ActiveMissions.jsx:126` says "apply any penalties" without saying what they
are. Abandoning a passenger job cost −3 civilians; the player can't weigh that
before confirming.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Cole's check-in date drifts with arrival day

`debt.js:424` sets the next check-in from the day it was processed
(`daysElapsed + interval`). A check-in due on day 60 but processed on arrival on
day 62 moves the next one to day 92, and later ones drift further (60 → 92 →
122 → 154 …). Finance shows the new date, so it's honest, but the schedule
isn't the fixed 30 days the player expects.

Possible fix: add the interval to the previous due date.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## The load-failure screen clears the whole origin's storage

`src/main.jsx:115` calls `localStorage.clear()` when the player starts over
after a load failure. That removes every key for the origin, not just the
save (other apps on localhost in development, and UAT backups).

Possible fix: remove only the game's own keys.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## The Tanaka quest takes a job slot without saying so

With two jobs and the Tanaka quest active, the board says "You have the
maximum number of active jobs" (`mission.js:41`), though only two jobs are
listed there. The HUD lists the quest under Active Jobs, so a careful player
can work it out, but nothing says the quest counts.

Possible fix: mention the quest in the message, or don't count it.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Combat Flee preview and outcome leave out steps

The Flee preview says only "Failure: Hull damage (−20%)" and doesn't say the
fight continues ("You are still engaged"). After a failed flee and then Dump
Cargo, the final outcome lists only the last step's consequences and omits
the −20% hull from the flee.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Quest rewards land one choice after the text says they did

Tanaka says she "transfers your payment" (Stage 1, Stage 3) or "installs the
sensor upgrade" (Stage 2), but credits and upgrades arrive only when the
player picks the next choice ("What's next?", "What comes next?", "I'll hear
you out"). Leaving the dialogue at that point would delay the reward.

Possible fix: apply the reward on the choice that leads to the payout text.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Tanaka's supply thanks names the wrong goods

`research_supply` in `src/game/data/dialogue/tanaka-dialogue.js` (around line
601) picks the line by trust tier, not by what was donated. At high trust a
donation of electronics is thanked as "Medical-grade sealant compounds"; at
low trust a medicine donation would be thanked as "Electronics".

Possible fix: pick lines by the good actually taken.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Looting a distress call with a full hold says you salvaged parts

`resolveDistressLoot` (`src/game/state/managers/distress.js`, around line 160)
always says "You salvaged valuable parts", and the preview promises "Random
goods", but the code always gives parts. With a full hold nothing is added; a
toast says so, but the outcome panel still says parts were salvaged and lists
no cargo.

Possible fix: say "Random goods" only if they're random, and word the outcome
for a full hold.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Plain dialogue choices drop their success message

`DialoguePanel.jsx` shows `result.message` only after a storage picker
confirms. A plain choice's action message is ignored, so Vasquez's
"Message delivered." never appears when the player hands over Tanaka's
letter. A comment on this branch says plain choices "have none", which this
choice disproves.

Possible fix: show `result.message` for plain choices too, and fix the
comment.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## NPC dialogue panel is not marked as a dialog

`div.dialogue-panel` has no `role="dialog"` or `aria-modal`, unlike the
narrative and encounter panels, so screen readers don't announce it as a
dialog and focus can leave it.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Finance shows a 0% rate with a goodwill discount after the debt is paid

With the debt at ₡0, Finance reads "Interest: 0% every 30 days (−5%, Cole's
goodwill)" (`FinancePanel.jsx:117`). A discount on nothing is confusing; hide
the rate line when there's no debt. Similarly, Repairs at full condition shows
disabled buttons labelled "+10% (₡0)".

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## The pre-Tanaka hint loses to Barnard's first-visit event

On the first Barnard's Star dock, `dock_barnards_first` and
`dock_barnards_pre_tanaka` (`src/game/data/narrative-events.js`, around lines
66 and 807) are both HIGH priority dock events, and the first-visit one wins,
so the hint about visiting more systems only appears on a later dock. A player
who docks once and moves on never hears it. Separately, when the player
reaches 10 systems, `tanaka_intro` (CRITICAL) appeared only after a newsfeed
narrative from the arrival, so a flavor broadcast went ahead of the story beat.

Possible fix: give the pre-Tanaka hint a higher priority than the first-visit
greeting (or fold the hint into it), and let story-critical dock events go
ahead of arrival flavor.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Continuing after victory opens in orbit, not at the colony

After the Pavonis Run, reloading and pressing Continue Game puts the ship in
orbit at Delta Pavonis with the normal HUD (Dock, System Info). Docking returns
to the colony with Yumi and "Return to Title", and nothing else is possible, so
the state is safe, but the extra orbit step and a System Info panel rating the
colony "Dangerous" are odd for a finished game.

Possible fix: on load with `meta.victory`, open the colony station (or the
title) directly.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## useGameEvent's mapped events never report null

`useGameEvent` (`src/hooks/useGameEvent.js`) types a mapped event's value as
the extractor's return type, but `extractStateForEvent` returns null before a
game starts. Adding `| null` to that type gives 104 tsc errors across 27
components (most in panels that only render during a game). Only `App.jsx`
reads mapped events on the title screen.

Deferred from the `ovid/improved-typing` review (finding S4): the direct-data
events got real payload types there, but adding null to every mapped event
changes the contract every panel relies on.

Possible fix: add `| null`, then have in-game panels read through a hook that
throws when no game is loaded, so only App.jsx handles null.

## REP_WITHHOLDING_THRESHOLD is never read

`COLE_DEBT_CONFIG.REP_WITHHOLDING_THRESHOLD` (`src/game/constants.js`) is read
only by a test (`tests/unit/debt-manager.test.js`), which pins its value. No
code in `src/` uses it, so it has no effect on play.

Possible fix: delete it and that assertion, or wire it into the withholding
reputation rule it was meant for.

Found during pushback on `docs/plans/2026-12-03-credit-scale-x10-design.md`.

## Dump Cargo is a free escape with an empty hold

`resolveDumpCargo` in `src/game/state/managers/combat.js` always succeeds and
costs 50% of the cargo plus fuel. With an empty hold, the cargo cost is
nothing, so the player escapes for fuel alone. The option is offered whether
or not there is cargo aboard.

Possible fix: disable Dump Cargo when the hold has nothing it can jettison.

Found during rethink on `docs/plans/2026-12-03-job-cargo-pirate-loss-design.md`.

## Mobile implementation plan still lists the swapped z-index values

`docs/plans/2026-04-09-mobile-responsive-implementation.md:36-39` gives
`--z-hud-collapsed: 20` and `--z-panel-fullscreen: 30`. The design document
(`docs/plans/2026-04-09-mobile-responsive-design.md:44-57`) and
`css/variables.css` were corrected to 30 and 20 in 94d697cd, but the plan was
not. Neither document covers the desktop scale (`--z-modal`, `--z-panel`,
`--z-overlay`, `--z-hud`).

Possible fix: correct the plan's table, or point it at the design document.

Found during rethink on the z-index check in `scratch/linting-research.md`.

## Turn on `noUncheckedIndexedAccess`

`jsconfig.json` leaves `noUncheckedIndexedAccess` off. Turning it on gave
177 errors on 2026-12-03. JS with JSDoc has no `!` operator, so each `arr[i]`
in a counted loop needs a guard or a cast; the work is a branch of its own.

Found during `docs/plans/2026-12-03-linting-design.md`.

## Typecheck `tests/`

`jsconfig.json` includes only `src`. Adding `tests/` under the current
settings gave 12,246 errors in 569 of 645 files on 2026-12-03. With
`noImplicitAny` and `strictNullChecks` off for tests there were still 1,722,
mostly TS2345 and TS2339.

Found during `docs/plans/2026-12-03-linting-design.md`.

## Moderate ESLint rules not yet enabled

Three rules were left off the linting branch. Hits counted on 2026-12-03,
before that branch; line numbers may have moved since:

- `no-implicit-coercion`: 8 (`App.jsx:118`, `App.jsx:284`,
  `ActiveMissions.jsx:120`, `event-conditions.js:64`, `game-npcs.js:38`,
  `achievements.js:98`, `negotiation.js:361`, `state-validators.js:45`)
- `no-shadow`: 3 (`App.jsx:297`, `game-animation.js:685`,
  `useFocusTrap.js:42`)
- `consistent-return`: 14, mostly `useEffect` cleanups that return a
  function on one path only. Noisy; probably skip.

Found during `docs/plans/2026-12-03-linting-design.md`.

## A mapped event can be emitted with no payload

`EmitFn` (`src/game/state/managers/event-system.js`) keeps `data` optional, so
`emit(EVENT_NAMES.DOCKED)` with no payload passes tsc while `EventCallback`
tells subscribers the payload is there. `AchievementToast` would queue
`undefined` and drop the toast. No caller does this today.

Possible fix: type the arguments as
`K extends keyof EventPayloads ? [data: EventPayloads[K]] : [data?: unknown]`.
A prototype rejected payload-less mapped emits and kept the four payload-less
unmapped ones, but broke the 13 `(...args) => this.emit(...args)` capability
wrappers in `game-coordinator.js` and the call at `:915`.

Found during pushback on `docs/plans/2026-12-03-linting-plan.md`.

## Wrong comments on the pirate danger constants

In `src/game/constants.js`:

- `DANGER_CONFIG.ZONES.contested.systems` is `[7, 10]`, and its comment says
  "Sirius, Epsilon Eridani". System 10 is L 726-8 B; Epsilon Eridani is 13
  (`src/game/data/star-data.js`). Any system within 15 LY that isn't in the safe
  list is contested by default anyway (`getDangerZone`,
  `src/game/state/managers/danger.js`), so the list only matters for
  documentation. Fix the comment, or drop the list if nothing needs it.
- The `CARGO_VALUE_MODIFIERS` comments say "> 15,000" and "> 20,000".
  `calculatePirateEncounterChance` uses `>=`, and the higher multiplier
  replaces the lower one rather than stacking on it.

Found during pushback on `docs/plans/2026-12-03-dialogue-dead-ends-design.md`.

## Authority standing raises pirate odds

`calculatePirateEncounterChance` (`src/game/state/managers/danger.js`)
multiplies the pirate chance by `1 + (authorityRep / 100) *
AUTHORITY_PIRATE_INCREASE_SCALE`, with the scale at `0.2`. So +100 authority
gives 1.2x pirate odds, and -100 gives 0.8x. The comments on the scale in
`DANGER_CONFIG.FACTION_REPUTATION_SCALES` (`src/game/constants.js`) say the
reverse: "Low authority reputation increases pirate encounters (less patrol
protection)" and "+100 authority = 0.8x pirate chance". The only test
(`tests/property/encounter-probability-modifiers.property.test.js`) copies
the formula, so it can't say which was meant.

Decide which is intended. If it's the comment, flip the sign (or the scale)
and fix the test. If it's the code, fix the comments. Either way, the
balance between faction paths changes. As the code stands, a clean record
costs the player more pirates. Outlaw standing has no penalty of its own:
its cost is the authority reputation lost by the actions that earn it.

Whisper's threat answer (dialogue dead-ends work) says nothing about
authority standing until this is decided.

Found during pushback on `docs/plans/2026-12-03-dialogue-dead-ends-plan.md`.

## Hand-written fraction-to-percent conversions

24 places in 14 files convert a fraction to a display percentage with an
inline `Math.round(x * 100)`: `FinancePanel.jsx` (4),
`PirateEncounterPanel.jsx` (4), `CombatPanel.jsx` (3),
`DangerWarningDialog.jsx` (2), `ship-effects.js` (2), and one each in
`AchievementsList.jsx`, `InspectionPanel.jsx`, `NegotiationPanel.jsx`,
`InfoBrokerPanel.jsx`, `RefuelPanel.jsx`, `RepairPanel.jsx`,
`arrivalUtils.js`, `TradePanel.jsx` and `tradeUtils.js`. The dialogue
dead-ends work adds `toPercent` to `src/game/utils/string-utils.js`. Move
these onto it so the rounding rule lives in one place.
`grep -rn "Math.round(.* \* 100)" src` finds them.

One is not a plain fraction: `ship-effects.js:13` is
`Math.round((value - 1) * 100)`, a multiplier's change from 1. It becomes
`toPercent(value - 1)`.

Found during pushback on `docs/plans/2026-12-03-dialogue-dead-ends-design.md`.

## Life support warning comes after emergencies can start

`SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.LIFE_SUPPORT` is 20, so
`checkConditionWarnings` (`src/game/state/managers/ship.js`) only warns below
20. But `_rollFailure` (`src/game/state/managers/mechanical-failure.js`) can
roll a life support emergency anywhere below
`FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD` (30). Between 20 and 29 the
player gets emergencies with no warning. Hull (50) and engine (30) match their
failure thresholds. Possible fix: derive the warning thresholds from
`FAILURE_CONFIG`, so they can't drift apart again.

Found while planning `docs/plans/2026-12-03-dialogue-dead-ends-design.md`.

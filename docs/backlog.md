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

`DevAdminPanel.jsx` (~425-500) calls the danger chance calculators and passes
its own payloads to `game.startEncounter` (`threatLevel: 'moderate'`
hard-coded), duplicating the shapes built by
`EncounterTriggerManager.generateEncounter` (`managers/encounter-trigger.js`). They
will drift from the real encounter shapes. Possible fix: have the panel ask the
same generator the trigger pipeline uses.

Now that the pirate tier follows the hold and hull, the drift shows: the
admin "Pirate" trigger always shows a Moderate crew and never "They've seen
your damaged hull.", so it can't be used to check tiers. A starting hold
(₡2,480, Weak in play) shows Moderate.

Found during rethink on the F-2 architecture fix (2026-11-27 report). Updated
during UAT of `ovid/moderate-not-moderate` on 2026-12-05.

## Narrative choices have no error handling

`NarrativeEventPanel.jsx` `handleChoice` has no try/catch. A throw while applying
effects leaves the panel open and the event not marked fired, and the effects
partly applied.

Found during rethink on the F-4 architecture fix (2026-11-27 report).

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
degradation, loan checks, etc.)". `TimeManager.updateTime`
(`src/game/state/managers/time.js:25-56`) runs loan, debt, market and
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

## Rumors point at stations off the wormhole network

An Epsilon Eridani rumor said "grain prices are pretty good at L 674-15".
L 674-15 has no wormhole connections, so the tip can't be acted on. At
CD-40 9712 the dockworker announced a medicine spike "at CD-40 9712", the
station the player is already docked at.

Update 2026-12-03: the off-network half is fixed (`isWormholeConnected`
filter in `game-information-broker.js`). The docked-station half remains:
`narrative-events.js` adds `currentSystem` to the rumor's reachable ids.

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

Update 2026-12-05: the amount and chance now follow satisfaction (fare ×
satisfaction × 0.5, at 50% × satisfaction per dock, none below the starting
50%), so a tip is at most half the fare. It can still repeat on one ride.

Found during UAT on 2026-11-30 (uat/2026-11-30-uat-retirement-notes.md).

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

Update: same on 2026-12-06 (`ovid/timeouts`). The Stage 2 reward is now ₡30,000 and Advanced Sensors (×10 economy), and it is still stated only after accepting. The choice "I brought supplies for your research." still doesn't say which goods it takes, how many, or that nothing is paid. The goods leave the hold only on the follow-up "Glad to help."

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

Update: confirmed in an honest run on 2026-12-05. ₡153,116 before Stage 5,
after "Together.", and in the HUD at the colony. (The heading's ₡15,000 means
the ₡150,000 threshold.)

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
changes. Only a failed counter-proposal escalates: `escalateEncounter`
raises the crew one tier, and the tier's `THREAT_STRENGTH` sets the odds
(10 points per step, nothing against a Dangerous crew). A flat percentage
like "+15%" no longer fits that model. `MEDICINE_CLAIM.LIE_STRENGTH_INCREASE`
(20%) is read nowhere. Decide the rule (escalate per choice, or fix the
text) before changing either.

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

Update: still there on 2026-12-05 (`ovid/css-fixes`); the gear hides the
right half of "Skip". Space and Escape both work, so keyboard players are fine.

## Initial-reputation constants are named after the wrong tiers

`NPC_INITIAL_REPUTATION` in `src/game/constants.js` has `FRIENDLY: 10` and
`HOSTILE: -20`. Under `REPUTATION_BOUNDS`, 10 is Warm (Friendly starts at 30)
and −20 is Cold (Hostile is −50 and below). Father Okonkwo's data and its
comments say he "starts Friendly", and Marcus Cole's say he starts Hostile.
Neither is true, and the NPC services plan nearly built on the wrong value.

Possible fix: rename the keys to `WARM` and `COLD` (and their uses in
`npc-data.js`), keeping the values.

Found during pushback on `docs/plans/2026-12-01-npc-services.md` on 2026-12-01.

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

## Encounter outcome badges don't match what happened

`OutcomePanel.jsx` (around line 91) shows Success or Failure from
`outcome.success`, which reads oddly in several places: Cooperate with
restricted goods shows SUCCESS after a fine and confiscation; distress-call
Ignore (a valid "Pragmatic" choice, −1 karma as previewed) shows FAILURE; and a
customs Flee that escaped cleanly shows FAILURE.

Possible fix: let each resolver choose a badge (or none) that matches the
player's view of the result.

Update 2026-12-03: Cooperate now shows Failure when goods are fined and
confiscated, and customs Flee shows Success. Distress-call Ignore still shows
FAILURE; it needs a neutral badge, which `OutcomePanel` can't show yet.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

## Abandon confirmation doesn't name the penalty

`ActiveMissions.jsx:126` says "apply any penalties" without saying what they
are. Abandoning a passenger job cost −3 civilians; the player can't weigh that
before confirming.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

Update 2026-12-14: the confirm now names the cost: "You'll pay a ₡170
contract-breaking fee, and Sol won't offer you work for 30 days." Only the
civilians penalty (if any) is still unstated; this entry may be closable.

## Letting a doomed job expire is cheaper than abandoning it

Abandoning costs a 10% contract-breaking fee plus a 30-day board ban at the
job's origin. Letting the same job run out costs only the 30-day ban ("L 726-8
won't offer you work for 30 days.", no fee). A player who sees they can't make a
deadline is punished for doing the honest thing. Abandoning only frees the job
slot and hold space sooner.

Possible fix: make expiry at least as costly as abandoning (the same fee, or a
larger rep hit), or drop the fee when abandoning while the deadline can't be met.

Found during UAT of `ovid/uat` on 2026-12-14.

## Cole's check-in date drifts with arrival day

`debt.js:424` sets the next check-in from the day it was processed
(`daysElapsed + interval`). A check-in due on day 60 but processed on arrival on
day 62 moves the next one to day 92, and later ones drift further (60 → 92 →
122 → 154 …). Finance shows the new date, so it's honest, but the schedule
isn't the fixed 30 days the player expects.

Possible fix: add the interval to the previous due date.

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

Update: same on 2026-12-06 (`ovid/timeouts`) for all three claims (Stage 1 "What's next?", Stage 2 "What comes next?", Stage 3 "Name it.").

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

Update: same on 2026-12-06 (`ovid/timeouts`): first Barnard's dock fired `dock_barnards_first`, the hint came on the second dock.

## Continuing after victory opens in orbit, not at the colony

After the Pavonis Run, reloading and pressing Continue Game puts the ship in
orbit at Delta Pavonis with the normal HUD (Dock, System Info). Docking returns
to the colony with Yumi and "Return to Title", and nothing else is possible, so
the state is safe, but the extra orbit step and a System Info panel rating the
colony "Dangerous" are odd for a finished game.

Possible fix: on load with `meta.victory`, open the colony station (or the
title) directly.

Found during UAT of `ovid/improved-typing` on 2026-12-02.

Update: same on 2026-12-05 (`ovid/css-fixes`, honest run).
Update: same on 2026-12-06 (`ovid/timeouts`, accelerated run).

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

## Encounter previews and outcomes leave out a failed job's reputation loss

When an inspection confiscates mission cargo, `failMissionsDueToCargoLoss`
(`src/game/state/managers/mission.js`, ~line 545) calls `failMission`, which
applies the job's `penalties.failure` faction and NPC reputation (~line 400).
The Cooperate preview in `src/features/danger/InspectionPanel.jsx` names the
jobs that fail, and the Encounter Outcome lists "Job failed: ...", but
neither shows the reputation it costs. In UAT, Traders dropped 10 → 8 while
the outcome's Faction Standing listed only Authorities.

Possible fix: have the preview's "Jobs failed" line and the outcome's job
line include each job's failure penalty.

Found during UAT of `ovid/backlog` on 2026-12-03.

## Inspection previews don't say an unpaid fine goes onto the debt

`applyEncounterOutcome` in `src/game/state/managers/outcome.js` (~line 128)
adds the unpaid part of a fine to the debt. The inspection previews state the
fine (Cooperate: ₡10,000; failed bribe: ₡20,000 plus the inspection's
fines) but never that a shortfall becomes debt. In UAT a player with ₡26,000
attempted a bribe (only ₡5,000 is required to try it), failed, and paid
₡26,000 with ₡4,000 added to debt; the outcome showed this, the preview did
not.

Possible fix: when a fine on the preview exceeds current credits, add
"(₡N added to debt)" to that line.

Found during UAT of `ovid/backlog` on 2026-12-03.

## Inspection preview: "fine,-10" spacing and repeated goods names

In `src/features/danger/InspectionPanel.jsx`, the Restricted Goods and If
Hidden Cargo Found lines render "₡10,000 fine,-10 authority reputation":
the JSX after `fine,` (~lines 334 and 355) has no `{' '}`. The Restricted
Goods Detected line (~line 276) joins `restrictedItems`, which has one entry
per cargo stack (`src/features/danger/inspectionUtils.js`, ~line 63), so two
medicine stacks read "Medicine, Medicine".

Possible fix: add the space, and dedupe the names (`[...new Set(...)]`)
before formatting.

Found during UAT of `ovid/backlog` on 2026-12-03. Still present during UAT of
`ovid/customs-pirate-balancing` on 2026-12-04 (now "fine,-5" at -100 authority
standing, since the preview shows the change that will actually apply).

## Distress Call costs are styled by inspection.css

`css/panel/inspection.css` (~line 461) styles the unscoped `.cost-label` and
`.cost-value` (green, bold, `--font-size-medium`), and since every panel's CSS
loads globally it also restyles the Distress Call panel's "Resource Costs"
rows. They render large and green, unlike the small grey Rewards rows beside
them, which follow `css/panel/distress-call.css`.

Possible fix: scope the inspection rules under `.inspection-panel` (or
whatever the panel's root class is).

Found during UAT of `ovid/backlog` on 2026-12-03.

## Intel Offer copy promises effects the resolver never applies

Adds to "The pirate Intel Offer option can never appear". If the option is
ever reached, `NegotiationPanel.jsx` (~lines 308-326) promises "+15% threat"
on failure and "-10 authorities if discovered later". `resolveIntelOffer`
(`negotiation.js` ~258-274) applies -10 authorities at once on failure,
never applies `SUSPICIOUS_STRENGTH_INCREASE`, and returns no `escalate` flag,
so a failed offer ends the encounter with no other cost. There is no
later-discovery mechanism, and `SUCCESS_REP_PENALTY` is used on the failure
branch, against its name and comment. Fix together with the reachability
entry.

Found during rethink of the customs/pirate reputation balance, 2026-12-03.

## Inspection severity treats any cargo as restricted

`determineInspectionSeverity` (`src/game/utils/danger-utils.js` ~line 111)
sets `hasRestrictedGoods = gameState.ship.cargo.length > 0`, so any cargo plus
a hidden compartment shows a "thorough" inspection. Severity is display-only
(`inspection.js` never reads it), so this mislabels the panel and changes no
outcome.

Possible fix: use `countRestrictedGoods` for the zone and system.

Found during rethink of the customs/pirate reputation balance, 2026-12-03.

## Panels' `visible` class toggles nothing

Every panel that renders `visible` applies it unconditionally; none adds or
removes it, because panels unmount when closed. Each root still pairs
`display: none` with a `visible` rule: `:where(.panel-base.visible)` in
`src/components/styles/panel.module.css`, and `.panel.visible` in nine panel
modules (Refuel, Trade, Repair, Finance, Info Broker, Mission Board, Ship
Status, Narrative Event, Dialogue). Dropping `display: none`, the `visible`
rules and the class would remove one class name from all of them.
`DialoguePanel.module.css` hangs rules off `.panel.visible` (including its
mobile ones), and those would move to the root rule.

Found during pushback on `docs/plans/2026-12-04-css-modules-plan.md`; left out
of that migration to keep it a straight conversion.

## Outcome, Inspection and Distress Call panels aren't full-screen on phones

Every other encounter panel fills the screen below 600px. Outcome,
Inspection and Distress Call float as centred boxes (650px tall at 570x900),
because their old `#outcome-panel`, `#inspection-panel` and
`#distress-call-panel` rules repeated the panel's position,
transform and max-height at id specificity, which beat the shared
`.panel-base` full-screen rule. inspection.css's own 600px comment shows the
full-screen look was intended. The CSS Modules conversion kept the floating
look on purpose (see the comment on `.panel` in
`src/features/danger/OutcomePanel.module.css`, `InspectionPanel.module.css`
and `DistressCallPanel.module.css`).
The fix is to compose `fullscreen-mobile` and drop the 600px `height`, with
`--z-fullscreen-mobile: var(--z-modal);` to keep the modal layer.

Found during the CSS Modules migration (Inspection conversion; Distress Call
added at its conversion).

## Achievements stats colours come from the epilogue's stat rows

In the Achievements & Stats modal, `StatsSection` labels were meant to be
`--color-secondary` and values white (the `.stats-section .stat-label` and
`.stat-value` rules in the old `css/panel/achievements.css`). They never
showed: `endgame.css`'s `.stat-row span:first-child` and `span:last-child`
(specificity 0,2,1) outranked them, so labels showed grey
(`rgba(255, 255, 255, 0.7)`) and values green and bold. The CSS Modules
migration kept that look on purpose, copying the merged values into
`src/features/achievements/StatsSection.module.css`. Endgame's rows also
added a gap and a faint bottom border, kept too.

Possible fix: decide which look the stats should have, and set
`.stat-label` and `.stat-value` in that module.

Found during the CSS Modules migration (Achievements conversion).

## Job Complete modal opens on top of a dock narrative

Docking at Barnard's with a delivery due there and Tanaka's intro ready
opened both at once: the Job Complete modal sat on top of the `tanaka_intro`
narrative, so the player claims a reward before meeting Tanaka, over her
first lines. `MissionCompleteNotifier`
(`src/features/missions/MissionCompleteNotifier.jsx`) shows its Modal whenever
a completion is pending, whatever else is open.

Possible fix: hold the completion until no narrative or dialogue is open, or
queue the narrative behind it.

Found during UAT of `ovid/css-fixes` on 2026-12-05. Seen again on 2026-12-14
(`ovid/uat`): a passenger drop-off at Barnard's opened Job Complete over the
first-visit Chen narrative.

## Medicine-lie strength penalty is never applied

`NEGOTIATION_CONFIG.MEDICINE_CLAIM.LIE_STRENGTH_INCREASE` (0.2, "enemy
strength increase when caught lying about medicine") is read nowhere.
`resolveMedicineClaim` in `src/game/state/managers/negotiation.js` returns a
plain failure when the player has no medicine, so being caught lying costs
nothing beyond the failed claim. Either apply it (as a tier escalation, now
that `strengthModifier` is gone) or delete the constant.

Found during pushback on `docs/plans/2026-12-05-pirate-threat-tiers-design.md`.

## Failed counter-proposal against a Dangerous crew says the threat rose

After a failed counter-proposal, `src/hooks/encounter-outcome-display.js` adds
"Pirates become more aggressive (threat level increased)" whenever the
outcome escalates. A Dangerous crew can't escalate, and the negotiation
panels now say failing there means "combat, no change in odds", so the
outcome contradicts them. Possible fix: pass the old and new tier with the
escalation, and only add the line when the tier changed.

Found while implementing `docs/plans/2026-12-05-pirate-threat-tiers.md`.

## `MISSION_CONFIG.BOARD_REFRESH_DAYS` is dead

`BOARD_REFRESH_DAYS` (`src/game/constants.js`) is read only by
`tests/unit/mission-constants.test.js`. `refreshMissionBoard` in
`src/game/state/managers/mission.js` regenerates whenever the day changes and
never reads it. Delete it, or make the refresh use it.

Found during rethink on the job-abandon penalty brainstorm.

## Emptied job board may regenerate jobs already accepted (unverified)

`refreshMissionBoard` keeps the board only when it is non-empty and
`boardLastRefresh === currentDay`. If the player accepts every job, the empty
board regenerates on the same day with the same seed
(`mission-board-${day}-${system}`), which would likely re-offer the jobs just
accepted. To confirm, accept every job, then call `refreshMissionBoard` again
on the same day and compare the IDs.

Found during rethink on the job-abandon penalty brainstorm.

## Every new game rolls the same encounters on the same day and system

The jump check seeds its roll with `event-jump-${day}-${system}`
(`EncounterTriggerManager.check`, `src/game/state/managers/encounter-trigger.js`
~line 188) and nothing per game. So every new game rolls the same event for the
same day and system. Sol → Barnard's Star arrives on day 3, and that roll is
always a pirate, even though Barnard's is Safe (5%). In one UAT run the
standard opening tour (Barnard's, Alpha Centauri, Epsilon Eridani, then Sol's
other neighbours) met pirates on 6 of 8 arrivals. Every player who flies that
route meets the same 6. The rates over many days are right (5% / 20%), and
seeding by day and system is deliberate, so reloading can't re-roll. The
missing piece is a per-game salt. Possible fix: store a seed in `meta` at New
Game, and mix it into `buildEncounterSeed` and the `event-*` seeds. Old saves
get a fixed default, so they keep their current rolls.

Found during UAT of `ovid/timeouts` on 2026-12-06.

## The Pavonis Run takes no time

Every other jump advances the date by its jump time (a 6 LY hop takes 3 days),
but the 19.9 LY Pavonis Run leaves it unchanged: Voyage Statistics shows a
final date equal to the day the player said "YES, I'M READY", and the HUD at
Delta Pavonis shows the same date. Possible fix: advance `daysElapsed` in
`markVictory` by the jump time the normal formula gives for that distance (or
a fixed in-story value), before the statistics are taken.

Found during UAT of `ovid/timeouts` on 2026-12-06.

## `OutcomeManager.apply` accepts any outcome at any time

`apply(outcome)` in `src/game/state/managers/outcome.js` (~line 36) does not
check that an encounter is open or that the outcome came from a resolver.
Narrative choices use it by design, so the only guard against applying an
encounter outcome twice, or for the wrong encounter, is the UI. CLAUDE.md asks
for game actions to be gated in the manager.

Found during agentic-architecture review on 2026-12-06.

## `applyFreeRepair` at 0% damage spends the day's free repair

`applyFreeRepair` in `src/game/state/managers/repair.js` (~lines 541-591)
returns success "Repaired 0%" and calls `recordFreeRepair` when
`hullDamagePercent` is 0. The UI cannot reach this today
(`RepairPanel.jsx` ~line 514 disables the button at 0%), so it matters only
to a new caller.

Found during agentic-architecture review on 2026-12-06.

## PostCreditsStation looks up NPCs with a literal flag set

`src/features/endgame/PostCreditsStation.jsx` (~line 22) calls
`getNPCsAtSystem` with `{ post_credits: true }` instead of the game's real
narrative flags. No effect today, because the only NPC at Delta Pavonis is the
one `post_credits` reveals, but an NPC revealed by any other flag would be
dropped there.

Found during agentic-architecture review on 2026-12-06.

## PavonisRun marks the save dirty with no change of its own

`handleConfirm` in `src/features/endgame/PavonisRun.jsx` (~line 51) calls
`game.markDirty()` from the UI with no state change of its own just before it,
so it is unclear what that call is meant to persist.

Found during agentic-architecture review on 2026-12-06.

## Dev-panel setters never mark the save dirty

`setCredits`, `setDebt` and `setFuel` in `src/game/state/managers/state.js`
(~lines 159-177) never call `markDirty`, and `DevAdminPanel.jsx` (~lines
227-231) does not either. A dev-panel change is lost on reload unless another
write marks the save dirty. Related to the `updateCredits` entry above.

Found during agentic-architecture review on 2026-12-06.

## Queued narrative events are a single slot

The queued `narrativeEvent` in `src/App.jsx` holds one item. If a third
arrives while one is showing and one is waiting, it overwrites the one
waiting. No reachable path was found.

Update 2026-12-06: encounters no longer queue. The game opens at most one
(architecture report F-1), so only narrative events remain.

Found during agentic-architecture review on 2026-12-06.

## Interest charges at most one period per tick

`applyInterest` in `src/game/state/managers/debt.js` (~lines 115-138) charges
one period no matter how many days have passed since `lastInterestDay`, and
then sets `lastInterestDay = daysElapsed`, so a time skip longer than
`INTEREST_PERIOD_DAYS` (30) drops the extra periods. This may be intended.

Found during agentic-architecture review on 2026-12-06.

## System Info opens on top of an open encounter

During an encounter the HUD's "System Info" button still takes a real click,
and `SystemPanel` renders beside the encounter panel (`src/App.jsx`, the
`showSystemPanel &&` block next to the `VIEW_MODES.ENCOUNTER` panels, ~line
587). The game refuses the jump ("Finish the encounter before jumping"), so
nothing breaks, but two panels are open at once and the player can browse
the map mid-encounter.

Possible fix: disable the HUD's System Info (as Dock already is) while
`viewMode === VIEW_MODES.ENCOUNTER`.

Found during UAT of `ovid/architecture-review` on 2026-12-06.

## Outcome says "All cargo lost" when the hold was already empty

A hull breach (or a lost fight) with 0/50 cargo shows "Cargo: All cargo lost"
on the Encounter Outcome panel. `formatResourceChange` in
`src/features/danger/OutcomePanel.jsx` (~line 366) labels the percentage, not
what was actually removed.

Possible fix: skip the cargo line when the hold held nothing before the outcome.

Found during UAT of `ovid/architecture-review` on 2026-12-06.

## A dock test now checks only the quest's guard

`tests/integration/event-triggers-integration.test.jsx` ("should ignore docked
events with no systemId") emits DOCKED with an empty and a null payload and
expects no narrative or encounter. Since the F-7 fix, EncounterTriggerManager
no longer listens to DOCKED (`NavigationManager.dock` calls `completeDock`), so
the test exercises only QuestManager's `systemId === undefined` guard and can't
fail for the trigger path it was written for.

Possible fix: retitle it as a QuestManager guard test, or delete it in favour
of `tests/unit/dock-trigger-sequence.test.js`.

Found during the F-7 architecture fix (2026-12-06 report) on 2026-12-10.

## Two log-only catches never reach the player notice

A choice condition that throws is logged and its choice hidden
(`src/game/game-dialogue.js`, the catch in the choice filter), and a throw in
the jump animation is logged and cleaned up (`src/game/engine/game-animation.js`,
the catch after the animation runs). Neither raises the "Something went wrong"
notice, so the player sees a missing choice or a skipped animation with no
explanation. F-9 routed bus subscriber and trigger-check faults to
`GameCoordinator.reportUnexpectedError`; these two were outside its scope.

Possible fix: call `reportUnexpectedError` from both catches (game-dialogue
already receives the coordinator; the animation system would need it passed
in).

Found during the F-9 architecture fix (2026-12-06 report) on 2026-12-10.

## Illegal mission cargo has two sources of truth

Missions store `missionCargo.isIllegal` when generated
(`src/game/mission-generator.js`), and `ActiveMissions.jsx` and
`MissionBoardPanel.jsx` read it. Customs, rumors and confiscation test the
stack's good against `MISSION_CARGO_TYPES.illegal` instead
(`isIllegalMissionCargo` in `src/game/utils/danger-utils.js`). They agree today
because the generator draws illegal cargo from exactly that list.

Possible fix: derive the HUD's flag from the good type, or drop the stored flag.

Found during the F-5 architecture fix (2026-12-06 report) on 2026-12-10.

## determineInspectionSeverity calls any cargo restricted

`determineInspectionSeverity` in `src/game/utils/danger-utils.js` sets
`hasRestrictedGoods = gameState.ship.cargo.length > 0`, so a hold of grain
counts as restricted goods when choosing inspection severity.

Possible fix: use `isRestrictedStack` with the system's zone, or rename the
variable if any-cargo is the intended rule.

Found during the F-5 architecture fix (2026-12-06 report) on 2026-12-10.

## Saved missions' reward names are not validated, and outcome application is not atomic

Structure validation checks `player.factions` values but not the faction or NPC
names inside saved missions' `rewards`, so a stale or edited save reaches
`completeMission` with names `modifyFactionRep`/`modifyRep` reject. F-6 made
`completeMission` check them before its first write; load still accepts them.
Separately, `OutcomeManager.apply` runs its steps in order and can throw part
way (unknown faction, fuel above capacity, a Cole favor without a deadline),
which only bad content reaches today.

Possible fix: validate reward names in `findStructureProblem`; check an
outcome's names and bounds before `apply` writes.

Found during the F-6 architecture fix (2026-12-06 report) on 2026-12-10.

## NPC definition validator runs only in tests

`validateNPCDefinition` in `src/game/data/npc-data.js` has no caller in `src/`.
Five test files check every NPC against it, so it works as the data contract
for NPC definitions, but it lives in game code. Possible fix: leave it, or move
it into a test helper if nothing in the game will ever validate NPC data.

Found during the F-11 architecture fix (2026-12-06 report).

## Eleven components keep a hand-written event list for a facade getter

A component that calls a facade getter during render subscribes with bare
`useGameEvent(EVENT_NAMES.X)` calls so it re-renders when the getter's inputs
change. That list has to match what the getter reads, and it lives far from
the getter. The F-12 fix moved `useJumpValidation` and `ActiveMissions` to
`useGameEvents(LIST)`, where `LIST` (`PREVIEW_JUMP_EVENTS`,
`TANAKA_MISSION_DISPLAY_EVENTS`) is exported beside the getter. These still use
the old pattern: `AchievementsList`, `StatsSection`, `CombatPanel`,
`InspectionPanel`, `PirateEncounterPanel`, `InfoBrokerPanel`,
`MissionBoardPanel`, `SystemPanel`, `RepairPanel`, `StationPeople`,
`TradePanel`.

Possible fix: for each, export the getter's event list beside the getter and
subscribe with `useGameEvents`. Add a refresh test per event first, as
`tests/unit/use-jump-validation-refresh.test.jsx` does.

Found during the F-12 architecture fix (2026-12-06 report) on 2026-12-12.

## UI components import NPC definitions directly

`src/features` imports `@game/data/npc-data` in three places, outside the
facade. The F-17 fix routed star data and "which NPCs are here" through
`useStarData` and the facade, and lint now blocks `@game/data/star-data` and
`@game/game-npcs` in the UI, but NPC definitions were out of its scope.
Possible fix: expose the needed NPC lookups on the facade or a hook, then add
`@game/data/npc-data` to `GAME_DATA_IN_UI` in `eslint.config.mjs`.

Found during the F-17 architecture fix (2026-12-06 report) on 2026-12-12.

## A failed save write is not retried on page close

The debounced save timer in `src/game/state/managers/save-load.js` (around
:89-91) clears `_isDirty` before the write runs. If the write fails, the player
sees SAVE_FAILED, but the `pagehide` flush finds nothing dirty and does not
retry, so the last change before closing the tab is lost unless another change
follows.

Found during the agentic architecture review on 2026-12-12.

## A quest upgrade reward the player already owns is silently lost

`QuestManager._applyRewards` (`src/game/state/managers/quest-manager.js:225-227`)
ignores the `{success:false}` that `addShipUpgrade` returns
(`src/game/state/managers/ship.js:193-195`), and the claim is still recorded. A
player who already bought `advanced_sensors` or `range_extender` gets nothing
for that reward, with no notice.

Found during the agentic architecture review on 2026-12-12.

## Danger panels show silent fallbacks for missing ship values

`DistressCallPanel.jsx:155-195` shows `fuel ?? 100`, `lifeSupport ?? 100`,
`credits ?? 0` and `karma ?? 0`, and rounds `lifeSupport` in JSX (:170).
`CombatPanel.jsx:188` and `MechanicalFailurePanel.jsx:120` use `hull ?? 100`.
CLAUDE.md says not to add a silent fallback where a type exposes a possible
null; a missing value would show as full.

Found during the agentic architecture review on 2026-12-12.

## Refuel discount tests always skip

`tests/integration/service-panel-discounts.integration.test.jsx:45-52,120-130`
returns early when no refuel NPC exists. No NPC in `npc-data.js` has
`discountService: 'refuel'`, so these cases always pass without asserting
(the repair cases are covered by "Service-panel repair discount test never
checks anything" above).

Found during the agentic architecture review on 2026-12-12.

## FINANCE_CHANGED hands subscribers the live pendingFavor

`emitFinanceChanged` (`src/game/state/managers/debt.js:655-658`) copies the
finance slice one level deep, so the payload's `pendingFavor` is the live
object. Event payloads bypass `readOnlyView`; no UI mutates it today.

Found during the agentic architecture review on 2026-12-12.

## Give every `{Callback}` prop its real signature

`src/globals.d.ts` types callback props with a bivariant `unknown` alias,
so a callback's arguments are never checked. 43 `{Callback}` annotations
in 31 files would each take a real signature such as
`{(isNewGame: boolean) => void}`, which the repo already uses elsewhere
(`SystemPanel.jsx:382`).

Found during pushback on the rules-into-code design, 2026-12-13.

## Finance shows several identical payment buttons when the debt is small

With ₡4,373 owed, Finance → Make Payment showed "Pay ₡1,000", "Pay ₡4,373",
"Pay ₡4,373" and "Pay All (₡4,373)". Each tier in
`COLE_DEBT_CONFIG.PAYMENT_TIERS` is clamped to the debt
(`src/features/finance/FinancePanel.jsx:182`), so every tier above the debt
renders as a copy of Pay All.

Possible fix: render only the tiers below the remaining debt and let Pay All
cover the rest.

Found during UAT of `ovid/uat` on 2026-12-14.

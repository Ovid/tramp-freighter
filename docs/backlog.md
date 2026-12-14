# Backlog

> **Credit scale.** On 2026-12-03 every credit amount in the game was
> multiplied by 10 (`docs/plans/2026-12-03-credit-scale-x10-design.md`).
> Amounts in entries written before then are on the old scale: read ₡1,000
> as ₡10,000 today. They are left as recorded because several are worked
> examples, such as rounding cases, that only hold at the old values.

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

## Dev admin Distress button still hand-builds a call

The Pirate, Inspection and Mechanical Failure buttons in
`src/features/dev-admin/DevAdminPanel.jsx` now ask
`EncounterTriggerManager.buildEncounter`, the generator jumps use. When
`checkDistressCall()` misses, the Distress button still builds its own call
(id `distress_dev_${Date.now()}` and a shorter description than
`src/game/state/managers/distress.js` gives), so that one shape can drift.

Possible fix: let the generator build a distress call on demand, as it now
does for a forced mechanical failure.

Found while validating the dev admin payload fix on `ovid/backlog`, 2026-12-14.

## Narrative choices have no error handling

`NarrativeEventPanel.jsx` `handleChoice` has no try/catch. A throw while applying
effects leaves the panel open and the event not marked fired, and the effects
partly applied.

Found during rethink on the F-4 architecture fix (2026-11-27 report).

## Paid rumors can name the station the player is docked at

The dock rumor no longer names the current station (`dock_generic_rumor` in
`src/game/data/narrative-events.js`). The paid info-broker rumor
(`src/game/game-information-broker.js`, ~lines 180-229) filters only by
`isWormholeConnected`, so its event hint and its best-price hint can still
point at the system the player is in.

Possible fix: leave the current system out of the broker's candidates too.

Found during UAT on 2026-11-29; narrowed on 2026-12-14.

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

## No restricted-cargo warning for jumps to safe systems

The Jump Warning now lists hold cargo customs would seize at the destination,
the Cargo Manifest flags illegal and locally restricted goods, and contraband
job cards say the cargo is illegal. But `SystemPanel.jsx` (~lines 143-150)
opens the Jump Warning only for contested and dangerous destinations, so a
jump into a safe or core system with restricted cargo (electronics or parts
into Sol, any illegal job cargo) still gets no warning. Hidden-compartment
cargo is not listed either.

Possible fix: open the warning, or a lighter notice, for any jump whose hold
holds cargo restricted at the destination. This changes the jump flow.

Found during UAT on 2026-11-30; narrowed on 2026-12-14.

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

Tanaka's stage 1 and 2 greetings and Vasquez's introduction no longer repeat
once the beat is done. Similar lines remain in
`src/game/data/dialogue/tanaka-dialogue.js`: after the stage 4 claim, with stage
5 already met, she still says "You delivered the message. Thank you." (~lines
49-53), and stage 3's line (~57) reads the same before and after its claim.
Vasquez's karma "first impression" text is still appended to the "Welcome back"
line below Warm (`captain-vasquez.js` ~99-102).

Found during UAT on 2026-11-30; narrowed on 2026-12-14.

## Service managers still take the discount from the UI

Dedup finding I7 moved the best-NPC-discount lookup into
`NPCManager.getBestServiceDiscount`, but `RepairManager`, the info-broker
methods and `RefuelManager.refuel` still accept a `discount` argument and
trust it. Removing the parameter so the managers look it up themselves
changes many method signatures, hooks and tests.

Found while fixing dedup finding I7 on 2026-11-30.

## NPC dialogue shows raw asterisks

`DialoguePanel.jsx` now keeps the lender reminders' paragraph breaks
(`white-space: pre-line`), but `*About that loan...*` and stage directions
such as `*wipes hands on coveralls*` still print their asterisks. Either
render `*...*` as emphasis or drop the markup from the dialogue text; both
change every dialogue file that uses it.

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

## Inspection panel works out the hidden-cargo ship effect itself

The discovery formula now lives once (`hiddenCargoDiscoveryChance` in
`src/game/utils/danger-utils.js`), and `calculateInspectionAnalysis` requires
its multiplier. But `InspectionPanel.jsx` (~line 95) still derives the
`hiddenCargoDiscovery` ship effect from quirks and upgrades on its own,
separately from the inspection manager.

Possible fix: have the inspection manager own the chance (for example
`getHiddenCargoDiscoveryChance(systemId)`) and have the panel read it through
the game facade, the way the combat panel reads `getCombatOdds`.

Found during agentic review of the `ovid/effects` branch; narrowed on 2026-12-14.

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

## Some failed-job costs are still left out of encounter previews

Inspection and Dump Cargo previews and the Encounter Outcome now show each
failed job's faction reputation loss. Still left out:

- `failMission` (`src/game/state/managers/mission.js`) also applies
  `penalties.failure.rep`, `.karma` and `applyColeFavorFailure`. No generated
  job has the first two today, but a Cole courier favor costs Cole reputation
  (and heat if mandatory), and neither the preview nor the outcome says so.
- Return fire and a hull breach (`cargoLoss: true`) also fail jobs, but their
  previews have no "Jobs failed" line; only the outcome lists them.

Found during UAT of `ovid/backlog` on 2026-12-03; narrowed on 2026-12-14.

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

A flat "+15%" no longer fits the threat model: only a failed
counter-proposal escalates, raising the crew one tier, and the tier's
`THREAT_STRENGTH` sets the odds (10 points per step, nothing against a
Dangerous crew). Decide the rule (escalate per choice, or fix the text)
before changing either.

First found while fixing dedup finding I9 on 2026-11-30; found again during
rethink of the customs/pirate reputation balance, 2026-12-03.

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

## Interest charges at most one period per tick

`applyInterest` in `src/game/state/managers/debt.js` (~lines 115-138) charges
one period no matter how many days have passed since `lastInterestDay`, and
then sets `lastInterestDay = daysElapsed`, so a time skip longer than
`INTEREST_PERIOD_DAYS` (30) drops the extra periods. This may be intended.

Found during agentic-architecture review on 2026-12-06.

## Gaps left in reward-name validation and outcome pre-checks

Saved jobs' reward names are now checked on load, and `OutcomeManager.apply`
checks faction names, the fuel minimum and a Cole favor's deadline before its
first write (`assertAppliable` in `src/game/state/managers/outcome.js`). Gaps:

- A pending Cole favor's `mission.rewards` is not name-checked on load
  (`isValidFavorMission` in `state-validators.js`).
- The favor check runs before `applyCosts`; a `costs.days` tick can change
  `pendingFavor` between the check and `resolveColeFavor`.
- Other throwing writes (`updateCredits` with a negative total, `updateCargo`)
  are not pre-checked.

Only bad content reaches these today.

Found during the F-6 architecture fix (2026-12-06 report); narrowed on 2026-12-14.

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

## A quest upgrade reward the player already owns is silently lost

`QuestManager._applyRewards` (`src/game/state/managers/quest-manager.js:225-227`)
ignores the `{success:false}` that `addShipUpgrade` returns
(`src/game/state/managers/ship.js:193-195`), and the claim is still recorded. A
player who already bought `advanced_sensors` or `range_extender` gets nothing
for that reward, with no notice.

Found during the agentic architecture review on 2026-12-12.

## Refuel and info-broker discount tests always skip

`tests/integration/service-panel-discounts.integration.test.jsx` returns early
when no matching NPC is found. No NPC in `npc-data.js` has
`discountService: 'refuel'`, and the only intel NPC is at Sirius (7), not the
system the test searches, so the refuel cases and both InfoBroker "when
available" cases pass without asserting. The file also still calls
`game.setNPCReputation`, which does not exist; the calls are dead only because
the early return comes first.

Possible fix: add a refuel-discount NPC or delete the refuel cases; point the
info-broker cases at Sirius with a rep setter that exists.

Found during the agentic architecture review on 2026-12-12; widened on 2026-12-14.

## Give every `{Callback}` prop its real signature

`src/globals.d.ts` types callback props with a bivariant `unknown` alias,
so a callback's arguments are never checked. 43 `{Callback}` annotations
in 31 files would each take a real signature such as
`{(isNewGame: boolean) => void}`, which the repo already uses elsewhere
(`SystemPanel.jsx:382`).

Found during pushback on the rules-into-code design, 2026-12-13.

## The save still stores a dialogue it throws away

`addStateDefaults` replaces `state.dialogue` on every load, and
`findStructureProblem` no longer checks its shape, but the save still writes
the dialogue. Consider not saving `dialogue` at all (and dropping the now
inert `[null, 'dialogue']` entry in the pre-v4 migration's
`PRE_V4_EMPTY_SECTIONS`).

Found while validating the stale-dialogue fix on `ovid/backlog`, 2026-12-14.

## A job lost with its cargo is reported twice

When an encounter takes a job's cargo, the Outcome panel lists "Job failed:
<title> (its cargo is gone)" (`src/hooks/encounter-outcome-display.js`), and
since commit d337f7ba the next dock shows a Job Failed notice for the same
job (`failMissionsDueToCargoLoss` in `src/game/state/managers/mission.js`,
rendered by `src/features/station/StationMenu.jsx`). The dock notice adds
which station's job board the failure closed, which the Outcome panel
doesn't say. A missed deadline is reported only at the dock, so it isn't
repeated.

Possible fix: name the closed board in the Outcome panel and drop the dock
notice for cargo-loss failures, or keep both if the reminder is wanted.

Found while validating the cargo-loss notice fix on `ovid/backlog`,
2026-12-14.

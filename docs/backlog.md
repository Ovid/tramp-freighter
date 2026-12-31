# Backlog

> **Credit scale.** On 2026-12-03 every credit amount in the game was
> multiplied by 10 (`docs/plans/2026-12-03-credit-scale-x10-design.md`).
> Amounts in entries written before then are on the old scale: read ₡1,000
> as ₡10,000 today. They are left as recorded because several are worked
> examples, such as rounding cases, that only hold at the old values.

## A narrative event that crashes its panel crashes it again after Reload

Found while fixing architecture flaw F-23 (2026-12-18). The current narrative
lives in the game (`EventEngineManager`, `pending` in the save), and the only
way to leave it is `resolveNarrativeChoice`. If `NarrativeEventPanel` throws
while rendering, its error boundary (`src/App.jsx`) can offer only Reload,
and the reload loads the same pending event. The player can still undock, dock,
trade, and be paid for jobs, but no later story scene ever shows.

Possible fix: a coordinator method that drops the current narrative without
a choice (marking it fired so it doesn't come back), then give the narrative
boundary a Close that calls it.

## Economic events: at most one new event per type per day

In `EconomicEventsSystem.updateEvents` (`src/game/game-events.js`), the
`break` after `activeEvents.push(newEvent)` exits the inner loop over
systems, not just the current system. So each event type starts at most one
new event per day, and systems earlier in `starData` (low ids) always get
the first roll. The design (`docs/specs/dynamic-economy/design.md`) says
"Only one event per system at a time" and "5% per day per eligible system",
so this probably isn't what was intended. Systems late in the list rarely
get events.

Possible fix: loop over systems on the outside and event types on the
inside, so the `break` means one event per system. Check the effect on
event frequency before changing it, because more events will fire.

Update 2026-12-25: more events also make the game faster. Their daily chances were cut to bring the event-chasing bot to its target pace, so run `make balance` after this fix and lower the chances again if it pays off too soon.

Found during pushback on `docs/plans/2026-11-25-navigation-sphere-plan.md`.

## Economic events: the daily chance is rolled once per jump

`TimeManager.updateTime` (`src/game/state/managers/time.js`) rolls for new events once per call, and a jump or a delay advances several days in one call. The code calls the number a "Daily chance per eligible system" and says to call `updateEvents` "once a day". So a captain on short hops sees more events per day than one on long jumps. At the chances set on 2026-12-25, daily rolls give about 193 mining strikes in 300 days, and a roll every 4 days gives about 50.

Possible fix: roll each day from `oldDays + 1` to `newDays`. The present chances were tuned with one roll per jump, so lower them with `make balance` afterwards. Do it together with the entry above, so the retune happens once.

**Question:** is one roll per jump what's wanted? If so, only the two comments need correcting.

Found during the review of `ovid/uat` on 2026-12-25 (`df5da7bc` in `paad/code-reviews/backlog.md`).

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

## Market Data is a free live price feed

`recalculatePricesForKnownSystems` (src/game/state/managers/trading.js)
refreshes every known system's prices daily, so Info Broker → Market Data is a
free live feed. It undercuts the System Intelligence purchase, and Zara Osman
still says that prices more than 30 days old are "history"
(`dialogue.osman_luyten.market_intel`). Separately, Market Data showed Sol electronics
at 81 while Sol's Trade panel showed 18–23 (electronics is restricted at Sol).
Unverified cause.

Update 2026-12-25: the tab used to call these prices "33 days old". It now says that they are today's and how long ago the player visited.

**Before fixing this:** the chaser, one of the `make balance` bots, stands for a player who reads events' live prices here, and the event chances were tuned to it. Taking the feed away takes away what it knows of events: with prices frozen at the last visit, its median payoff went from day 132 to 178, against a band of 130–150. `make all` doesn't run `make balance`, so run it after the fix, and reconsider the event chances and the chaser's band.

Found during UAT on 2026-11-30.

## Tanaka hints don't say what they need

`dock_barnards_pre_tanaka` says "visit more systems" without the number (10),
and nothing on screen counts visited systems. Nothing says the goods donated
to Tanaka are unpaid.

Found during UAT on 2026-11-30.

More: during the 7-day supply cooldown the option is silently missing; her low-trust line only hints at the wait. At trust 100
the donation still takes 5 goods and gives nothing, with no warning. The Stage 2 and Stage 3 offers never name the reward
(₡3,000 and Advanced Sensors; ₡2,000), which appears only after accepting. Found during UAT of `ovid/improved-typing` on 2026-12-02.

Update: same on 2026-12-06 (`ovid/timeouts`). The Stage 2 reward is now ₡30,000 and Advanced Sensors (×10 economy), and it is still stated only after accepting. The choice "I brought supplies for your research." still doesn't say which goods it takes, how many, or that nothing is paid. The goods leave the hold only on the follow-up "Glad to help."

Update: partly fixed. Her low-trust line now names the goods, the amount, and the wait ("5 units of either lasts me 7 days"). Still open: the number of systems (10), that the goods are unpaid, and the Stage 2 reward, stated only after accepting. Found during UAT of `ovid/architecture` on 2026-12-30.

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

Update 2026-12-21: re-measured on `329e865a` across every wormhole edge and
day of the 30-day cycle, with no events or saturation. The median per-jump move
is 8% (p90 16%), the median best neighbour spread is ₡31, and 13% of trades
planned on known prices lose on arrival. That is not a coin flip, so the
figures above were one session's tail. Events and saturation, not measured
here, may still push it there. The economy balance spec
(`docs/superpowers/specs/2026-12-21-economy-balance-design.md`) keeps
`TEMPORAL_AMPLITUDE` out of its widening knobs and may lower it.

## Hidden-compartment cargo is missing from the jump warnings

The system panel and the Jump Warning list the hold cargo customs would seize
at the destination. Neither lists cargo in the hidden compartment, which an
inspection can also find and confiscate.

Found during UAT on 2026-11-30; narrowed on 2026-12-14 and 2026-12-17.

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
them from the call's type and hard-coded the old fallbacks as text. Either
generate the details, seeded per encounter, or remove the rows from the panel.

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

## Typecheck `tests/`

`jsconfig.json` includes only `src`. Adding `tests/` under the current
settings gave 12,246 errors in 569 of 645 files on 2026-12-03. With
`noImplicitAny` and `strictNullChecks` off for tests there were still 1,722,
mostly TS2345 and TS2339.

Found during `docs/plans/2026-12-03-linting-design.md`.

## Some failed-job costs are still left out of encounter previews

Previews and the Encounter Outcome now show each failed job's faction loss and
a Cole favor's Cole reputation and heat. `failMission`
(`src/game/state/managers/mission.js`) also applies `penalties.failure.rep`
(NPC reputation) and `penalties.failure.karma`, which `failedJobPreview` and
`formatFailedJob` don't show. No generated job carries either today, so this
matters only once one does.

Found during UAT of `ovid/backlog` on 2026-12-03; narrowed on 2026-12-14.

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

## A quest upgrade reward the player already owns is silently lost

`QuestManager._applyRewards` (`src/game/state/managers/quest-manager.js`)
ignores the `{success:false}` that `addShipUpgrade` returns
(`src/game/state/managers/ship.js`), and the claim is still recorded. A
player who already bought `advanced_sensors` or `range_extender` gets nothing
for that reward, with no notice.

Found during the agentic architecture review on 2026-12-12.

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

## Renaming or removing a faction or NPC stops old saves loading

`isValidMissions` (`src/game/state/save-structure.js`) rejects a save if
any active or board job has a reward naming a faction not in
`FACTION_CONFIG.FACTIONS` or an NPC id not in `ALL_NPCS`
(`hasKnownRewardNames`). The check is deliberate: completing such a job
throws, leaving it stuck active. Normal play can't trigger it. But if a
faction or NPC is renamed or removed, every save holding a job that names it
fails to load with "Save data failed structure validation", with no way to
continue the game. Board jobs are the harsher case: the board regenerates
daily, so they could be dropped on load instead.

Possible fix: whoever renames or removes a faction or NPC writes a save
migration for job rewards. Optionally, drop board jobs with unknown reward
names in `addStateDefaults` instead of rejecting the save.

Found during the agentic code review of `ovid/backlog`, 2026-12-15.

## UI tests time out under `make all` coverage load

On 2026-12-13 (`ovid/rules-into-code-impl`, at the `advanceQuest` gate
commit) one `make all` run failed six tests on the 5000 ms default timeout:
`app-endgame-flow.integration.test.jsx`, two in
`app-load-game.integration.test.jsx`, `hud-condition-updates.property.test.jsx`
and two in `info-broker-panel-delegation.property.test.jsx`. All six pass when
run alone, and the next `make all` with no code change passed. The change
under test did not touch them.

One cause, measured on 2026-12-23: `ByRole` queries on a full `<App>` compute
styles for the whole page, and took 94-99% of the time in the slow tests of
`app-load-game` and `docked-star-map`. Both now find buttons with
`getByText(name, { selector: 'button' })`, and their slowest test under coverage
went from 4.5 s to 0.2 s and from 21 s to 0.2 s. `overlay-crash-recovery`,
`tutorial`, and `app-endgame-flow` were changed the same way.

A second cause: properties over `fc.constant(...)` replay one identical case 100
times. `app-view-modes` did, and now runs each case once. Several other files
still do, `info-broker-panel-delegation` and `trade-panel-delegation` among them
(`grep -rn "roperty(fc.constant(" tests`). Give each a real input to vary, or
make it an ordinary test.

Where a label sits in a `<span>` inside its button, use `selector: 'button *'`.
`selector: 'button'` never matches it, so a check that the button is absent
would always pass.

Found while executing `docs/plans/2026-12-13-rules-into-code.md`.

## The event bus skips a subscriber when one unsubscribes mid-dispatch

`EventSystemManager.emit` (`src/game/state/managers/event-system.js`) runs
`forEach` over the live subscriber array, and `unsubscribe` removes with
`splice`. A subscriber that unsubscribes itself, or an earlier one, during
dispatch makes the next subscriber be skipped for that emit. Every current
unsubscribe is in an effect cleanup, so nothing triggers it today.

Found during the 2026-12-18 architecture review.

## A failed load re-runs the time trigger on the previous state

When an emit throws during `restoreState` (`game-coordinator.js` ~839-841),
the previous state is put back and re-emitted, `TIME_CHANGED` included. That
runs the time trigger again on the previous state, after the incoming
state's trigger may already have started an event and marked the save dirty.

Found during the 2026-12-18 architecture review.

## A save requested before a game exists is dropped silently

`SaveLoadManager._forceSave` returns false without a log when there is no game
state, so a dirty flag set before a game exists is dropped silently (probably
harmless).

Found during the 2026-12-18 architecture review.

## Guards for a missing finance record no longer guard anything

Every loaded save has `player.finance` since `addStateDefaults` fills it in
(F-22), and `PlayerState.finance` is required. Several reads still treat it
as optional: `if (player.finance)` in the coordinator's resync,
`state.player.finance || null` in `event-state-map.js`, the null check in
`FinancePanel.jsx`, and `finance?.pendingFavor` in `outcome.js` and
`narrative-events.js`. They are harmless, but they suggest the record can be
missing. Remove them, along with any test that deletes `finance` from a live
game to reach them (e.g. `cole-favor-offer.test.js:28`).

Found during the 2026-12-18 fix-architecture session (F-22).

## Screens still fall back to 0 for a cargo stack with no price

The loader renames `purchasePrice` to `buyPrice`, and since F-21 the cargo
writers refuse a stack without a numeric price, so no stack can lack one.
TradePanel, CargoStoragePicker and the dev panel still show a missing price
as 0. Remove the fallbacks; their tests were deleted in F-21.

Found during the 2026-12-18 fix-architecture session (F-21).

## Nothing steers code outside managers to the right warning call

F-20 made `BaseManager.warn` always print and `log` dev-only, but outside
managers a `console.warn` can still sit where `devWarn` would do, or the
reverse (ADR 0004's consequence). A lint rule or a short list in ADR 0004 of
which modules may call `console.warn` directly would close it.

Found during the 2026-12-18 fix-architecture session (F-20).

## Narrative choices preview their full cost, not what they would take

Found while fixing architecture flaw F-1 (2026-12-19). A narrative choice's
effects go through `OutcomeManager.apply`, which takes no more fuel,
condition or credits than the player has, but `NarrativeEventPanel` labels
the choice with `formatChoiceCosts(choice.effects?.costs)`
(`src/features/narrative/narrativeUtils.js`), the full cost. Nothing gates a
narrative choice on what it costs.

Possible fix: pass the costs through `game.previewTakenCosts` before
formatting, as the encounter panels now do, and subscribe the panel to
`TAKEN_COSTS_EVENTS`.

## Unreadable browser storage shows no load error on the title screen

Found while checking options for architecture flaw F-5 (2026-12-20). If
`localStorage.getItem` itself throws, `loadGame` in
`src/game/state/save-load.js` returns null and `hasSavedGame` catches the
error and returns false. `SaveLoadManager.loadGame` then calls
`_failLoad(null)`, the "no save" path, so the title screen shows no error
and no Continue. A save the player can't reach looks the same as having no
save. Not reproduced in a browser.

Possible fix: let the storage read report "unreadable" separately from
"absent", and fail the load with `SAVE_UNREADABLE` in that case.

## UI copies of the ship-condition warning and the intel recency rules

Found while checking options for architecture flaw F-4 (2026-12-20). `CombatPanel.jsx` and `MechanicalFailurePanel.jsx` compare against `SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS` themselves, which copies the ship manager's warning checks (`checkConditionWarnings` in `managers/ship.js`). `infoBrokerUtils.js` sorts by `lastVisit > INTELLIGENCE_CONFIG.RECENT_THRESHOLD`, mirroring the price tier in `game-information-broker.js`. Both are display-only, so they are weaker cases than F-4's.

Possible fix: expose the ship manager's warning check and the broker's recency tier as game methods, and have the panels call them.

## The encounter Outcome panel doesn't list cargo gained

After "Salvage the Wreck" the Outcome panel's Consequences show the day,
karma and faction changes, but not the parts stowed, the reward the Distress
Call preview advertised as "Salvaged Cargo: 2 parts". The player sees the
gain only in the HUD's cargo count, or in a toast when part of it didn't fit
("Could only fit 1 of 2 units."). `OutcomePanel.jsx` (~line 45) reads
`resourceChanges`, `karmaChanges` and `reputationChanges`, and
`formatResourceChange` (~line 327) words cargo only as a percentage lost;
nothing reads the `rewards.cargo` stacks `resolveDistressLoot`
(`managers/distress.js:197`) returns. Same on `main`.

Possible fix: have the outcome carry the units actually stowed per good, and
list them under Ship & Resources with a new key in every catalog.

Found during UAT of `ovid/architecture` on 2026-12-20.

## Job board ids are not guaranteed unique

Found while choosing a fix for an architecture flaw (2026-12-20). Board ids are
`cargo_run_<day>_<n>` and `passenger_<day>_<n>`, with `n` drawn from
`ID_SUFFIX_RANGE` (10,000) and no dedup step (`mission-generator.js:195, 303`;
`constants.js:507`). Two same-type jobs on one board collide about once in
10,000 pairs. On a collision, the panel's `key={mission.id}` repeats and
accepting either job removes both from the board (`mission.js:180`).

Possible fix: redraw the suffix while it matches an id already on the board.

## Quest and favor actions reached from dialogue have no dock gate of their own

Found while fixing architecture flaw F-6 (2026-12-20). Station business now
refuses unless the ship is docked (`game.nav.notDocked`, gated in
`GameCoordinator`). That covers the station panels' actions and their
checks, NPC tips, loans and cargo storage, and the conversation itself
(`startDialogue`, `selectDialogueChoice`). The actions that a conversation's
choices run besides those (`advanceQuest`, `claimStageRewards`,
`contributeSupply`, `resolveColeFavor`, `modifyColeRep`, `updateQuestData`)
and their checks (`canAdvanceQuest`, `canContributeSupply`,
`canOfferColeFavor`) are still public coordinator methods with no gate. They
are safe today only because the conversation is. Some may also run away from
a station, such as quest progress on arrival, so each needs checking before
it is gated.

## `pavonis-run`'s "confirm leaves saving to the game" test cannot fail

Found while fixing architecture flaw F-23 (2026-12-20). The test
(`tests/unit/pavonis-run.test.jsx`) expects `markDirty` not to be called
after "YES, I'M READY". `PavonisRun.jsx` never reaches the game (it doesn't
call `useGame`), so the spy can't be called whatever the component does. It
was just as empty under the old `GameContext` mock. The fix session kept it
unchanged because its assertions were frozen as a safety net.

Possible fix: assert something the confirm can actually get wrong, such as
the save's `pavonisRun`/victory state being unchanged after confirm, or
delete the test and keep the comment's point in `markVictory`'s tests.

## Jump tests that skip the jump: `window.StarmapBridge` doesn't exist

Found while fixing architecture flaw F-23 (2026-12-20). `tests/integration/panel-animation-hide.integration.test.jsx` (around `:88`) and `tests/integration/quick-access-buttons.integration.test.jsx` (around `:325-339`) select a star through `window.StarmapBridge?.selectStarById`, which nothing in `src` defines. They then click "Jump to System" only `if (jumpBtn)`, so no jump happens and the assertions inside never run. These tests pass without testing anything.

Possible fix: select the star through the real connected-system button in the Routes panel (or the starmap context's `selectStarById`), drop the `if`, and hold the jump with `game.setJumpAnimator` so the in-animation checks run.

## A held-back encounter is revealed even if it has closed

Found while fixing architecture flaw F-23 (2026-12-20). An encounter that opens during a jump sets `revealPendingRef` (`src/hooks/useEncounterOrchestration.js:201`), and the jump's near-end or end calls `reveal()` (`:92-97`), which switches the view to `ENCOUNTER` without checking `game.getOpenEncounter()`. If the encounter closed in between, the player gets an empty encounter view and the system panel hides. No known player path closes an encounter mid-jump (`abandonEncounter` is called only from the encounter screen, `:118` and `:193`), but a test that abandons one mid-jump reaches it.

Possible fix: in `reveal()`, switch to `ENCOUNTER` only if `game.getOpenEncounter()` is non-null; otherwise just clear the flag.

## Starting routes already guaranteed big profits before regions

Found during the cultural regions rethink (2026-12-21). At f3d69cd5 (pre-regions) the worst-case margin was already positive on Sol→Barnard's electronics (+101/unit, about +4,100 a 50-unit trip after fuel, docking and lien), Sol→Alpha Centauri electronics (+69) and medicine (+20), and Sol→Barnard's medicine (+45). Electronics is restricted in the safe zone, so customs risk is the only counterweight. Not caused by regions; decide whether it is intended.

## The economy is easy for a captain who knows the prices

Found while refitting the balance bands for cultural regions (2026-12-22; see `docs/balance-log.md`, entry of that date). The bands measure how well the bots find good routes as much as they measure the economy. With every station's prices known from day 0 and regions off, the mixed bot pays off at a median of day 167 and the trader at 192. The old mixed band was 215–245. Regions take that down to 123 / 131. Most of the money runs Barnard's Star ↔ 70 Ophiuchi, one jump from Sol: electronics to the frontier comes from the tech gradient, not regions. The spec aimed for 120–150 days for a skilled captain and called the as-built bands measurements, not targets. So decide what payoff pace is intended, then measure against a bot that knows the prices, which no exploration fix can move.

Possible fix: add the full-knowledge bot to `make balance` as the measuring stick. Then tune the pre-regions levers (tech gradient strength, Cole's interest, jump costs) toward the intended pace. Related: "Starting routes already guaranteed big profits before regions" above.

Update 2026-12-24: the same holds for a new player who doesn't know the prices. A black-box UAT run of `ovid/uat` (`uat/2026-12-24-uat-new-player-notes.md`) went from ₡5,000 to ₡68,791 plus a ₡60,000 upgrade by day 37, cleared the debt on day 75, and retired on day 239 with ₡352,859 left. It needed only paid price data and economic events: electronics at ₡836 in a festival, tritium at ₡902 in a strike, and medicine at ₡843 in an outbreak, each bought one jump away for ₡66-437. "Sell All" pays the spike price for every unit of a full hold. The one plan that failed was a 10-day jump to a festival that ended on the way.

Update 2026-12-25: the pace is decided: about day 170 for the trader and 130–150 for a captain who chases events. `make balance` checks both, with a new event-chasing bot, the chaser. The chance of each event was halved (medical emergencies cut to a third), which takes the chaser from day 103 to 132 (`docs/balance-log.md`, entry of that date). Each type starts at most one event per roll, so mining strikes fell only by about a quarter, and medical emergencies and festivals by about half. The cut is mostly near Sol; some far stations now get more events. Still open:

- **Question:** what pace should the mixed bot have? It trades and takes jobs, and pays off at 171, with a band fitted to that measurement. The spec (`docs/superpowers/specs/2026-12-21-economy-balance-design.md`) wants 120–150 for a skilled captain.
- A good player can beat the chaser, which looks one jump ahead and takes no jobs. The next new-player UAT run should show whether the new event rate is enough: the last one paid off on day 75.
- The medians move by 10–30 days between sets of 30 seeds. Over 120 seeds the chaser's is 147 and the trader's 181, just outside its 160–180. More seeds in `make balance` (`SEEDS`, `tests/balance/bands.js`) would make its answer steadier.
- The full-knowledge bot suggested above was not built.

## A narrative event can take a choice the player never read

Found during a rethink of encounter clicks (2026-12-23). When a narrative event opens, `useFocusTrap` focuses its first choice, so a fresh Enter picks it before the player has read the text. (An Enter still held from Jump no longer does: `first-click.js` drops its repeats.) `NarrativeEventPanel` already guards the later steps of a chain by focusing the text, but not the first. Update 2026-12-25: the double-click on Jump or Dock that this entry also described no longer makes a choice. A single click meant for the map can still make one, if the event opens just before it lands.

Possible fix: focus the text on the first step too.

## Keyboard focus is lost between the screens of an encounter

Found during the same rethink (2026-12-23). `App.jsx` moves focus only when the view mode changes. Going from the pirate screen to combat or negotiation, or from any encounter to its outcome, removes the focused button and leaves focus on the page body. A keyboard player has to tab in from the top of the page, and a screen reader doesn't announce the new screen.

Possible fix: focus the new panel's title whenever the encounter's phase changes or an outcome appears, as is done when an encounter opens.

## Selecting a star leaks a GPU material

Found during the codebase viewer rethink (2026-12-23), by reading, not measured. `selectStar` (`src/game/engine/interaction.js`) clones the star's material on every selection, and `deselectStar` puts the shared material back without disposing the clone. Each selection leaves one small material behind until the page reloads.

Possible fix: dispose the clone in `deselectStar` before restoring the original.

## ADR 0015 says the source maps publish the dev-admin panel, but they don't

Found during the same rethink (2026-12-23). Production builds drop `DevAdminPanel.jsx` and `panelPreviewData.js`, because `App.jsx` renders the panel only in development, so neither file is in the maps. The decision still stands; only the statement in its Context section is wrong.

## Father Okonkwo's tips and discount never reach the player

Found while checking the source comments (2026-12-24). He has three tips in every catalog, and the game would give them, but `father-okonkwo.js` has no `ask_tip` node, so no conversation offers one. His `discountService` is `'medical'`, and no service asks for a medical discount, so raising his reputation lowers no price.

Possible fix: add the tip choice and node the other tip-giving NPCs have, with its lines in each catalog. For the discount, either pick a service that exists or set it to null.

## An NPC's tip can be taken from another system

Found while checking the source comments (2026-12-24), and reproduced: docked at Sol, `takeTip('whisper_sirius')` gives a tip, while `requestLoan` for the same NPC refuses with `game.npc.notHere`. Players can't reach it, because tips come only through a conversation at the NPC's station.

Possible fix: check `notHereReason` in `canGetTip`, as loans, cargo storage, and free repairs do.

## A free repair of `NaN` percent destroys the hull value

Found while checking the source comments (2026-12-24), and reproduced. `applyFreeRepair` (`src/game/state/managers/repair.js`) checks that the percentage is a number from 0 to 100, but `NaN` passes all three comparisons. The repair reports success and sets the hull to `NaN`. `RepairPanel` always passes a real number, so players can't reach it.

Possible fix: refuse unless `Number.isFinite(hullDamagePercent)`.

## Escape doesn't close the dev panel preview over the danger warning

Found while checking the source comments (2026-12-24), by reading. While `DevPanelPreview` shows `DangerWarningDialog`, that dialog handles Escape itself and stops the event, and the preview gives it an `onCancel` that does nothing. Development builds only; Close Preview still works.

## Tests that can't fail, or that check a copy of the code

Found while checking the source comments (2026-12-24), by reading:

- `tests/unit/modal-dialog.test.js` tests a `showModal` function defined in the test itself, not the game's `Modal`.
- `tests/property/css-animations-preserved.property.test.jsx`: three of its five tests check class names on a `div` the test creates.
- `tests/unit/narrative-event-cooldown.test.js`: the global cooldown test asserts only `if (result)`.
- `tests/property/repair-panel-delegation*`: the two places marked `XXX` never check the re-render.
- `tests/integration/state-ownership-safety-net.integration.test.js` mocks `Math.random` so that two games start the same, but only `scene.js` calls it, so the mock does nothing.
- `createTestGameState` in `tests/property/inspection-probability-scaling.property.test.js` and `inspection-outcomes.property.test.js` ends with `...overrides`, which replaces the merged `ship` and `player` with the bare override, so the defaults above it are lost.

Update 2026-12-31: every test file has now been graded. `paad/test-roadmap/test-suite-analysis.md` lists 213 weak tests, these included, and `paad/test-roadmap/test-roadmap.md` plans the fixes. Narrow this entry as its phases land.

More turned up when every inline comment in `tests/` was checked against the code. Each is marked `XXX` at the spot, with the reason: `grep -rn XXX tests` lists them. Fix the test and remove its `XXX` together. The one that hides the most:

- `tests/unit/dialogue-faction-karma-integration.test.js`: Whisper's outlaw option is never checked.

Not marked, but also weak:

- `tests/unit/station-mobile-layering.test.js`: "below sub-panels" checks only that a z-index exists.
- `tests/unit/tanaka-supply-runs.test.js`: "never names" skips the lines for middling reputation.

## Wei Chen's story can pay its reputation twice

Found while checking the source comments (2026-12-24), by reading. The two ways through Wei Chen's story (`backstory_2` and `bad_deal`) share `AFTER_THE_STORY_CHOICES`, and the comment there said sharing the texts meant each choice's +2 reputation was paid once. The claim key in `game-dialogue.js` includes the node as well as the text, so each way pays separately.

Possible fix: decide whether that is intended. If not, end both ways on one shared node.

## Closing the cargo picker moves focus to the close button

Found while checking the source comments (2026-12-24), by reading. `DialoguePanel` turns its focus trap off while the picker is open. Turning it back on focuses the panel's first control, the x button, instead of the choice that opened the picker, so a keyboard player's next Enter ends the conversation.

Possible fix: leave the panel's trap on. `useFocusTrap` already lets only the top trap handle Tab.

## Two encounter panels can sit under other panels

Found while checking the source comments (2026-12-24), from the CSS, not seen in a browser. `CombatPanel.module.css` and `MechanicalFailurePanel.module.css` don't set `z-index` and `--z-fullscreen-mobile` to `--z-modal`, as the other encounter panels do. An open settings menu, or a phone's expanded HUD, would cover them.

Possible fix: add the two declarations, and add both files to `MODAL_PANELS` in `tests/unit/danger-warning-mobile-zindex.test.js`.

## Small leftovers found with the comments

Found while checking the source comments (2026-12-24):

- `scripts/lint-css-font-sizes.sh` prints old desktop sizes in its error message, such as 11px for `--font-size-small`, which is 14px.
- The phone `padding-bottom` in `PostCreditsStation.module.css` never applies: `.fullscreen-mobile.fullscreen-mobile` outranks it.
- `pavonisRunTriggerCount` in `game-coordinator.js` isn't needed: its only listener, `App.jsx`, ignores the count.

## Fleeing pirates can never cost the cargo

Two failed evasions end the encounter. At Sol a DANGEROUS crew stopped a hold with 75 tritium (about ₡50,000). Flee (40%) failed for -20% hull, and Evasive Maneuvers (40%) then failed for another -20%. The outcome panel said FAILURE, the encounter closed, and the ship docked with all 75 units. So the worst case of fleeing is -40% hull, about ₡2,000 of repairs, at every threat tier. Surrender (20% of the cargo), Fight (lose the hold), and Dump Cargo (50%) are all worse once the cargo is worth more than about ₡10,000. The preview for Evasive Maneuvers says only "FAILURE: Take hull damage (-20%)", so it doesn't say that a failure also ends the fight either.

The rule is in `resolveEvasiveManeuvers` (`src/game/state/managers/combat.js`) and `COMBAT_CONFIG.EVASIVE` (`src/game/constants/danger.js`).

Possible fix: after a failed evasion keep the player engaged, or have the pirates take their tribute. Say in the preview which of the two happens.

**Question:** should fleeing be able to cost cargo?

Found during UAT of `ovid/uat` on 2026-12-24.

## Buying a good raises its price enough to sell it back at a profit

The player bought 75 tritium at Sol for ₡511 on day 119, flew Sol → Alpha Centauri → Sol without selling it, and sold the same 75 units at Sol for ₡817 on day 125 (+60%). About +28 points of that is the player's own purchase: `updateMarketConditions` (`src/game/state/managers/trading.js`) counts 75 units bought as a shortage, 75 / `MARKET_CAPACITY` (200) lifts the price 37.5%, and `DAILY_RECOVERY_FACTOR` (0.95) leaves 28% after six days. The rest was the normal price cycle. So a full hold bought and sold back at the same station gains about 28% on a flat market, with no goods moved between systems. A bigger hold gains more.

Possible fix: cap how far the player's own purchases can lift the price, or make the purchase side fade faster than the sale side.

**Question:** is it meant that holding cargo off the market pays?

Found during UAT of `ovid/uat` on 2026-12-24.

## The HUD's Dock button undocks while docked

While the station is on screen, the HUD's Quick Access button (`src/features/hud/QuickAccessButtons.jsx`) still says "Dock", and pressing it undocks. At the Delta Pavonis colony it drops the player out of the ending into the empty star map. With the docked map open it goes back to the station, so "Dock" is right there.

Possible fix: label it "Undock" while the station is on screen, or disable it there. A trial of the label broke 17 integration tests, because the station has its own "Undock" button and tests such as `dock-paths-safety-net.integration.test.jsx` press the HUD's "Dock" while docked. So decide which is wanted before changing it.

**Question:** should it say "Undock" at a station, or be disabled there?

Found during UAT of `ovid/uat` on 2026-12-24.

## Vasquez opens a sealed letter meant for Yumi

Tanaka asks the player to take a sealed letter for Yumi to Vasquez, because Vasquez "knew my sister. They served together" and might get it to the colony (`mission_4_offer`, `src/i18n/locales/en/dialogue-tanaka.js`). Vasquez then "reads the message" and says "I knew Tanaka back then. Before her sister left" (`src/i18n/locales/en/dialogue-cole.js`), without mentioning Yumi or passing it on. It is also odd to send the letter through Vasquez when the player and Tanaka are about to fly to Yumi. Yumi never mentions it.

Possible fix: have Vasquez remember Yumi, add something to the letter, and tell the player to carry it to Delta Pavonis. Then Yumi can answer it.

Found during UAT of `ovid/uat` on 2026-12-24.

## The epilogue never says what became of Yumi

Finding Yumi is why Tanaka builds the drive, but the epilogue (`src/i18n/locales/en/story.js`) doesn't mention her. She appears only at the colony screen after the credits, without Tanaka beside her, so a player who stops at the credits never learns she is alive.

Three smaller things in the same text:

- A captain with 15 charitable acts, 5 rescues, no crimes, and civilians at 100 had karma 14 and got "Neither saint nor villain". The kinder endings need karma above 30 or 50 (`src/game/data/epilogue-data.js`).
- "The smile she'd never show" sits under a portrait of Tanaka grinning.
- "An orange sun, warmer than Sol": Delta Pavonis is slightly cooler than the Sun.

Possible fix: add a line about Yumi to the Tanaka section, and check what karma a kind captain reaches in a normal run.

**Question:** is Yumi left out on purpose, to keep the surprise for after the credits?

Found during UAT of `ovid/uat` on 2026-12-24.

## Nobody says what retiring costs until the last stage

Tanaka names the ₡150,000 only at the final preparations (day 239 in this run). The player had that much on day 113, before her field test, and nothing to spend it on or save it for. The tutorial and the Captain's Briefing don't say how to retire or what it costs either.

Possible fix: have Tanaka name the price when she first describes the jump, so it is a savings goal for the middle of the game.

Found during UAT of `ovid/uat` on 2026-12-24.

## Tanaka's Prototype stage has no play in it

The field test and the sample hunt ask for flying. The Prototype asks for clicks: accept, thank her, reopen the dialogue, collect ₡20,000. In that one visit trust went from 46 to 100 and she became Family, while her line still says "something approaching trust".

Possible fix: make the stage a flight, such as a long jump on the new drive with a fault to handle, and pay some of the trust for that.

Found during UAT of `ovid/uat` on 2026-12-24.

## Docking fees and job routes aren't shown before the player commits

- The docking fee (₡250, ₡150, or ₡50 by security level) appears only as a notice after docking, not in the system panel or the Jump Warning.
- A job to a system several jumps away says "3 hops" but not which systems, so the player has to trace the route on the turning map.

Possible fix: show the fee in the system panel, and list the route's systems on the job card.

Found during UAT of `ovid/uat` on 2026-12-24.

## Some narrative choices lead nowhere

- The rumour scene's "Where would I hear more?" closes the scene without an answer.
- At Epsilon Eridani's picket line, "Respect the picket and wait it out" passes no time and shows no result.

Possible fix: give each choice a line of reply, and show any effect it has.

Found during UAT of `ovid/uat` on 2026-12-24.

## "Sell All" pays the listed price for every unit

The price falls only after the sale (`updateMarketConditions`, `src/game/state/managers/trading.js`), so 75 tritium at ₡902 paid exactly ₡67,650. With an event price, the biggest hold always wins, and there is no reason to split a load between stations. Making an event price fall two to four times faster after a sale barely slowed the event-chasing bot (day 103 to 112–120), because it sells each load in one go.

**Question:** should a big sale lower its own price as it goes? The trade panel would then have to quote the average.

Found during UAT of `ovid/uat` on 2026-12-24.

## Bought intel and Market Data don't say that an event is behind a price

The info broker shows an event price like any other. In UAT the player flew 10 days to Alpha Centauri for electronics at ₡836 and found ₡229: the festival had ended. The risk is good, but the player had no way to weigh it. Only the Advanced Sensor Array shows events and their days left, and only one jump away. Nobody says that this is what Tanaka's sensor upgrade does.

Possible fix: mark a price that an event has set, without its end date, and have Tanaka say what the sensors show.

Found during UAT of `ovid/uat` on 2026-12-24.

## Money has no use once the debt is paid

The player had ₡145,000 by day 116 with nothing worth buying, and ended with ₡352,859. The ₡150,000 for retiring is only a threshold and is never spent (see "The ₡15,000 for "fuel and supplies" is never spent" above), and the epilogue doesn't mention the player's fortune.

**Question:** what should late money be for? Ideas from the run: a colony fund, a better ship, or paying for Tanaka's parts.

Found during UAT of `ovid/uat` on 2026-12-24.

## Pirates ask a rich captain for the same ₡1,500–2,500

`PIRATE_CREDIT_DEMAND_CONFIG` (`src/game/constants/danger.js`) is a fixed range, so with an empty hold and ₡80,600 aboard, pirates are no threat.

Possible fix: ask for a share of the player's credits, with the current range as the minimum.

Found during UAT of `ovid/uat` on 2026-12-24.

## Only Tanaka shows how close the next step is

Her panel has a trust bar with named stages, which UAT called the best progression in the game. Other NPCs show a tier badge and no progress, and nothing says whether a line of dialogue helped. Whisper says a better relationship opens "deeper information" but not how. Wei Chen's hint about visiting more systems is the same at 4 systems and at 9, with no sense of getting closer to the number Tanaka wants.

Possible fix: show the bar for every NPC, and give Wei Chen a second line for a captain who is nearly there.

Found during UAT of `ovid/uat` on 2026-12-24.

## The far stations have nobody to talk to

The sample hunt sends the player to six or so Dangerous stations beyond 15 LY. Each has its own picture but no NPCs, so the best stretch of exploring has no one in it.

Possible fix: one memorable person at some of them. `docs/extra-npcs.md` may have candidates.

Found during UAT of `ovid/uat` on 2026-12-24.

## The children's scene repeats word for word

`passenger_family_children` (`src/game/data/narrative-events.js`) has a 3-day cooldown and a 20% chance, and one long family trip showed it four times with the same text and the same best answer. The same goes for distress calls (see "Distress calls always show the same fallback details" above).

Possible fix: a few variants of the text, or once per trip.

Found during UAT of `ovid/uat` on 2026-12-24.

## Small interface leftovers from the new-player run

- "Jump to System" is below the fold in the system panel, and the tutorial step that names it doesn't say to scroll.
- The same authority standing reads "Good Standing" at customs and "Neutral" on the Achievements page.
- Leaving for good asks "Are you certain?" and then "Are you sure?" in nearly the same words.
- A broker's rumour names an event but not the goods it wants or how far away it is.
- "Pay All (₡5,000)" means all the player's cash, not all the debt.
- With a full hold, a debris field still offers "Load it up" and spends 2 fuel before saying nothing fits.

Found during UAT of `ovid/uat` on 2026-12-24.

## UAT hasn't covered sound, or two of its own fixes

The new-player run of 2026-12-24 didn't try the sound switches. Two fixes from that run were checked by tests only, not in the browser: the "Fare reduced for low satisfaction" line on Job Complete, and the trade triangle Vasquez recommends.

Possible fix: include them in the next UAT run.

## A toast stays in its old language after a switch

Left over from the 2026-12-21 architecture review. A toast holds text, so one already up when the player switches language keeps the old one until it fades, 2 to 3 seconds for most. It never mixes two languages.

Possible fix: have `NotificationList.jsx` draw each toast with `messageText`, and every caller of `showError`, `showSuccess`, and `showInfo` pass a key. For dialogue that means changing what the loan, storage, and Vasquez actions return, and keeping the conversation's form of address with the key. Probably not worth it for the time a toast is up.

## Faction reward numbers in local object literals in the mission generator

Found during the 2026-12-21 architecture review (out of scope). `src/game/mission-generator.js` holds faction reward and penalty amounts in local object literals (`{ traders: 2 }`, `outlaws = 3`, `{ traders: -2 }`, `{ civilians: 5 }`, `{ civilians: -3 }`). CLAUDE.md puts these in `src/game/constants/`, and the magic-number lint cannot see object properties.

## `CONDITION_WARNING` carries translated text and has no subscribers

Found during the 2026-12-21 architecture review (out of scope). `updateShipCondition` in `src/game/state/managers/ship.js` emits `CONDITION_WARNING` with `message: t('game.ship.warning.hull')` rather than a key, and nothing in `src` subscribes to it.

## A purchased rumor lives only in the panel's React state

Found during the 2026-12-21 architecture review (out of scope). `src/features/info-broker/InfoBrokerPanel.jsx` keeps the rumor the player paid for in `useState`. Closing the panel or reloading loses the text. The rumor is seeded by purchase count, so the player cannot read it again.

## `app.devAdminLabel` ships in the production locale chunk

Found during the 2026-12-21 architecture review (out of scope). The key in `src/i18n/locales/en/app.js` is used only by the dev admin button (`src/App.jsx`), which production builds strip, but the catalog entry still ships. Harmless.

## Chrome's translator can rewrite a game that is already translated

With the game in German and Chrome in English, Chrome can translate the page back to English. It turned ₡ into £ ("162 £/unit"), renamed the ship, and left amounts the game updated later in German format beside translated ones: "4.384 ₡" above "100,000 ₡", so 4,384 credits read as about four. The game kept running, and the amounts themselves were right. It happened once, after a hot reload, and not on the next two loads.

`index.html` has no opt-out, and `src/App.jsx` (around line 245) sets only `lang`. Every language but English can be hit.

Possible fix: set `document.documentElement.translate = false` beside `lang` while the language isn't English. Left on in English, it still lets a player translate the game into a language it lacks. Check that Chrome obeys it on `<html>`; if not, use `<meta name="google" content="notranslate">`.

Found during UAT of `ovid/german` on 2026-12-27.

## The phone's map settings hang slightly off the left edge in three languages

The settings popover (`.mobile-toolbar-popover` in `src/features/navigation/MobileCameraToolbar.module.css`) is placed against the toolbar, which can be narrower than the screen. The popover then runs off the left edge: by 15px in Spanish at 390px wide, 11px in Portuguese at 375px, and 1px in French at 375px. Its own padding hides nearly all of it, so at most about 2px of its content is cut.

Possible fix: place the popover against the screen, not the toolbar.

Found during the review of `ovid/german` on 2026-12-27.

## A failed escape says the hull took "-18% damage"

After a failed "Flee", the combat panel says "Hull took -18% damage during the failed escape attempt." The minus sign makes it read as a double negative. Every language does it, because `src/features/danger/CombatPanel.jsx` (around line 169) passes `-fleeContext.hullDamage` to `danger.combat.fleeFailedDamage`.

Possible fix: pass the positive number, and check that each language's sentence still reads well with it.

Found during UAT of `ovid/japanese` on 2026-12-28.

## Vite, Vitest, and jsdom are several major versions behind

Found while fixing architecture flaws (2026-12-30). `make audit` still lists
advisories that only new major versions of these development tools fix. None
are in what players download.

Possible fix: upgrade Vite with its React plugin first, then Vitest with its
coverage plugin, then jsdom, running `make all` after each. The mocks in
`tests/setup.js` and the coverage floors in `vitest.config.js` are the likeliest
to need changes.

## Recorded prices can differ from the prices charged

Prices lock when the ship arrives, but Market Data's record is calculated afresh on docking and whenever days pass. The two differ in three ways:

- An encounter takes days between arrival and docking. In the worst case found, medicine traded at 282 and Market Data said 843.
- The player trades, undocks, and docks again the same day. After buying 20 grain, it traded at 170 and Market Data said 187.
- An emergency patch passes 3 days while docked. This is rare: the patch is offered only for a system at 20% or below, to a player who can't afford the cheapest repair that would bring it to 21%.

Opening the Trade panel corrects the record. Details and steps: F2 in `paad/test-roadmap/test-roadmap-findings.md`.

Possible fix: `dock()` records the locked prices, as `recordVisitedPrices()` does, and so does the emergency patch after its days pass. Locking prices again would fix only the first way.

Found while planning the test roadmap (2026-12-31).

## A job can be accepted at a station that doesn't list it

`validateAcceptMission` (`src/game/state/managers/mission.js`) finds a job by id on a board that still holds the last station's jobs until the board panel opens. Players can't reach it. Details: F1 in `paad/test-roadmap/test-roadmap-findings.md`.

Possible fix: refuse a job whose `giverSystem` isn't the current system.

Found while planning the test roadmap (2026-12-31).

## A conversation stays open after the ship leaves the station

Only the dialogue panel ends a conversation, so through the game's own methods one started at Sol can continue at the next station. Players can't reach it. Details: F3 in `paad/test-roadmap/test-roadmap-findings.md`. Related: "An NPC's tip can be taken from another system" above.

Possible fix: end the conversation in `undock()` and `executeJump()`.

Found while planning the test roadmap (2026-12-31).

## A payment on a cleared debt excuses a new loan's first check-in

Pay off Cole, borrow again later, and the first check-in passes with nothing paid on the new loan. Decided 2026-12-31: only a payment on the present debt counts. Details: F4 in `paad/test-roadmap/test-roadmap-findings.md`.

Possible fix: while there is no debt, `checkCheckpoint` in `src/game/state/managers/debt.js` also marks past payments as counted. A loan taken the same day the debt was cleared needs the same.

Found while planning the test roadmap (2026-12-31).

## Goods sold back where they were bought count as earned and hauled

Buying and selling the same grain at Sol raises "Credits Earned" and "Cargo Hauled", and unlocks the first Trading achievement with no profit. Decided 2026-12-31: a sale in the system where the goods were bought adds to neither total. Details: F5 in `paad/test-roadmap/test-roadmap-findings.md`.

Possible fix: in `_completeSale` (`src/game/state/managers/trading.js`), add to the totals only for goods bought in another system.

Found while planning the test roadmap (2026-12-31).

## Opening the title screen in a second tab can stop the first tab from saving

The page loads the save when it opens. If a story is due, loading queues it and writes the save before the player clicks Continue, so a first tab sees another tab's write and stops saving. Decided 2026-12-31: the title screen must not write the save. Seen only with simulated storage events. Details: F6 in `paad/test-roadmap/test-roadmap-findings.md`.

Possible fix: hold the write, or the queued story, until the player continues or starts a new game, without losing the story.

Found while planning the test roadmap (2026-12-31).

## An unanswered story doesn't stop a jump

Only the story window stops the player from jumping; the game's own jump check ignores a waiting story. Decided 2026-12-31: the game should refuse the jump, but only after "A narrative event that crashes its panel crashes it again after Reload" above is fixed. Otherwise a crashed story would trap the player at that star. Details: F7 in `paad/test-roadmap/test-roadmap-findings.md`.

Possible fix: refuse in `previewJump` (`src/game/state/managers/navigation.js`), as it does for an open encounter.

Found while planning the test roadmap (2026-12-31).

## A delayed save can print an error after its test file has ended

Seen once (2026-12-31), in a coverage run with the type check, knip, and the duplicate check running beside it. Four "Save failed" messages, "localStorage is not defined", were printed and no test failed. A coverage run on its own straight afterwards was clean.

The save that `SaveLoadManager` delays fired after a jsdom test file (`*.test.jsx`) had been taken down, `localStorage` included. `tests/setup.js` can't fail a test for it, because the file's tests are over. Which file it came from is not known.

Possible fix: cancel the delayed save of every game a jsdom test makes when its file ends.

## No test checks the Refuel panel's discount row

The row shows the discount percent, the NPC, and the credits saved. With a wrong percent and a wrong saving put in, the whole test suite passes. W71 in `paad/test-roadmap/test-suite-analysis.md` says that two files cover it, but neither checks the row. Players can't see it today, because no NPC in `npc-data.js` discounts fuel.

Possible fix: check the row in `tests/unit/refuel-discount-slider-max.test.jsx`, which already simulates a 20% discount, or correct W71.

Found during the agentic review of `ovid/test-roadmap` (2026-12-31); id `3a8cb21a` in `paad/code-reviews/backlog.md`.

## The test that rumors depend on the game seed can't fail

"the broker's rumour" in `tests/unit/rolls-use-game-seed.test.js` puts one rumor per game seed in a `Set` and expects more than one. `generateRumor()` returns a new object each time, so that is always true, and a rumor that ignored the game seed would pass.

Possible fix: put `JSON.stringify(rumor)` in the `Set`.

Found during the agentic review of `ovid/test-roadmap` (2026-12-31); id `42607116` in `paad/code-reviews/backlog.md`.

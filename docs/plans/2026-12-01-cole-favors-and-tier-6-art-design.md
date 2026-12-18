# Cole Favor Jobs and Tier 6 Art: Design

Tier 6 of [`new-images.md`](../new-images.md) adds 19 images: goods and job
cargo icons, economic event scenes, and Cole's three job scenes. The Cole
scenes had nowhere to show, because Cole's favor jobs never reach the
player. `DebtManager.generateFavorMission()` builds one at a high-heat
checkpoint, but `processDebtTick` (`events.js:136`) throws the result away.

This design wires the favor jobs in as
[`2026-02-21-cole-debt-system-design.md`](2026-02-21-cole-debt-system-design.md)
intended, then places all the Tier 6 art.

## 1. Cole's favor flow

1. **Checkpoint.** `checkCheckpoint` first settles any favor still pending
   from the last checkpoint: an unanswered optional favor is declined
   through the same `DebtManager.declineFavor()` as the button (+5 heat,
   `HEAT_DECLINE_FAVOR`, and −2 Cole rep), and an unanswered mandatory one
   counts as a failed job (+15 heat, `HEAT_FAIL_MANDATORY`, and −5 Cole rep,
   `REP_FAVOR_FAIL`). Then, at the high or
   critical heat tier, **and only if no Cole job is active** (no active
   mission with `source === 'cole'`), it stores
   `finance.pendingFavor = { mission, mandatory }`, where `mission` comes
   from `generateFavorMission()` and `mandatory` is true at critical.
   Checkpoints come every 7 days at critical and favor deadlines run 14–21
   days, so without that check unpaid Cole jobs would stack up, fill all
   three job slots and leave the player no way to earn their way out.
   State is the channel; `processDebtTick` still ignores the return value.
2. **Offer.** A new `cole_favor_offer` dock narrative fires when a favor is
   pending **and the job fits**: a free job slot (3 active, Tanaka's quest
   counts) and hold space (1 for the package, 5 for the passenger). The
   destination is picked at the checkpoint, which runs before the jump
   lands, so the arrival system can be the destination; a job taken there
   would be done on the spot. The dock therefore picks a new destination
   first when the old one is this system, or is too far for the deadline.
   It shows Cole's message, the job's description and destination, and
   `art: scene/<template id>` (`cole_courier`, `cole_passenger`,
   `cole_intimidation`). Choices: "Take the job." always, and "Not this
   time." only when the favor is not mandatory. If the job never fits
   before the next checkpoint, step 1 settles it, so stalling costs exactly
   what refusing costs.

   Trigger: `priority: NARRATIVE_PRIORITY_COLE_FAVOR` (30, above
   `NARRATIVE_PRIORITY_CRITICAL` at 25), `chance: 1.0`, `once: false`,
   `cooldown: 0`. Only the highest-priority dock narrative shows on a dock,
   and at critical there may be only two or three docks before the next
   checkpoint, so the offer must not lose a dock to a first-dock scene or a
   quest beat, nor tie with a critical one.
3. **Choice effects.** New reward key `coleFavor` in `OutcomeManager.apply`:
   - `'accept'`: `acceptMission(pending.mission)` with `mandatory` copied
     onto the mission, then clear `pendingFavor`.
   - `'decline'`: `DebtManager.declineFavor()`: +5 heat, −2 Cole rep (new
     `REP_DECLINE_FAVOR`, as the reputation design asked), then clear
     `pendingFavor`.
4. **The job** is a normal mission. `acceptMission` already loads
   `sealed_package` into the hold; Cole jobs already can't be abandoned
   and give Cole rep on completion. New: a failed **mandatory** job also
   adds +15 heat.

   **One fail path.** A job fails three ways: its deadline passes
   (`checkMissionDeadlines`), its cargo is lost (`failMissionsDueToCargoLoss`),
   or pirates kidnap its passenger (`OutcomeManager`, `kidnappedPassengerId`).
   Today only the deadline path costs Cole rep, and the kidnap path calls
   `abandonMission`, which refuses an unabandonable job, so the passenger
   is "seized" but stays aboard. A new `MissionManager.failMission(mission,
   reason)` does the removal, cargo cleanup, `penalties.failure`, −5 Cole
   rep for `source === 'cole'` and +15 heat when `mandatory`. All three
   paths call it; the kidnap path stops calling `abandonMission`.
5. **Template fix.** `cole_passenger` gets a full passenger: Mr. Lisle,
   type `business`, initial satisfaction and weights, and the line "Mr.
   Cole said you'd be discreet." Without it, completing the job crashes in
   `calculatePassengerPayment`.

**Left out:** the old design's "rep penalty with all NPCs" for a failed
mandatory job. It was never built, and +15 heat with −5 Cole rep already
hurts. Add it if Cole feels toothless.

## 2. Art

### Importing the images

The 19 source PNGs are in `~/Downloads/images/` (13 in `icon/`, 6 in
`scene/`), and the same files are in `~/Downloads/tier6_goods_events_jobs.zip`.
Their paths already match the repo, so copy them as they are:

```bash
cp ~/Downloads/images/icon/*.png images/icon/
cp ~/Downloads/images/scene/*.png images/scene/
```

First add `scene/event_*` to the 768 px banner rule in
`scripts/build-portraits.sh`, then run the script (it needs `cwebp`:
`brew install webp`) to write the WebPs to `public/portraits/`. Commit both
trees, as earlier tiers did. The asset test fails until this is done, so do
it before the art code.

### Goods and job cargo icons

One component, `<GoodIcon good={id} />` in `src/features/portraits/`, maps an
id to a key: `COMMODITY_TYPES` → `icon/commodity_<id>`;
`MISSION_CARGO_TYPES` and `sealed_package` → `icon/cargo_<id>`; anything else
renders nothing. A single `.good-icon` class draws it at 32 px, inline.

It goes everywhere a good is named:

| Where | Line |
|---|---|
| Trade: Market Goods, Your Cargo, Hidden Cargo | `TradePanel.jsx:193, 321, 448` |
| Job Board cargo line and the old-style "Deliver:" line | `MissionBoardPanel.jsx:114, 124` |
| Cargo Manifest rows | `CargoManifestPanel.jsx:180` |
| Info Broker → Market Data | `InfoBrokerPanel.jsx:199` |
| Customs inspection list | `InspectionPanel.jsx:124` |
| Storage picker | `CargoStoragePicker.jsx:74` |
| Active Jobs HUD cargo line (old-save jobs only) | `ActiveMissions.jsx:89` |

### Economic event scenes

- **System Info connection row** (shown with Advanced Sensors): a 48 px
  thumbnail replaces the 📊 glyph (`SystemPanel.jsx:428`).
- **Trade panel**, while the current system has an active event: the
  banner shows `scene/event_<type>` instead of `service_trade`, with a line
  under it giving the event name, description and days left. The current
  system's event was not shown anywhere before. `build-portraits.sh` adds
  `scene/event_*` to the 768 px banner rule.

### Cole art

The three scenes show in the offer narrative. The `sealed_package` icon
goes through `GoodIcon` like any other cargo.

## 3. Saves, edge cases and tests

**Saves.** `isValidFinance` rejects any field that isn't a number unless
named, so it gets a `pendingFavor` case: `null`, or `{ mission: plain
object, mandatory: boolean }`. Old saves lack the field, which passes and
reads as "none pending". No migration. Check that the active-mission
validator accepts the new `mandatory` boolean.

**Edge cases.**
- Debt paid off with a favor pending: clear the favor. An accepted job
  stays and runs to its deadline.
- The offer is due while another narrative is open: the existing one-at-a-
  time rule shows it on a later dock.
- The package is lost (jettison, customs, pirates) or Mr. Lisle is
  kidnapped: `failMission` applies, with −5 Cole rep and the mandatory
  heat, and Mr. Lisle leaves the ship.
- `generateFavorMission` picks a destination other than the system the
  player is in at the checkpoint, from those reachable within the deadline
  less `DEADLINE_BUFFER_DAYS`. The checkpoint can fall due mid-jump, so that
  destination can be where the jump lands, or out of reach after more jumps.
  At the next dock, `retargetPendingFavor` picks a new destination when the
  old one is the current system or out of reach (step 2).

**Tests** (TDD, one failing test at a time):
- `DebtManager`: the checkpoint stores a favor at high and critical only,
  and not while a Cole job is active; an unanswered optional favor costs
  +5 heat and −2 Cole rep, a mandatory one +15 heat and −5 Cole rep, at the next
  checkpoint; paying off the debt clears it.
- `OutcomeManager`: `accept` adds the mission and the package; `decline`
  adds heat and costs Cole rep.
- Missions: `failMission` from each of the three paths (deadline, cargo
  loss, kidnap) removes the job and costs −5 Cole rep, plus +15 heat when
  mandatory; a kidnapped Mr. Lisle's job is gone; Mr. Lisle's job
  completes.
- Narrative: the offer needs a pending favor that fits; no decline when
  mandatory; a dock at the destination re-picks it and offers the job; the art matches the
  template; the offer wins a dock over a `CRITICAL`-priority dock narrative.
- Save validator: accepts `pendingFavor` null and object, rejects junk.
- Art: the asset test loops over `COMMODITY_TYPES`, `MISSION_CARGO_TYPES`,
  `sealed_package`, `EconomicEventsSystem.EVENT_TYPES` and
  `COLE_FAVOR_MISSIONS`; component tests cover `GoodIcon`'s mapping, the
  Trade banner swap and the connection-row thumbnail.
- UAT: reach a high-heat checkpoint, take the job, deliver it, and check
  the art everywhere it shows.

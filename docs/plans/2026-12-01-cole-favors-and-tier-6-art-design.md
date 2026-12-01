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
   from the last checkpoint: unanswered counts as declined (+5 heat,
   `HEAT_DECLINE_FAVOR`), or as failed when mandatory (+15 heat,
   `HEAT_FAIL_MANDATORY`). Then, at the high or critical heat tier, it
   stores `finance.pendingFavor = { mission, mandatory }`, where `mission`
   comes from `generateFavorMission()` and `mandatory` is true at critical.
   State is the channel; `processDebtTick` still ignores the return value.
2. **Offer.** A new `cole_favor_offer` dock narrative fires when a favor is
   pending **and the job fits**: a free job slot (3 active, Tanaka's quest
   counts) and hold space (1 for the package, 5 for the passenger). It
   shows Cole's message, the job's description and destination, and
   `art: scene/<template id>` (`cole_courier`, `cole_passenger`,
   `cole_intimidation`). Choices: "Take the job." always, and "Not this
   time." only when the favor is not mandatory. If the job never fits
   before the next checkpoint, step 1 settles it, so stalling costs the
   same as refusing.
3. **Choice effects.** New reward key `coleFavor` in `OutcomeManager.apply`:
   - `'accept'`: `acceptMission(pending.mission)` with `mandatory` copied
     onto the mission, then clear `pendingFavor`.
   - `'decline'`: +5 heat, −2 Cole rep (new `REP_DECLINE_FAVOR`, as the
     reputation design asked), then clear `pendingFavor`.
4. **The job** is a normal mission. `acceptMission` already loads
   `sealed_package` into the hold; Cole jobs already can't be abandoned,
   give Cole rep on completion and cost −5 Cole rep on failure. New: a
   failed **mandatory** job also adds +15 heat.
5. **Template fix.** `cole_passenger` gets a full passenger: Mr. Lisle,
   type `business`, initial satisfaction and weights, and the line "Mr.
   Cole said you'd be discreet." Without it, completing the job crashes in
   `calculatePassengerPayment`.

**Left out:** the old design's "rep penalty with all NPCs" for a failed
mandatory job. It was never built, and +15 heat with −5 Cole rep already
hurts. Add it if Cole feels toothless.

## 2. Art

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
  kidnapped: the existing fail path applies, with the mandatory heat.
- `generateFavorMission` already avoids the current system and needs
  `r === 1`, so the destination is reachable.

**Tests** (TDD, one failing test at a time):
- `DebtManager`: the checkpoint stores a favor at high and critical only;
  an unanswered favor costs +5 or +15 heat at the next checkpoint; paying
  off the debt clears it.
- `OutcomeManager`: `accept` adds the mission and the package; `decline`
  adds heat and costs Cole rep.
- Missions: a failed mandatory job adds +15 heat; Mr. Lisle's job
  completes.
- Narrative: the offer needs a pending favor that fits; no decline when
  mandatory; the art matches the template.
- Save validator: accepts `pendingFavor` null and object, rejects junk.
- Art: the asset test loops over `COMMODITY_TYPES`, `MISSION_CARGO_TYPES`,
  `sealed_package`, `EconomicEventsSystem.EVENT_TYPES` and
  `COLE_FAVOR_MISSIONS`; component tests cover `GoodIcon`'s mapping, the
  Trade banner swap and the connection-row thumbnail.
- UAT: reach a high-heat checkpoint, take the job, deliver it, and check
  the art everywhere it shows.

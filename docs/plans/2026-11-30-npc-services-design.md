# NPC Services Design: Docking, Debt, Trade, Medical

Date: 2026-11-30
Status: design agreed, not yet planned

## Problem

Six NPCs declare a `discountService` that nothing reads:

| NPC | Station | Service |
|---|---|---|
| Wei Chen | Barnard's Star (4) | `docking` |
| Dr. Sarah Kim | Tau Ceti (31) | `docking` |
| Station Master Kowalski | Alpha Centauri (1) | `docking` |
| Marcus Cole | Sol (0) | `debt` |
| Zara Osman | Luyten's Star (34) | `trade` |
| Father Okonkwo | Ross 154 (11) | `medical` |

`getServiceDiscount` is only called for `refuel`, `repair` and `intel`. This
design gives each of the four remaining services a real effect, and adds a
voluntary jettison action that the medical gift depends on.

Discount percentages come from the shared `NPC_BENEFITS_CONFIG.TIER_DISCOUNTS`
table (warm 5%, friendly 10%, trusted 15%, family 20%), the same as repair and
intel.

## Findings that shaped the design

- **The game has no docking fee.** One has to be invented before anyone can
  discount it.
- **Buying and selling at a station use the same price.** Any plain price edge
  at one station can be looped for unlimited money.
- **Ross 154 is a contested zone, and medicine is restricted in contested
  zones** (`RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS.contested`). Most of the
  map is contested, because every non-safe system under 15 LY falls through
  to contested.
- **The player has no way to discard cargo** apart from the Dump Cargo
  option in pirate combat.
- **A cleared debt can already reopen**, because Cole allows borrowing after
  payoff. The "debt free" narrative event fires once.

## 1. Arrivals

Two perks happen "once per arrival": the docking fee and the medicine gift.

- New saved field `player.pendingArrival` (boolean).
- A completed jump sets it to `true`. The first `dock()` afterwards clears it.
- Undocking and redocking at the same stop does nothing.
- A new game starts with `false`, so the first dock at Sol is free.
- The save validator defaults a missing value to `false`, so loading an old
  save never charges a surprise fee.

## 2. Docking fee

- `DOCKING_CONFIG.FEES = { safe: 25, contested: 15, dangerous: 5 }`, keyed by
  `getDangerZone(systemId)`.
- Discount: `getBestServiceDiscount(systemId, 'docking')`, so it applies only
  at the docking NPC's own station, as with repair and intel.
- Fee: `Math.ceil(base * (1 - discount))`.
- **Payment:** credits cover as much as they can, and any shortfall is added
  to Cole's debt. Docking never fails, so a broke player can't be softlocked.
- **Fee-added debt is a station charge, not a loan.** It adds no heat, doesn't
  move Cole's checkpoint, and doesn't count toward `totalBorrowed`. If the
  debt was zero, it reopens.

`dock()` returns the arrival outcome so the UI can report it:

```js
{
  success: true,
  arrival: {
    fee,          // final fee, 0 if none
    baseFee,      // the zone's fee before any discount
    discount,     // 0..1
    npcName,      // who gave the discount, or null
    paid,         // taken from credits
    addedToDebt,  // shortfall moved to debt
    gift,         // see section 5, or null
  } | null,       // null when not an arrival
}
```

`App.handleDock`, the only caller, shows a notification: "Docking fee ₡14
(10% off via Dr. Sarah Kim)" or "…₡9 added to your debt". The "% off" note
appears only when `fee < baseFee`. Rounding up can swallow a small discount
(Warm at a contested station: `ceil(15 × 0.95)` is 15), and the notice must
not claim a saving the player didn't get.

## 3. Cole: interest discount

- `DebtManager.applyInterest`:
  `interest = Math.ceil(debt * rate * (1 - discount))`, where
  `discount = getServiceDiscount('cole_sol', 'debt').discount`.
- The discount doesn't depend on location: interest builds up wherever the
  player is. `DebtManager` gains a `getServiceDiscount` capability.
- Cole starts Cold (rep −20), so the perk is earned through payments and
  dialogue.
- `getDebtInfo()` gains `interestDiscount`. The Finance panel shows "−10%
  (Cole's goodwill)" beside the rate and does no arithmetic of its own.
- The early-repayment fee is unchanged.

## 4. Zara: sell bonus on imported goods

The bonus applies only at Luyten's Star, via
`getBestServiceDiscount(systemId, 'trade')`.

- A stack is eligible only if:
  - `buySystem` is defined **and** differs from the current system
  - it has no `missionId`
- A stack with no `buySystem`, from older saves, gets no bonus.
- **Hidden cargo is eligible too.** It can't be sold from the hidden
  compartment, only moved back to the regular hold, where it would get the
  bonus anyway. The hidden list quotes the same price as the regular hold
  (`getStackSalePrice`), so moving a stack doesn't change its quoted price.
- New `TradingManager.getSalePrice(stackIndex)` returns
  `Math.floor(marketPrice * (1 + discount))`. It rounds down, the mirror of
  rounding costs up.
- `sellGood` charges through `getSalePrice`, and the trade panel displays it,
  so what the panel shows and what the sale pays can't diverge. The panel
  notes "Zara pays +10% for imports".
- Cole's withholding applies to the boosted revenue as normal.
- **No loop:** goods bought at Luyten's Star have `buySystem` equal to
  Luyten's Star, so buying and reselling there earns no bonus.
  Stacks merge only when `buySystem` also matches, both on purchase and when
  cargo moves between holds. Otherwise goods bought there could join a stack
  imported at the same price and inherit its `buySystem`.

## 5. Father Okonkwo: medicine gift

On an arrival dock at Ross 154, the player gets free medicine if Father
Okonkwo is visible there (the NPC-at-station lookup respects narrative flags)
and the player is Friendly or better with him.

Quantity is rolled with
`new SeededRandom(buildEncounterSeed(day, 11, 'okonkwo_gift'))`, so reloading
can't reroll it. Odds live in `OKONKWO_GIFT_CONFIG`:

| Tier | Units |
|---|---|
| Below Friendly | none |
| Friendly | 1 |
| Trusted | 1; 2 at 25% |
| Family | 1; 2 at 25%; 3 at 25% |

- **Stack:** added through the existing cargo-stack helper as `medicine`,
  `buyPrice: 0`, `buySystem: 11`. It counts as imported for Zara's bonus.
- **Hold space:** if there isn't enough room, he gives what fits. If nothing
  fits, he gives nothing.
- **Contraband:** normal restricted-goods rules apply. Medicine is contraband
  in contested zones, including Ross 154. This is deliberate: the gift
  carries a small moral risk and reward.
- **Reputation:** no change. It is charity, not a transaction.
- **Flavour text:** a small pool of lines in his voice, chosen with the same
  seed, in three groups: gave, gave extra, no room. At least one line
  acknowledges the risk, e.g. *"They call it hoarding. I call it mercy. Carry
  it to someone who needs it, and keep it out of the inspectors' sight."*
- `arrival.gift = { qty, line }`. The line gets its own notification, after
  the fee notice, shown for `NOTIFICATION_CONFIG.ARRIVAL_GIFT_DURATION`
  (8 s). The default 3 s is too short to read one of his lines, and the line
  also carries the contraband warning.

## 6. Jettison cargo

`ShipManager.jettisonCargo({ stackIndex, qty, hidden })`:

- Accepts trade cargo and hidden cargo.
- Refuses mission cargo with "Abandon the mission instead". Abandoning
  already removes mission cargo and applies its penalties.
- Refuses bad indexes and quantities outside 1..stack size.
- Removes the units, emits the existing cargo-changed event and calls
  `markDirty()`. There is no refund, karma or reputation effect.
- Works while docked, through the Cargo Manifest, which opens only from the
  station menu. The engine method doesn't check location. Redocking isn't an
  arrival and costs nothing, so a player in orbit can redock to jettison.
  Because the manifest can't be opened mid-encounter, jettison can't dodge an
  inspection. It is exposed through the facade and `useShipActions`.

UI: in the cargo manifest panel, each eligible row gets a **Jettison** button
that opens an inline confirm with a quantity field. It uses no browser
`confirm()`, so keyboard and screen-reader access work.

## Data and docs

- `discountService` values are unchanged. `medical` now names the gift, not
  a percentage.
- Rewrite the `tierBenefits.benefit` strings for these six NPCs to describe
  what actually happens. Today, for example, Dr. Kim's "Docking fee waiver"
  and Zara's "105% buy rate" are not true. The player never sees these
  strings, but they are the only per-NPC documentation of the perks.

## Error handling

- `dock()` always succeeds: a fee the player can't pay becomes debt, and a
  gift that doesn't fit is skipped.
- Jettison refusals return `{ success: false, reason }` and are shown inline.

## Testing

TDD, one RED test at a time:

- **Arrival flag:** set by a jump, cleared by the first dock, redock free,
  `false` on a new game and on an old save.
- **Docking fee:**
  - each zone's amount, rounded up
  - discount only at the NPC's own station
  - partial payment to debt with no heat change
  - reopening a cleared debt
- **Interest:** with and without Cole's discount.
- **Sell bonus:**
  - imported vs local vs mission vs missing `buySystem`
  - the panel's price equals what `sellGood` pays
- **Gift:**
  - tier gating
  - seeded quantities can't be rerolled
  - partial and no hold room
  - the quantity matches the tier table
- **Jettison:** each refusal and the success path.
- **Property tests:** the fee is never negative, never above the zone base,
  and is always fully accounted for (credits paid + debt added = fee).

## Build order

Each step leaves the suite green and is useful on its own:

1. Jettison
2. Arrival flag
3. Docking fee, debt fallback and notification
4. Cole's interest discount
5. Zara's sell bonus
6. Father Okonkwo's gift and flavour lines

## Rejected alternatives

- **Docking fee on every dock:** it punishes using the UI.
- **Fee waived when broke:** chosen against. An unpaid fee becomes debt
  instead.
- **Flat fee, fuel-tier fee, or cargo-value tax:** zone-based fees reuse an
  existing concept and give each station its own flavour.
- **Docking discount everywhere or across a zone:** it breaks consistency
  with repair and intel, which are local.
- **Discounting Cole's early-repayment fee:** too narrow. Interest matches
  his benefit text and rewards a long relationship.
- **Buy discount at Zara's, or a capped sell bonus on all goods:** either
  needs a new resale rule or leaks money through a loop.
- **Making gifted medicine exempt from customs:** it would add a special case
  to contraband rules that are already duplicated across several files.

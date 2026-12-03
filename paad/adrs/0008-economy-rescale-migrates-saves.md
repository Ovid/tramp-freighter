# ADR 0008: Rescaling the economy migrates saved credit values

Date: 2026-12-03
Status: Accepted

## Context

`docs/plans/2026-12-03-credit-scale-x10-design.md` multiplies every credit
value by 10. Prices are computed from constants, but a save stores credit
amounts: cash, debt, Cole finance totals, cargo `buyPrice`, price intel,
mission rewards, NPC loans and lifetime earnings. The deployed build has
outside players.

## Decision

Bump `SAVE_FORMAT_VERSION` to 6.0.0. A 5.0.0 → 6.0.0 migration multiplies
every saved credit value by 10. The design lists the fields.

## Alternatives rejected

- **Load old saves unchanged**: their cash buys a tenth as much, debt becomes
  easy to clear, and stored prices and cost bases are off by 10×. The game
  plays wrong and reports no error.
- **Refuse old saves**: players lose their progress, even though the fields
  are known and the conversion is exact.

## Consequences

- Any later change to the economy's scale needs the same kind of migration.
- Saved fields that hold credits must be listed so a rescale can find them. A
  new credit field added without that is a field a rescale will miss.

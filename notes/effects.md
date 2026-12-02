# Quirk and Upgrade Effects

Resolved. See `docs/plans/2026-12-02-ship-effects-design.md`. Effect values
live in each quirk or upgrade's `effects`, keys are listed in `SHIP_EFFECTS`
(`src/game/utils/ship-effects.js`), and
`tests/unit/ship-effects-catalogue.test.js` guards both.

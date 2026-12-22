# New images: the three station rows without art

**Done.** The three scenes are in `images/scene/` and all nine rows on the
docked screen have a thumbnail. The rest of this file is the brief as it
was written, with one change since: Finance was first painted amber, as
the brief asks, and it stood out too much from the other eight rows. The
image in use is a cool sage version of the same scene.

The docked screen lists nine things to do. Six have a thumbnail
(`scene/service_jobs`, `_trade`, `_refuel`, `_repair`, `_info_broker`,
`_upgrades`). Finance, Cargo Manifest, and Ship Status are plain outlined
buttons below them, because they have no art.

[`new-images.md`](new-images.md) (Tier 4, *Station services*) marked these
three "not needed" and reused Cole's portrait and the ship in the panel
headings. That was right for a banner under a heading. It is wrong for a
row thumbnail: Cole's face beside "Finance" reads as a second Marcus Cole
row, and the ship would appear twice.

## What to make

Three **scenes**, generated as a set with the six existing `service_*`
scenes open beside them: the same station, in three more rooms. Use the
scene base and negative prompts from `extra-npcs.md`. No people, no
readable text.

| Key | Row | Prompt |
|---|---|---|
| `service_finance` | Finance | A cramped loan office on the station: a heavy desk under one amber lamp, a ledger terminal with glowing columns of figures (no readable text), a brass scale, and a wall of locked deposit drawers. |
| `service_cargo` | Cargo Manifest | Inside the freighter's own hold, seen from the hatch: strapped crates and drums in rows, a manifest slate hanging from a hook, floor lighting strips, and one empty bay. |
| `service_ship_status` | Ship Status | The freighter's engineering station: a bank of worn analogue gauges and a wireframe hull schematic on a screen, a coffee-ringed console, and exposed conduit overhead. |

## Constraints

- **They are seen small.** The row thumbnail is 68 px. Each image needs one
  large, plain shape that reads at that size: the lamp and desk, the rows of
  crates, the bank of gauges. Fine detail is wasted.
- **Tell them apart from their neighbours.** Cargo Manifest must not look
  like `service_trade` (crates and a loader on the station), so it is set
  aboard the ship, lit from the floor. Ship Status must not look like
  `service_repair` (a hull panel and a welding arc), so it is instruments,
  not tools.
- **Palette.** The interface no longer uses phosphor green. Match the six
  existing service scenes as painted: muted olive and stone, rust, amber
  lamp light. Finance leans amber (money, and Cole); the other two lean
  olive. Keep the dark vignette at the edges, which is what frames the art
  on the station screen.
- **Size.** Square, 1024 px or larger. Source PNGs go in `images/scene/`;
  `scripts/build-portraits.sh` makes the 768 px
  `public/portraits/scene/<key>.webp`.

## Wiring

The three entries are in `SERVICES` in
`src/features/station/StationMenu.jsx` with their `art` keys. Still open:
the panels' own headings can keep Cole and the ship, or take the new scenes
as banners like the other six panels: a separate decision.

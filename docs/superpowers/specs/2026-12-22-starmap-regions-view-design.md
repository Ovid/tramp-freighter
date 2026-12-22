# Star map: a Regions view

Short design for a small change. Agreed with Ovid on 2026-12-22; items
marked *(my call)* are Claude's proposals, not things Ovid chose.

## Why

Regions give each part of the map a trade personality, but the map itself
shows none of it. The only cue is the emblem and line in the system info
panel, one star at a time. Planning a route such as "grain from Centauri to
Sol" means clicking stars to find where one region ends and the next begins.

## What Ovid decided

- The cue is **on demand**, not always on. *Changed 2026-12-22, after seeing
  it in the game:* it is on by default, because nothing on the map
  hinted that the view existed. The toggle turns it off, and the choice is
  saved with the game. That drops a non-goal of the first draft,
  "Remembering the toggle between sessions".
- It is for **route planning**.
- It is a **Regions view that shows every region at once** (approach 2
  below).

This replaces one non-goal of
[`2026-12-21-cultural-regions-design.md`](2026-12-21-cultural-regions-design.md):
"Colouring the starmap by region". Its reason still holds for volumes of
space, because regions are travel neighbourhoods on the wormhole network and
not 3D clusters. This design colours labels and lanes, which follow the
network.

## Approaches considered

1. **Spotlight one region.** Pick an emblem; that region stays bright and
   the rest dims. No new colours, but the regions are never seen side by
   side, so borders have to be remembered.
2. **A Regions view of all of them (chosen).** One glance shows every region
   and every border. Costs four new tints on a map that already uses colour.
3. **Both.** The view, plus click a legend entry to spotlight. Twice the
   work, and easy to add to 2 later.

Dropped early: tinting the stars (erases spectral colour), and lighting a
region on every star selection (not on demand).

## Design

**The switch.** A "Regions" toggle beside the existing map toggles, in the
desktop map settings and the mobile toolbar. On in a new game, and
saved with the game as the `regionsVisible` preference, like Jump Warnings.

**While it is on:**

- **Labels.** Each star's label takes its region's tint. A companion takes
  its primary's region, as everywhere else.
- **Lanes.** A lane whose two ends are in the same tinted region takes that
  tint. Every other lane (between regions, or touching the Outer Reach) goes
  to a dim neutral, so a border reads as a neutral lane between two tinted
  groups.
- **Fuel colours win.** Lanes from the player's current star keep their
  green, yellow, or red.
- **The Outer Reach is not tinted.** It is every dangerous-zone star, about
  half the map, and already reads as "the rest". Its labels stay the normal
  label colour. So there are four tints, not five.
- **Stars are untouched.** Star colour stays spectral type.
- **Legend.** A small list near the map, shown only while the view is on:
  a swatch and the region's name for the four tinted regions, then the
  Outer Reach marked as untinted. Names come from the existing region
  catalog keys, so French needs only the toggle's label and the legend's
  "untinted" wording.

**While it is off:** the map is exactly as it is today.

**Tints** *(my call, to be tuned by eye in the running game)*: muted, well
clear of the saturated fuel colours.

- Sol Sphere: pale blue
- Centauri Cluster: light sage
- Sirius Compact: lilac
- Eridani Federation: rust

Sage and rust differ in lightness as well as hue, so they stay apart for
red-green colour-blind players. The four values go in the render config
with the other map colours.

## Non-goals

- Spotlighting one region (approach 3; later if wanted).
- Any change to region membership, prices, or the system info panel.
- Hulls, shells, or tinted volumes.

## Anti-goals

- A map that is harder to read with the view off than it is today.
- Region tints that can be mistaken for a fuel colour.

## Known limit

Labels hidden to avoid overlap carry no cue; those stars show their region
only through their lanes. Stars off the network with a hidden label show
nothing until the camera moves.

## Left to the builder

- The exact hex values and the neutral lane's colour and opacity.
- Where the legend sits on desktop and on mobile.
- Tests: the rule that picks a lane's tint and a label's tint as pure
  functions; the toggle and the legend through a rendered map.

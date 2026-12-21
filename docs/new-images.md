# New Images

This brief lists every place in the game where a new image would fit and
would make the game more fun to play. It picks up where the two existing
briefs stop:

- [`npcs.md`](npcs.md) covers named NPCs, pirates, the customs inspector and
  the distress caller.
- [`extra-npcs.md`](extra-npcs.md) covers narrative-event portraits and
  scenes.

All of that art exists and is wired in. It shows in `DialoguePanel`, the four
encounter panels, `NarrativeEventPanel` and the end-credits cast list, and
(since Tier 0 shipped) in the other panels that name a character. Tiers 1 to
6 added the ship, the title screen, the ending, mechanical failures,
encounter results, the jump warning, the station, the ship's quirks and
upgrades, and the economy's goods, events and Cole's jobs.

---

## How to use this brief

### Priorities

Work top to bottom. Each tier gives more fun per image than the one after it.

| Tier | What | New images | Why first |
|---|---|---|---|
| 0 | [Art you already have, shown in more places](#tier-0-art-you-already-have) | **0** | **Done.** Code only; kept as a record of what the fallbacks are. |
| 1 | [The ship](#tier-1-the-ship) and the [title screen](#title-screen) | 2 | **Done.** The player names the ship, but never sees it. |
| 2 | [The ending](#tier-2-the-ending) | 9 | **Done.** The biggest moment in the game was a few lines of text on black. |
| 3 | [Mechanical failures and encounter results](#tier-3-encounters) | 19 | **Done.** These are the moments of highest tension, and they were text only. |
| 4 | [The station](#tier-4-the-station) | 11 | **Done.** Players see these screens on every visit. |
| 5 | [Ship quirks and upgrades](#tier-5-ship-quirks-and-upgrades) | 16 | **Done.** These are the ship's personality, and they were listed with a ⚙ and a 🔧. |
| 6 | [Goods, events and jobs](#tier-6-goods-events-and-jobs) | 19 | **Done.** Icons. Lots of them, each small. |
| 7 | [Stars](#tier-7-stars) | 9 | **Done.** 135 stars, but only 9 spectral classes. |
| 8 | [Achievements](#tier-8-achievements) | 6 | **Done.** These are collectibles. A badge makes them feel worth collecting. |
| 9 | [Cultural regions](#tier-9-cultural-regions) | 9 | **Not done: art pending.** Code ships first; the panel and events show no image until the files land. |

That comes to **100 new images**, plus Tier 0, which needs code but no art.

### Image kinds

Every entry below is one of four kinds:

| Kind | Style guide | Base prompt |
|---|---|---|
| **Portrait** | `npcs.md`, *Style Guide* | `npcs.md` base and negative prompts |
| **Scene** | `extra-npcs.md`, *Scenes* | `extra-npcs.md` scene base and negative prompts |
| **Icon** | [below](#icons) | [below](#icon-base-prompt) |
| **Key art** | [below](#key-art) | [below](#key-art-base-prompt) |

### Tints

Use the tints from `npcs.md` and `extra-npcs.md`. This brief adds no new
colours:

| Tint | Hex | Used here for |
|---|---|---|
| Phosphor green | `#00ff88` | Default: the ship, stations, goods, stars, the ending |
| Amber | `#ffaa00` | Warnings and money: mechanical failures, Cole, the Finance panel, distress results |
| Danger red | `#ff6b6b` | Pirates, combat, dangerous space |
| Cyan | `#00ffff` | Customs and the authorities |

### Scenes with a person in them

Scene rules in `extra-npcs.md` say **no people**, because the player is never
shown. A few entries here show Yuki Tanaka inside a scene. For those, use the
*portrait* base prompt and treat them as **variant portraits** of an NPC who
already exists. The player is still never shown.

### Icons

Icons are new. They are for rows and lists, where things are shown at
**32–64 px**. Painted portraits turn to mud at that size, so icons are
simpler:

- **One object**, centred, filling about 70% of the frame, seen in a slight
  three-quarter view.
- **Same painted look** (brush strokes, dark outlines, posterised palette),
  but with fewer colours, about 8–10.
- **A plain black background**, with only a faint tint glow behind the object.
- **No scanlines or screen curvature.** They disappear at 32 px and just make
  the edges dirty. The game's CSS can add a scanline overlay if needed.
- Every icon in a set must share the **same camera angle, lighting direction
  and scale**, so a row of them looks like one family.

#### Icon base prompt

MANDATORY: use this before every icon's **Prompt** line, replacing `{TINT}`:

> RETRO SCI-FI VIDEO-GAME INVENTORY ICON, A SINGLE OBJECT, hand-painted
> digital illustration in the style of 1990s adventure-game inventory items,
> visible brush strokes, simplified chunky shapes, bold dark outlines,
> posterised limited palette of about 10 colours. The object is centred and
> fills most of the frame, in a slight three-quarter view, lit from the upper
> left. Plain black background with a faint {TINT} glow behind the object.
> Gritty, worn, blue-collar space-trucker aesthetic. Square format, readable
> at 32 pixels.

#### Icon negative prompt

> photorealistic, photograph, 3D render, octane, unreal engine, text, letters,
> numbers, words, logo, watermark, label, UI, border, frame, multiple objects,
> person, people, hands, face, busy background, scene, scanlines, glossy,
> clean studio lighting, anime, chibi

### Key art

Key art is for big, full-screen moments (the title screen and the epilogue).
It follows the scene rules from `extra-npcs.md`, but is **16:9** and has room
for detail, because it is shown large.

#### Key art base prompt

> RETRO SCI-FI VIDEO-GAME KEY ART, WIDESCREEN, hand-painted digital
> illustration in the style of 1990s adventure-game box art and title
> screens, visible brush strokes, confident dark outlines, posterised limited
> palette of about 24 colours. Muted colours with a subtle {TINT} phosphor
> tint in the shadows and glow. Faint horizontal scanlines, slight phosphor
> bloom, soft vignette. Gritty, lived-in, blue-collar space-trucker
> aesthetic. 16:9 format, a clear focal point, with dark empty space in the
> upper third for a title.

Use the scene negative prompt from `extra-npcs.md`.

### Output

- Source PNGs go in `images/<category>/`. `scripts/build-portraits.sh` turns
  them into `public/portraits/<category>/<key>.webp`, and
  `getPortraitUrl(category, key)` finds them. The file name is the key.
- **New categories:** `ship`, `scene`, `icon`, `badge`, `star`, `keyart`.
  Each entry gives its path.
- **Square art** is generated at 1024 px or larger, as before.
- **Key art is 16:9.** The build script resizes `keyart/` to a width of 1280
  with the height left at `0`, so cwebp keeps the aspect ratio. Everything
  else is forced to 384×384.
- **Icons** can ship at 128 px instead of 384 px to save bytes. That is also
  a one-line change in the script, but it isn't required.

---

## Tier 0: art you already have

**Status: done.** Every row below is wired in. The table stays as a record,
because later tiers fall back to these portraits.

These needed **no new images**. Each panel below names or describes someone
whose portrait already shipped, and now shows it with one `<Portrait>` line.

| Where | What it shows | Existing key |
|---|---|---|
| `StationMenu.jsx`, PEOPLE list buttons | A thumbnail of each NPC beside their name, like the end-credits cast list (`portrait-thumb`). Players learn faces before they click. | `npc/<npcId>` |
| `PostCreditsStation.jsx`, PEOPLE list | The same, for Yumi | `npc/yumi_delta_pavonis` |
| `FinancePanel.jsx`, "Cole Credit Line" | Marcus Cole, watching you decide how much to pay. This is the panel where the debt feels real. | `npc/cole_sol` |
| `CombatPanel.jsx`, "Combat Resolution" | The pirate you're fighting | `pirate/<threatLevel>` |
| `MissionBoardPanel.jsx`, passenger cards | The passenger's face beside their quote | `narrative/passenger_<type>` |
| `CargoManifestPanel.jsx`, Passengers | Who's riding with you | `narrative/passenger_<type>` |
| `MissionCompleteNotifier.jsx`, "{name} disembarks." | The passenger saying goodbye | `narrative/passenger_<type>` |
| `PavonisRun.jsx`, `confirm` phase, "Tanaka stands beside your ship" | Yuki Tanaka | `npc/tanaka_barnards` |
| `PavonisRun.jsx`, jump beat 2 (Tanaka on the comm: "Coordinates locked…") | Yuki Tanaka | `npc/tanaka_barnards` |
| `OutcomePanel.jsx`, results of a pirate, customs or distress encounter | The same face as the encounter you've just resolved. Tier 3's result scenes replace it where one exists. | `pirate/<threatLevel>`, `encounter/inspection`, `encounter/distress` |

The asset test (`tests/unit/portrait-assets.test.js`) needs no change for
these, because every key already exists.

---

## Tier 1: the ship

**Status: done.** Both images ship and are wired into every place listed
below.

The player names the ship before they do anything else, and the game keeps
using that name ("*{shipName}* is second-hand — a Tanaka Mark III freighter",
"SHIP STATUS — {shipName}", and "And introducing {shipName} as itself" in the
credits). But they never see it. One painting fixes that in four places.

### The ship: Tanaka Mark III

- **File:** `images/ship/tanaka_mk3.png` → `ship/tanaka_mk3`
- **Kind:** scene (the ship is the subject; no people)
- **Tint:** green
- **Canon:** "second-hand — a Tanaka Mark III freighter"
  (`InstructionsModal.jsx`). Yuki Tanaka's father, Kenji, invented the
  Tanaka Drive (`tanaka-dialogue.js`, `backstory`). The default name is
  *Serendipity*.
- **Where:**
  - `InstructionsModal.jsx`, "Your Ship" section
  - `ShipStatusPanel.jsx:111`, beside "SHIP STATUS — {shipName}"
  - `CargoManifestPanel.jsx:110`, beside "CARGO MANIFEST — {shipName}"
  - `EndCredits.jsx:194`, "And introducing / {shipName} / as itself". This
    is a joke already, and a picture of the ship completes it. Treat it as
    the ship's cast photo.
- **Look:** a small, boxy, working freighter seen in three-quarter view at a
  docking clamp, the way you'd photograph a truck you're proud of but can't
  afford to fix. It has a blunt cockpit, a big square cargo section, and
  one drive nacelle that is clearly older than the rest. There are
  mismatched hull panels in two shades, scorch marks and a patched seam.
  **No name on the hull**, because the player chooses it.
  **Signature detail:** one replacement hull panel in a different colour from
  the rest. It reads at 64 px and it tells you the ship is second-hand.
- **Prompt:** A small, boxy, second-hand cargo freighter in three-quarter view,
  held in a station docking clamp. It has a blunt cockpit, a large square
  cargo section and one older-looking drive nacelle, plus mismatched hull
  panels with one clearly replaced in a different colour, scorch marks and a
  patched seam. Worn, much-repaired, loved. Dim dock floodlights, painted as
  simple shapes. No markings or text on the hull.

### Title screen

- **File:** `images/keyart/title.png` → `keyart/title`
- **Kind:** key art (16:9)
- **Tint:** green
- **Where:** `TitleScreen.jsx:66–104`, behind the box with "Tramp Freighter
  Blues" and "Sol Sector Trading Simulation". The box is already at
  `rgba(0,0,0,0.95)` (`css/hud.css:851–900`). Lower that opacity, or show the
  art above the box, so the art is actually visible.
- **Look:** the same Tanaka Mark III freighter from the ship entry, small in
  the frame and heading away from a busy station toward a field of stars.
  Faint lines join a few of the stars, like the game's wormhole map. The mood
  is tired, hopeful and a little lonely: "blues".
  **Signature detail:** the ship's single drive glow, the brightest point in
  the image.
- **Prompt:** A small, boxy, worn cargo freighter seen from behind and above,
  small in the frame, leaving a cluttered industrial space station and
  heading into a deep starfield. Faint thin glowing lines connect a few of
  the stars like a navigation map. The ship's single drive glow is the
  brightest point. Lonely, tired, hopeful mood. Dark empty sky in the upper
  third.

---

## Tier 2: the ending

**Status: done.** All nine images ship and are wired in. Each epilogue
variant names its image in an `art` field in `epilogue-data.js`, which
`generateEpilogue` passes through. `Epilogue.jsx` shows key art at the top
of the panel and any other art above its section.

The ending is the payoff for the whole game, and it is text on a black
screen today. These images turn it into a scene the player remembers.

### Pavonis Run

`PavonisRun.jsx` steps through `JUMP_SEQUENCE` one beat per click. Beats 2
(Tanaka on the comm) and the `confirm` phase use her existing portrait (see
Tier 0). The other beats get these scenes.

All are **scenes**, tinted **green**, paths `scene/<key>`. The cockpit should
be the same cockpit in all four, so the run reads as one continuous moment.

| Key | Beat | Text |
|---|---|---|
| `pavonis_hum` | 1 | "The Range Extender hums to life. Your ship vibrates in a way you've never felt before." |
| `pavonis_stretch` | 3 | "The stars stretch. Reality bends. Your ship screams through space in ways it was never meant to." |
| `pavonis_silence` | 4 | "And then... silence." |
| `pavonis_arrival` | 5 and 6 | "Delta Pavonis burns ahead of you. Orange. Warm. Home." and "You made it." |

#### Range Extender hums to life

- **File:** `images/scene/pavonis_hum.png`
- **Signature detail:** the Range Extender, a bulky prototype bolted on with
  visible cables, glowing hard.
- **Prompt:** The cramped cockpit of a small worn freighter, seen from the
  empty pilot's seat. A bulky prototype device has been bolted to the
  console with exposed cables and is glowing intensely. The console lights
  shake and blur slightly with vibration. A dark starfield through the
  viewport. Tension, anticipation.

#### The stars stretch

- **File:** `images/scene/pavonis_stretch.png`
- **Signature detail:** stars smeared into long streaks through the viewport.
- **Prompt:** The same cramped freighter cockpit, seen from the empty pilot's
  seat. Through the viewport, the stars are stretched into long bright
  streaks converging on a point. The cockpit is bathed in harsh light, with
  sparks from one console. Violent, overwhelming, painted with bold strokes.

#### And then... silence

- **File:** `images/scene/pavonis_silence.png`
- **Signature detail:** a single loose object (a mug, a tool) floating in the
  dim cockpit.
- **Prompt:** The same cramped freighter cockpit, now dark and still. Most
  lights are off, and one small loose object, a dented mug, floats in the
  air. Through the viewport there is only black. Total stillness, held
  breath, painted with very few colours.

#### Delta Pavonis burns ahead

- **File:** `images/scene/pavonis_arrival.png`
- **Signature detail:** a large orange sun filling the viewport, the only
  warm light in the whole run.
- **Prompt:** The same cramped freighter cockpit, seen from the empty pilot's
  seat. A large warm orange sun fills the viewport, and its light floods the
  cockpit for the first time, turning the green console glow golden. A faint
  pale-green planet hangs beside the sun. Relief, warmth, arrival, home.
  Keep a subtle green phosphor tint only in the deepest shadows.

### Epilogue

`Epilogue.jsx` shows all the epilogue sections together, in one panel. So
the epilogue gets **one hero image, chosen by the player's karma**, plus a
Tanaka variant. The karma buckets match the `reflection` section of
`epilogue-data.js` (karma > 30, karma < −30, otherwise).

All are paths `keyart/<key>`, **16:9**, tinted **green**, using the key art
prompt, because the epilogue is full-screen.

#### The harder path (karma > 30)

- **File:** `images/keyart/epilogue_good.png`
- **Canon:** "You chose the harder path… something earned, not just reached."
  If the reputation section matched too: "They remember you in the network…
  You're not forgotten."
- **Look:** a cosy station cantina somewhere back in the sector, with an
  empty seat at the bar. Above it, a small framed picture of the player's
  ship is pinned to the wall among other ships. People are raising glasses,
  painted as dark silhouettes in the background.
  **Signature detail:** the pinned picture of the ship on the wall.
- **Prompt:** A warm, cluttered space-station cantina. An empty bar stool in
  the foreground, and above it a small picture of a boxy cargo freighter
  pinned to a wall crowded with pictures of other ships. In the dim
  background, simple dark silhouettes raise glasses in a toast. Warm, fond,
  bittersweet.

#### Survival is its own morality (karma < −30)

- **File:** `images/keyart/epilogue_bad.png`
- **Canon:** "survival is its own morality…" and "The network moves on
  without you… You're free. That's enough."
- **Look:** the freighter alone in orbit above the new world, with nothing
  else in the sky. It looks battered, and free.
  **Signature detail:** the ship's lone drive glow against a vast, empty
  orange-lit planet.
- **Prompt:** A small, battered cargo freighter alone in high orbit over a
  large unfamiliar planet lit by an orange sun. No other ships, no stations,
  nothing else in the sky. Its single drive glow is small against the vast
  planet. Solitary, hard-won, unrepentant freedom.

#### Neither saint nor villain (otherwise)

- **File:** `images/keyart/epilogue_neutral.png`
- **Canon:** "Neither saint nor villain — just a freighter captain who did
  what needed doing… there's a new star overhead."
- **Look:** the freighter landed on the colony world at dusk, its cargo ramp
  down. An orange sun is setting, and one unfamiliar bright star has come
  out above it.
  **Signature detail:** the open cargo ramp, glowing from inside.
- **Prompt:** A small worn cargo freighter landed on the grassy edge of a
  modest frontier colony at dusk, its cargo ramp down and warm light
  spilling from inside. An orange sun sets on the horizon, and one bright
  unfamiliar star has appeared in the darkening sky above. Quiet, ordinary,
  content.

#### Yuki Tanaka, arrived

- **File:** `images/npc/tanaka_barnards_arrived.png` →
  `npc/tanaka_barnards_arrived`
- **Kind:** portrait (a variant of Yuki Tanaka's existing portrait)
- **Tint:** green
- **Where:** `Epilogue.jsx`, centred above the `tanaka` section when it is shown.
- **Canon:** at rep ≥ 90: "We made it… Thank you. For everything." At rep ≥
  60: she stands at the viewport with tears in her eyes, "My sister is down
  there. Somewhere." `npcs.md` says she "shows emotion almost never". This is
  the one time she does, and the player has earned it.
- **Look:** the same face, hair and safety glasses as `tanaka_barnards.png`.
  Generate from that image if your tool supports a reference. The glasses
  are pushed up on her head. Warm orange light falls across her face from
  one side.
  **Signature detail:** an open, unguarded smile and wet eyes. It should be
  a shock to anyone who has seen her other portrait.
- **Expression:** relieved and grateful, close to tears, smiling for the
  first time.
- **Prompt:** A Japanese woman in her early 30s, a starship drive engineer,
  with a short blunt black bob and thin wire-frame safety glasses pushed up
  on her head, in an engineer's jacket singed at the cuffs. An open,
  unguarded, tearful smile, the first time she has let her guard down. Warm
  orange sunlight falls across her face from a viewport. Her features match
  the reference portrait exactly.

### Delta Pavonis Colony

- **File:** `images/scene/delta_pavonis_colony.png` →
  `scene/delta_pavonis_colony`
- **Kind:** scene
- **Tint:** green, with warm natural daylight
- **Where:** `PostCreditsStation.jsx`, as a full-width 16:9 banner under
  the "Delta Pavonis Colony" heading. The square art is cropped to 16:9
  from near the top (`object-position: 50% 10%`), so the sun, the
  freighter and the greenhouse roofs must sit in the top two-thirds.
- **Look:** a small frontier colony in daylight: prefab domes, greenhouses, a
  landing pad with the player's freighter parked on it, and alien plants
  that are not quite Earth-green. This should match the light in Yumi's
  portrait, which is "the only outdoor light in the whole cast".
  **Signature detail:** the greenhouses, because Yumi is a biologist.
- **Prompt:** A small frontier colony on an alien world in warm daylight under
  an orange sun. Prefab domes, rows of glowing greenhouses, odd plants in
  not-quite-Earth colours, and a small worn cargo freighter parked on a
  landing pad. Peaceful, lived-in, hopeful.

---

## Tier 3: encounters

**Status: done.** All 19 images ship and are wired in. Failure scenes are
keyed by `failure.type` directly, so the engine scene is
`failure_engine_failure`.

### Mechanical failures

`MechanicalFailurePanel.jsx` had no image, and it was the only danger panel
without one. All three are **scenes**, tinted **amber** (the warning
colour), paths `scene/<key>`. They show the inside of the player's ship.

#### Hull breach

- **File:** `images/scene/failure_hull_breach.png`
- **Canon:** "Hull breach detected! Emergency bulkheads sealed, but some cargo
  was lost to space." Alert: "Emergency bulkheads activated."
- **Signature detail:** a crate tumbling out through a torn gap into space.
- **Prompt:** The inside of a small freighter's cargo hold. A jagged tear in
  the hull wall opens onto black space and stars. A single cargo crate is
  tumbling out through the gap, and a heavy emergency bulkhead is slamming
  down across the hold. Flashing amber warning lights.

#### Engine failure

- **File:** `images/scene/failure_engine_failure.png`
- **Canon:** "The main engine has suffered a critical failure… The ship is
  stranded until repairs are completed." Choices: Emergency Restart, Call
  for Help, Jury-Rig Repair.
- **Signature detail:** a dead drive core with smoke curling from a split
  housing.
- **Prompt:** A cramped freighter engine room. The drive core is dark and
  dead, and smoke curls from a split housing. Loose cables dangle, a toolbox
  lies open on the deck, and one amber emergency lamp lights the scene.
  Stranded, silent.

#### Life support emergency

- **File:** `images/scene/failure_life_support.png`
- **Canon:** "Atmospheric processing and environmental controls are failing."
  Alert: "Emergency oxygen reserves activated."
- **Signature detail:** an emergency oxygen mask dropped from the ceiling,
  swinging.
- **Prompt:** A narrow freighter corridor with a stalled air-recycler unit and
  frost forming on a vent grille. An emergency oxygen mask has dropped from
  the ceiling on its hose and is swinging. Thin mist hangs in the air under
  amber emergency lighting.

### Encounter results

`OutcomePanel.jsx` ("Encounter Outcome") shows the encounter's portrait
(Tier 0). These scenes go further and show **what happened**.

Path: `scene/outcome_<key>`. All are **scenes**. Results that share a key
share an image. Any combination not listed falls back to the Tier 0
portrait.

#### Computing the key

The key **cannot** be worked out from what `OutcomePanel` receives today
(`encounterType`, `choiceMade`, `success`):

- `choiceMade` is the name of the button the player clicked, not the choice
  the game resolved. A pirate **`flee`** resolves as `evasive` (from the
  initial, combat and negotiation panels), and **`surrender`** resolves as
  `accept_demand` (`chooseEncounterOption` in `managers/danger.js`).
- Some outcomes share choice and success and differ only in `costs`. If the
  player can't pay, `accept_demand` either seizes a passenger
  (`costs.kidnappedPassengerId`) or damages a ship system
  (`costs.hull | engine | lifeSupport`), and both have `success: false`. A
  `cooperate` inspection is `success: false` when goods are confiscated, but
  pick its image by the fine (`costs.isFine`), not by `success`.

`transformOutcomeForDisplay` (`src/hooks/encounter-outcome-display.js`) has
the raw outcome, so it computes an **`outcomeKey`** (or `null` for the
fallback) and returns it with the rest. `OutcomePanel` only reads it. In the
transform, treat a pirate `flee` as `evasive` and `surrender` as
`accept_demand`. The dev-admin preview (`panelPreviewData.js`) bypasses the
transform, so give its outcome fixture an `outcomeKey` by hand.

The **When** column below uses the resolved choice, after that mapping.

| Key | Tint | When | Outcome text |
|---|---|---|---|
| `pirate_escaped` | red | `evasive` success, or the lucky save for it | "Successfully evaded the pirates using evasive maneuvers." |
| `pirate_drove_off` | red | `return_fire` success, or the lucky save for it | "You drove off the pirates, but not before taking some hits." |
| `pirate_boarded` | red | `return_fire` failure | "Pirates boarded and took everything." |
| `pirate_hit` | red | `evasive` or `distress_call` failure; `accept_demand` when the player can't pay and a ship system is damaged | "Pirates scored hits on your hull." / "Pirates attacked while you waited." / "You couldn't pay. Pirates damaged your {system} before leaving." |
| `pirate_dump_cargo` | red | `dump_cargo` | "Dumped cargo to distract pirates and escaped safely." |
| `pirate_patrol` | cyan | `distress_call` success, or the lucky save for it | "Patrol responded to distress call and drove off the pirates." |
| `pirate_tribute` | red | `accept_demand` success (cargo or credits), or a successful `counter_proposal` | "Paid the pirates their demanded tribute and continued safely." |
| `pirate_passenger_taken` | red | `accept_demand` when the player can't pay and `costs.kidnappedPassengerId` is set | "You couldn't pay. The pirates seized your passenger, {name}." |
| `inspection_fined` | cyan | `cooperate` with `costs.isFine`; `bribe` or `flee` failure | "Restricted goods. There will be a fine." |
| `inspection_bribe` | cyan | `bribe` success | "The inspector pockets your credits and waves you through." |
| `inspection_flee` | cyan | `flee` success | "You punch the throttle and break away." |
| `distress_rescued` | amber | `respond` | "You helped the distressed vessel repair their engines." |
| `distress_ignored` | amber | `ignore` | "The decision weighs on your conscience." |
| `distress_looted` | red | `loot` | "You salvaged valuable parts from the distressed vessel. The crew will remember your betrayal." |

A clean `cooperate` inspection ("The inspector nods approvingly") uses the
existing inspector portrait, so it needs no new image.

`pirate_passenger_taken` is the darkest image in the game, and the darkest
moment. Keep it restrained: an empty passenger bunk is stronger than anything
violent.

#### Prompts

Use the scene base prompt with the tint from the table.

- **`pirate_escaped`:** A view from a small freighter's rear camera. A
  red-lit pirate ship falls away into the distance, its weapons fire missing
  wide, while the freighter's drive glow fills the foreground. Relief,
  speed.
- **`pirate_drove_off`:** A view from a small freighter's external camera.
  A damaged pirate ship turns away trailing smoke, while fresh scorch marks
  smoulder on the freighter's own hull in the foreground. Hard-won.
- **`pirate_boarded`:** The inside of a small freighter's cargo hold, empty
  and ransacked. Crate lids are thrown open, cargo straps hang cut, and an
  airlock door stands open onto red light. Loss.
- **`pirate_hit`:** The inside of a freighter cockpit as a hit lands:
  sparks burst from a console, a crack spreads across the viewport, and a
  red pirate ship looms outside. Shock.
- **`pirate_dump_cargo`:** A view from a small freighter's rear camera.
  Cargo crates tumble and spin away behind the ship, and a red-lit pirate
  ship has veered off to chase them. Cunning sacrifice.
- **`pirate_patrol`:** A view from a small freighter's external camera.
  Sleek, cyan-lit patrol ships arrive in formation, and a red-lit pirate ship
  turns to flee. Rescue, the cavalry.
- **`pirate_tribute`:** An open cargo-hold airlock. A few crates are being
  hauled across a docking tube toward a red-lit pirate ship, and a pirate's
  armoured silhouette waits at the far end. Humiliation, survival.
- **`pirate_passenger_taken`:** A small freighter's passenger cabin, empty.
  The bunk is unmade, a small travel bag is left behind on it, and the door
  stands open onto red light. Silence and loss. Nothing violent shown.
- **`inspection_fined`:** A crisp cyan-lit official console showing a stamped
  penalty notice as a glowing shape with a red seal (no readable text). A
  few confiscated crates are sealed with cyan tape beside it. Cold
  bureaucracy.
- **`inspection_bribe`:** A gloved official hand palming a small stack of
  credit chips across a console. The rest of the uniform is cropped out of
  frame, and cyan light glints off the chips. Furtive, corrupt. (This is
  the one scene where a hand is allowed; drop `hands` from the negative
  prompt.)
- **`inspection_flee`:** A view from a small freighter's rear camera. A
  cyan-lit patrol ship shrinks behind a long, overheated drive flare, and the
  hull vibrates and glows. Reckless escape.
- **`distress_rescued`:** A view from a small freighter's external camera.
  The freighter is docked beside a stricken civilian transport, with a
  bright tether between them, and the transport's engines are sputtering
  back to life. Warm amber light. Kindness.
- **`distress_ignored`:** A view from a small freighter's rear camera. A
  tiny blinking amber distress beacon recedes into the black behind the
  ship. Lonely, uneasy.
- **`distress_looted`:** A view from a small freighter's external camera.
  Salvage arms tear a glowing component from a crippled civilian transport,
  which is still blinking its distress beacon. Cold, predatory.

### Jump warning

- **Files:** `images/scene/warning_contested.png`,
  `images/scene/warning_dangerous.png` → `scene/warning_<zone>`
- **Kind:** scene
- **Tint:** amber for `contested`, red for `dangerous`
- **Where:** `DangerWarningDialog.jsx:98`, "Jump Warning", keyed by the
  destination's `getDangerZone()`. Safe systems don't show the warning.
- **Prompts:**
  - **`contested`:** A wormhole mouth glowing ahead of a small freighter's
    viewport. A distant patrol beacon blinks on one side and an unknown
    ship's running lights glint on the other. Uncertainty.
  - **`dangerous`:** A wormhole mouth glowing ahead of a small freighter's
    viewport. Drifting wreckage of a destroyed freighter floats on the
    approach, and a few red running lights wait in the dark beyond. Dread.

---

## Tier 4: the station

**Status: done.** All 11 images ship and are wired in. The station and
service scenes show as a 3:1 banner (`.scene-banner`) under the panel
heading, so the build script makes them 768 px rather than 384 px to keep
the crop sharp. The rumour and job-failed icons show as 48 px thumbnails.

### Station exteriors

`StationMenu.jsx` showed `<h2>{system.name} Station</h2>` and no art. The
game has **no station names or station data**: `star-data.js` only counts
stations (`st`), and 83 systems have one. So exteriors are keyed by the
system's **security zone** (`getDangerZone(systemId)`), which also controls
the docking fee and the danger rates.

All are **scenes**, tinted **green**, paths `scene/station_<zone>`.

- **`station_safe`:** A large, orderly, well-lit space station with ring
  sections, traffic lanes marked by beacon lights, and several freighters
  queued neatly at the docking arms. Busy, safe, a bit dull.
- **`station_contested`:** A mid-sized, patched-together station with extra
  modules bolted on at odd angles, flickering signage shapes and a mix of
  battered ships docked. Some lights are out. Rough but working.
- **`station_dangerous`:** A small, dark, half-derelict outpost built into a
  hollowed asteroid. It has a single working docking arm, weapons turrets,
  and a lot of the lights are dead. Get in, get out.

**Optional, later:** bespoke exteriors for the 10 NPC home systems (Sol,
Barnard's Star, Ross 154, Sirius, Epsilon Eridani, Tau Ceti, Procyon,
Luyten's Star, Alpha Centauri, Wolf 359), keyed by `systemId`, falling back
to the zone image. `npcs.md` already sketches each place ("Bore Station 7",
"Sol Central", "Eridani Hub", a chapel at Ross 154 Medical, a gambling den at
Wolf 359). That's 10 more images, and the zone images cover everything until
then.

### Station services

Each service panel gets a scene under its heading. All are
**scenes**, paths `scene/service_<key>`. Generate them as a set: the same
station style, in different rooms.

| Key | Panel | Tint | Prompt |
|---|---|---|---|
| `trade` | `TradePanel.jsx` | green | A busy station commodity exchange: stacks of crates, a cargo loader, and a big board of glowing price bars (no readable text). |
| `refuel` | `RefuelPanel.jsx` | green | A fuel dock: a thick fuel hose clamped to a freighter's port, a pressure gauge, and a frosted tritium tank. |
| `repair` | `RepairPanel.jsx` | green | A repair bay: a freighter hull panel half removed, a welding arc, and tools hanging on a pegboard. No mechanic in shot, so it doesn't contradict Rusty. |
| `jobs` | `MissionBoardPanel.jsx` | green | A battered station job board: rows of glowing job slips, a few torn off, and a cup of cold coffee on the ledge. |
| `info_broker` | `InfoBrokerPanel.jsx` | green | A dark booth at the back of a bar: a single lamp, a data terminal, and a closed folder on the table. |
| `upgrades` | `UpgradesPanel.jsx` | green | A ship outfitter's yard: spare engine parts, hull plates and a cargo pod on racks under work lights. |
| `finance` | `FinancePanel.jsx` | amber | Not needed: use Cole's portrait (Tier 0). |
| `ship_status` | `ShipStatusPanel.jsx` | green | Not needed: use the ship (Tier 1). |
| `cargo` | `CargoManifestPanel.jsx` | green | Not needed: use the ship (Tier 1). |

That's **6 new images**. The last three are covered by art from other tiers.

### Rumour alert

- **File:** `images/icon/rumor.png` → `icon/rumor`
- **Kind:** icon
- **Tint:** amber
- **Where:** `RumorAlert.jsx:44`, "Word of your illicit cargo is
  spreading..."
- **Prompt:** A small old-fashioned comms handset with faint curling sound
  waves coming from it, like a whisper. Uneasy, gossipy.

### Job failed

- **File:** `images/icon/job_failed.png` → `icon/job_failed`
- **Kind:** icon
- **Tint:** amber
- **Where:** the "Job Failed" modal in `StationMenu.jsx` (around line 155).
- **Prompt:** A crumpled job slip, torn in half, with a red stamp mark across
  it (no readable text).

---

## Tier 5: ship quirks and upgrades

**Status: done.** All 16 icons ship and are wired in as 48 px thumbnails
(`portrait-thumb`). In `ShipStatusPanel.jsx` they replace the ⚙ and 🔧
glyphs, and every `UpgradesPanel.jsx` card shows one beside the name.

### Ship quirks

`ShipStatusPanel.jsx` lists quirks with a ⚙ glyph (line 64). Quirks are the
ship's personality: a new ship gets 2–3 at random, and each has a joke in its
`flavor` text. A picture of each quirk makes every new game's ship feel
different.

All are **icons** (a close-up of one part of the ship), tinted **green**,
paths `icon/quirk_<id>`. The panel lists several beside their flavour text,
at icon size, where the scene prompt's scanlines and extra colours turn to
mud. Icons also match the upgrade icons in the same panel.

| Id | Name | Flavor | Prompt |
|---|---|---|---|
| `sticky_seal` | Sticky Cargo Seal | "You've learned to kick it in just the right spot." | A heavy cargo hatch, stuck half open, with a worn, dented, boot-shaped scuff on its lower edge. |
| `hot_thruster` | Hot Thruster | "The engineers say it's 'within tolerances.' Barely." | A single thruster nozzle glowing cherry red, with heat shimmer and a hand-painted warning stripe. |
| `sensitive_sensors` | Sensitive Sensors | "You've learned to tell the difference. Mostly." | A single round radar screen crowded with dozens of blinking blips, most of them clearly nothing. |
| `cramped_quarters` | Cramped Quarters | "At least you don't have to share." | A tiny crew bunk squeezed so tightly between two pipes that its mattress bends. |
| `lucky_ship` | Lucky Ship | "Knock on hull plating." | A worn pair of fuzzy dice hanging from a short chain. |
| `fuel_sipper` | Fuel Sipper | "One of the few things that actually works better than spec." | A gleaming, immaculately maintained drive core, the only clean thing in a grimy engine room. |
| `leaky_seals` | Leaky Seals | "You can hear the whistle when you're in the cargo bay." | A hull seam in the cargo bay with a faint plume of escaping air and a strip of tape over it. |
| `smooth_talker` | Smooth Talker's Ride | "People remember this ship. Usually fondly." | A battered cockpit dashboard panel plastered with faded, overlapping travel stickers (no readable text). |

### Upgrades

`UpgradesPanel.jsx` (Available, line 267; Installed, line 281) and
`ShipStatusPanel.jsx` (🔧, line 94) list upgrades as text. Upgrades cost the
player a lot of money; seeing the part makes buying it feel like a purchase.

All are **icons**, tinted **green**, paths `icon/upgrade_<id>`.

| Id | Name | Effect | Prompt |
|---|---|---|---|
| `extended_tank` | Extended Fuel Tank | +50% fuel capacity | A bulky, bolt-on cylindrical fuel tank with frost on its sides and heavy mounting brackets. |
| `reinforced_hull` | Reinforced Hull Plating | −50% hull degradation | A thick, riveted armour plate, dented but intact. |
| `efficient_drive` | Efficient Drive System | −20% fuel use | A compact drive unit with neat coils and a steady, gentle glow. |
| `expanded_hold` | Expanded Cargo Hold | more cargo space | A bolt-on cargo pod module with open clamps and a hatch. |
| `smuggler_panels` | Smuggler's Panels | 10 hidden cargo units | A hull wall panel swung open to reveal a hidden compartment behind it. |
| `advanced_sensors` | Advanced Sensor Array | see economic events one jump ahead | A dish-and-antenna sensor cluster with a glowing receiver. |
| `medical_bay` | Medical Bay | −30% life-support drain | A compact fold-out medical cot with a small diagnostic arm. |
| `range_extender` | Range Extender (quest) | one-way jump to Delta Pavonis | A bulky, hand-built prototype drive module with exposed wiring, warning stripes and a dangerously bright core. It should look like the device in `pavonis_hum`. |

---

## Tier 6: goods, events and jobs

**Status: done.** All 19 images ship. `GoodIcon` draws a 32 px commodity or
job cargo icon before a good's name in Trade (market, cargo and hidden
cargo), the Job Board, the Cargo Manifest, Info Broker market data,
Inspection, the cargo storage picker and the active jobs HUD. An economic
event's scene replaces the 📊 on System Info connections and, while the
event runs, replaces the Trade banner, with the event's details beneath.
Each Cole job's scene is the art of its offer narrative, shown on dock after
a high or critical heat checkpoint.

### Commodities

`TradePanel.jsx` lists goods as plain text (Market Goods, line 165; Your
Cargo, line 257; Hidden Cargo, line 376). Six icons make the market scannable
at a glance. All are **icons**, tinted **green**, paths
`icon/commodity_<id>`, from `constants.js:27`.

| Id | Prompt |
|---|---|
| `grain` | A sealed, bulging grain sack with a few kernels spilling from the top. |
| `ore` | A rough chunk of metallic ore with glinting veins, on a pile of rubble. |
| `tritium` | A heavy pressurised canister with a faint glowing window and frost on its valves. |
| `parts` | A small heap of machine parts: a gear, a bolt and a circuit board. |
| `medicine` | A white medical case with a simple cross shape on the lid and latches. |
| `electronics` | A stack of circuit boards and a small glowing chip on top. |

### Mission cargo

`MissionBoardPanel.jsx` shows cargo as text, with a "Discreet Delivery"
warning for illegal goods. Illegal cargo icons should look **shady**: worn,
unmarked, hidden. All are **icons**, paths `icon/cargo_<id>`, from
`constants.js:612`.

| Id | Tint | Prompt |
|---|---|---|
| `registered_freight` | green | A clean, standard shipping crate with stencilled stripe markings (no text) and a seal. |
| `diplomatic_pouches` | cyan | A locked leather courier pouch with an official wax-seal shape. |
| `scientific_samples` | green | A rack of sealed sample vials glowing faintly in an insulated case. |
| `unmarked_crates` | red | A plain wooden crate with every marking scraped off and a cheap padlock. |
| `prohibited_tech` | red | A sleek black device with a warning glow, wrapped in a tarp. |
| `black_market_goods` | red | A battered duffel bag, half unzipped, showing glinting contraband. |
| `sealed_package` | amber | A small box wrapped in plain paper and tied with string, with a gold seal shape. It belongs to Marcus Cole, so it should look expensive and wrong. |

### Economic events

`SystemPanel.jsx` (around lines 428–429) shows an economic event with a 📊
emoji. A scene shows what is happening at the station. All are **scenes**,
paths `scene/event_<id>`, from `game-events.js:19`.

| Id | Name | Tint | Prompt |
|---|---|---|---|
| `mining_strike` | Mining Strike: "Workers strike — ore and tritium in short supply" | amber | Idle mining drills and stalled ore carts in a station mining bay, with a picket-line banner shape (no text) hung across the entrance. |
| `medical_emergency` | Medical Emergency: "Outbreak requires urgent medicine" | amber | A station corridor with a quarantine barrier, flashing medical lights and stacked empty medicine crates. |
| `festival` | Cultural Festival: "Celebration drives demand for electronics and grain" | green | A station promenade strung with colourful lanterns and glowing decorations, with confetti in the air. |

### Cole's jobs

`cole-missions.js` has three jobs from Marcus Cole. They are the player
doing the villain's errands, and an image makes that unmistakable. All are
**scenes**, tinted **amber** (Cole's colour), paths `scene/cole_<key>`.

| Id | Name | Prompt |
|---|---|---|
| `cole_courier` | Sealed Package | The small paper-wrapped package with a gold seal from the `sealed_package` icon, alone on a freighter's console, lit from below. Ominous. |
| `cole_passenger` | Discreet Passenger | A freighter's passenger cabin with an expensive overcoat hung on the hook and a briefcase on the bunk. Nobody in shot. |
| `cole_intimidation` | Show of Presence | The player's freighter docking at a station, and through a lit window, dark silhouettes stepping back. Your arrival is the message. |

---

## Tier 7: stars

**Status: done.** All 9 images ship. `SystemPanel.jsx` shows the star as a
3:1 banner (`.scene-banner.star-banner`) above "Spectral Class", built at
768 px like the station banners. The crop sits at 35% from the top, because
the art places the star above the centre of the viewport. A thumbnail would
have hidden the white dwarf, which is a single point of light.

`SystemPanel.jsx:259` shows each system's spectral class as text. There are
135 stars but only 9 classes, so 9 images cover all of them. The image shows
**the star as seen from a cockpit viewport**, coloured by its class, so a
player learns that M stars are red and A stars are blue-white.

All are **scenes**, tinted **green** (in the cockpit frame only; the star
keeps its real colour), paths `star/<class>`. Each prompt starts with: "A
view from a small freighter's cockpit viewport, with a dim green-lit console
edge in the foreground,"

| Class | Count | Prompt (continued) |
|---|---|---|
| `M` | 84 | "a dim, deep-red dwarf star, small and smouldering." |
| `K` | 16 | "an orange star, warm and steady." |
| `G` | 6 | "a yellow-white star like the Sun, bright and familiar." |
| `F` | 1 | "a bright, white-yellow star, a little harsh." |
| `A` | 2 | "a dazzling blue-white star, blinding and huge in the viewport." |
| `D` | 6 | "a tiny, intensely bright white dwarf, a hard point of light." |
| `T` | 14 | "a barely glowing, dark magenta brown dwarf, more planet than star." |
| `L` | 2 | "a dull, deep-red brown dwarf with faint cloud bands." |
| `Y` | 4 | "a cold, dead-dark brown dwarf that gives off no light of its own: a large round black disc above the centre of the viewport, blotting out the dense starfield behind it, its edge traced by the faintest thin rim of dull maroon heat-glow and a few pale, frosty streaks of high cloud catching distant starlight. Eerie, silent and cold. The emptiest thing in the sky." |

The class is the first letter of the `type` field in `star-data.js`.

---

## Tier 8: achievements

**Status: done.** All 6 badges ship. `AchievementsList.jsx` shows one
badge per category, beside its heading, rather than one per achievement, which
would repeat each badge four times. The badge's border shows the highest tier
unlocked (bronze, silver, gold, then glowing phosphor green), and a category
with nothing unlocked is greyed out. `AchievementToast.jsx` shows the badge
with the border of the tier just unlocked.

`AchievementsList.jsx` shows a ✓ beside unlocked achievements, and
`AchievementToast.jsx` shows "Achievement Unlocked!" in text. There are 24
achievements in 6 categories of 4 tiers each (`achievements-data.js`).

Make **6 category badges, not 24**. The tier (1–4) is shown with CSS: a
bronze, silver, gold or phosphor-green border, or a row of pips. A category
with nothing unlocked shows its badge greyed out. Painting 24 near-identical badges
wouldn't add fun.

All are **icons**, paths `badge/<category>`. Use the icon prompt, but add
"designed like an embroidered spacer's patch, round, with a stitched border".
These echo Captain Vasquez's route patches.

| Category | Tint | Achievements | Prompt |
|---|---|---|---|
| `exploration` | green | First Steps → Galaxy Wanderer (systems visited) | A round patch with a star chart and a dotted route line between stars. |
| `trading` | amber | Petty Cash → Tycoon (credits earned) | A round patch with a stack of credit chips and a crate. |
| `social` | green | First Friend → Beloved (NPCs at Trusted) | A round patch with two hands clasped in a handshake. (The patch shows hands; drop `hands` from the negative prompt.) |
| `survival` | green | Rookie Pilot → Void Walker (jumps made) | A round patch with a small freighter diving into a wormhole swirl. |
| `danger` | red | Survivor → Unkillable (encounters survived) | A round patch with a cracked hull plate and a skull shape. |
| `moral` | green | Picking Sides → Legend (karma) | A round patch with a balance scale, one side light and one side dark. |

---

## Tier 9: cultural regions

**Status: not done (art pending).** The code ships first. None of the 9
images exists yet. Where the code uses them:

- **Icons:** `SystemPanel.jsx`, the region row, shows the emblem at 48 px
  (`portraitStyles.portraitThumb`) beside the region's name. Until the file
  lands the row shows no emblem.
- **Scenes:** `narrative-events.js`, the `dock_region_*` events, one first-dock
  event per region. Sol's event reuses `encounter/inspection`, so it needs no
  new image.
- **Asset test:** `tests/unit/portrait-assets.test.js` lists the four scenes in
  `PENDING_ART`. Each entry is skipped and asserted still missing, so the
  suite fails when a file lands until you delete its line from the set.

Five regions: Sol Sphere is the crowded, regulated core with the big labs;
the Centauri Cluster is frontier farms; the Sirius Compact is wealthy and
buys longevity; the Eridani Federation is union yards, where industry burns
fuel; the Outer Reach is frontier fuel, where things keep breaking.

### Region emblems

All are **icons**, tinted **green**, paths `icon/region_<id>`. Each is a
badge-like emblem, one object, in the same camera angle as the Tier 6 icons.
The text-free rule applies: no letters on the emblem.

| Id | Prompt |
|---|---|
| `sol_sphere` | A round brass seal of a small sun inside a ring of concentric orbits, stamped like a customs permit. |
| `centauri_cluster` | A wooden harvest crest: three sheaves of grain bound over a pair of close twin stars. |
| `sirius_compact` | A polished gilt medallion of a bright star over a stack of coins, with a ribbon. |
| `eridani_federation` | A scuffed steel union badge: a gear crossed with a wrench, with a hard hat on top. |
| `outer_reach` | A battered, dented tin tag with a single crooked star scratched into it and a loose bolt. |

### Region dock scenes

All are **scenes**, tinted **green**, paths `narrative/scene_region_<id>`.
They are the art for the first-dock events in `narrative.js` (keys
`dock_region_*`). No person is shown (see Scenes with a person in them).

#### Centauri Cluster

- **File:** `images/narrative/scene_region_centauri.png`
- **Canon:** "The Centauri Cluster runs on harvest. A long table is set on
  the dock apron, loaded with fresh bread and tubers." A farmer says: "Sit.
  Eat. Nobody trades hungry out here."
- **Signature detail:** a long rough table of bread and tubers on the dock
  apron, beside a docked freighter.
- **Prompt:** A long rough wooden table set on the apron of a frontier space
  dock, loaded with loaves of fresh bread, baskets of tubers and steaming
  bowls. A battered freighter waits behind it and crop domes glow in the
  distance.

#### Sirius Compact

- **File:** `images/narrative/scene_region_sirius.png`
- **Canon:** "Sirius Compact money has a way of turning every dock into a
  party. Tonight it is a gala, glass in every hand." A steward says: "The
  Compact toasts all visitors. Do join us."
- **Signature detail:** a rich gala on the dock, with a single scuffed
  trader's boot at the edge of the polished floor.
- **Prompt:** A glittering gala on a space dock: a polished floor, a long
  table of champagne flutes and silver trays, chandeliers and a banner of a
  bright star. At the edge of the floor, a lone scuffed work boot and a
  grimy cargo crate look out of place. No people.

#### Eridani Federation

- **File:** `images/narrative/scene_region_eridani.png`
- **Canon:** "Union pickets ring the yard gate. They are not blocking it
  exactly, just standing very close." A picket says: "Federation yards are
  on a work stoppage. Respect the line, spacer."
- **Signature detail:** a row of picket signs (blank) and hard hats at the
  shipyard gate.
- **Prompt:** The gate of a big orbital shipyard, with a row of blank picket
  signs on sticks and hard hats set along a painted line on the deck, as if
  a crowd had just stepped back. Cranes and a half-built hull loom behind,
  idle.

#### Outer Reach

- **File:** `images/narrative/scene_region_outer_reach.png`
- **Canon:** "Nobody in the Outer Reach asks what you carry. A man leans on a
  crate by your airlock, hands visible." He says: "Got a thing needs moving.
  Don't ask what. Don't ask who."
- **Signature detail:** a shadowed figure by a crate at the airlock. Show him
  only as a silhouette. He is a **variant of a background figure**: use the
  scene prompt and drop `person` from the negative prompt.
- **Prompt:** A dim, patched-up airlock corridor on a frontier dock, with a
  sparking conduit and a leaking pipe. A figure in a long coat is a dark
  silhouette, leaning on a plain crate beside the hatch, hands open and
  visible.

---

## Not proposed

- **Every system's station.** 83 systems have stations and there are no
  station names to work from. The three zone exteriors cover them all.
- **Commodity price trends** or other charts. The UI already does this in
  text and bars; art adds nothing.
- **Tanaka quest stage cards.** `quest-definitions.js` names each stage
  ("Field Test", "Rare Materials", "The Prototype", "Personal Request",
  "Final Preparations"), but no UI shows those names. Art would need a new
  screen first. If one is ever built, the Range Extender icon and
  `pavonis_hum` can be reused.
- **Ship-naming suggestions.** `ShipNamingDialog.jsx` could show the Tier 1
  ship. That's free, so add it if you like, but it doesn't need new art.
- **Captain's Briefing sections** other than "Your Ship". The ship image is
  enough; illustrating every section would turn the briefing into a
  slideshow.
- **The player's face.** The player is never shown anywhere in the game, and
  it should stay that way.

---

## Inconsistencies found

These came up while writing this brief. None are fixed here.

1. **Distress call fields are never set.** `DistressCallPanel.jsx` reads
   `severity`, `vesselType`, `crewCount` and `timeElapsed`, but `distress.js`
   doesn't set any of them, so every call shows its fallbacks: "moderate",
   "Civilian Transport", "3-5 persons", "2.3 hours". (The "Unknown
   Emergency" type label is already noted in `npcs.md`.)
2. **Combat intensity is never set.** `CombatPanel.jsx` styles a "Combat
   Intensity" of `light | moderate | heavy | intense`, but only the dev
   preview data sets it. In play it always reads `moderate`. (Fixed: the
   row is now "Threat Level" and shows the crew's tier.)
3. **The station header ignores the station's name.** NPCs live at named
   stations ("Bore Station 7", "Sol Central", "Eridani Hub" and so on, in
   `npc-data.js`), but `StationMenu.jsx:75` always shows "{system.name}
   Station".
4. **The epilogue's Tanaka section can be left out.** Its variants need her
   rep at ≥ 90 or ≥ 60, and there is no default. Reaching the final stage
   needs rep 90, so this only happens if her rep falls after that. If that
   can't happen, the ≥ 60 variant is dead text.

---

## Wiring notes

- Everything goes through `getPortraitUrl(category, key)` and `<Portrait>`,
  which already hides missing art. **Images can ship one at a time**: wire
  the `<Portrait>` first and the panel shows nothing until the file lands.
- For the asset test: `tests/unit/portrait-assets.test.js` fails if a key
  the game uses has no file. Extend it as each category is wired, so a
  rename can't silently drop an image.
- Keys come from data the panels already have: `encounter.type`,
  `threatLevel`, the `outcomeKey` from `transformOutcomeForDisplay` (see
  [Computing the key](#computing-the-key)), `getDangerZone(systemId)`, the
  quirk and upgrade ids, commodity and cargo ids, the economic event id, the
  first letter of a star's `type`, the achievement category and the karma
  bucket. None of them needs new game state.

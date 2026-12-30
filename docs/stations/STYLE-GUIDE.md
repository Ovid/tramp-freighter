# Station models: style guide

This is the art direction for replacing Tramp Freighter's 47 station paintings with
real-time 3D models, built in Blender and drawn by the game's own three.js. Each
station also has a page of its own, linked from [the table](#the-47-stations).

Budget figures and settings are marked **measured** (read from the mockup or the repo)
or **target** (a choice, not yet tested). The sizes, spin rates, and proportions on the
station pages are all targets. The mockup has never run on a real phone or an ordinary
laptop, so no speed on those devices is measured.

All 47 stations are built. Start from their scripts and the shared kit, not from the
mockup, which was a local file and isn't in the repo.
[`scripts/stations/NOTES.md`](../../scripts/stations/NOTES.md) says how to add a station,
and where these guides turned out to be wrong.

## The look

**A real place, photographed by someone who works there.** Build each station as if an
engineer had to make it stand up to spin, vacuum, and forty years of careless
docking. Then light it with one star, and let much of it fall into shadow.

Three things make it beautiful, in this order:

1. **One big, clear shape.** You can name it in a few words before you see any detail.
2. **One hard light, with real darkness beside it.** The line between lit hull and
   black shadow does more for a station than any texture.
3. **Tiny warm windows.** They give the scale, and they say people live there.

**It still has to be this game.** The portraits of the people beside it are painted, in
olive, stone, ochre, and rust. The model stays in the same world by sharing their
colors and their wear, not by faking brush strokes. Hold a frame of the model beside a
portrait: if the model looks cleaner, bluer, or shinier than the person, it's wrong.

### Where this departs from the old style block

The old block was a local file, `scratch/station-images/station-images.md`, which isn't in the repo.

| The old block says | We now do | Why |
|---|---|---|
| Hand-painted, visible brush strokes | Real materials, with baked wear and shading | Brush strokes on a turning object swim and smear |
| Avoid photorealism and 3D render | Aim for realistic, within a muted palette | The newer brief asks for realistic, scientifically accurate stations, and it wins |
| Bold dark outlines | Faint panel seams, and edges that catch the light | Black outlines made the mockup's ship look like a cartoon |
| CRT scanlines | None on the model | Scanlines shimmer when the picture moves |
| All four edges fade to black | On desktop, the sky fills the window. On phones, the lower edge still fades | The sky is the frame now |
| Dark bottom third | Kept as a rule for composition: nothing bright behind the text | The panels and headings sit there |
| About 16 muted colors | Kept, with hex values below | This ties the model to the portraits |
| One light source from one side | Kept, and the source is now a real star in the sky | It explains the shadows |
| Window dots, tiny ships, no text, and no people | Kept | They hold the scale |
| Nothing upright through a window (rule 10) | Kept, except at L 372-58, where we look along the axle | There, seeing the villa hang overhead is the point |

## Shape language

- **One dominant mass,** two or three supporting ones, and small clutter that covers no
  more than a tenth of the surface.
- **Chunky, but at the right scale.** Thick rims and stout spokes are fine. Big windows,
  big rivets, and big doors are not: they shrink a station to a toy.
- **Chamfer what is thick.** Round only the edges of parts thicker than about 0.12 units
  (**measured** on the mockup's ship, where rounding everything took about 29,000
  triangles, and this took 8,600 and looked the same).
- **Repair shows as shape.** A patch stands proud of the hull, a missing plate leaves a
  hole with structure behind it, and a replaced section is a slightly different size.
- **Straight things are straight.** Cables under load are taut, and beams don't sag.
  Only slack cable in weightless places curves, in loops that hang nowhere.
- **Balance is visible.** Whatever spins has a matching weight opposite.

## Which way is up

This is the rule most often broken, so check it first on every model.

### On anything that spins

Spin pushes people away from the axle. So **down is outward, and up points at the axle**.

- **Floors** are on the outermost side. The outer face of a rim is the underside of a
  floor, so it is solid and ribbed, and has no windows. The one exception is an O'Neill
  cylinder (7), whose real design sets three glass strips into the floor.
- **Windows** go in the flat side walls, or in the roof as skylights facing the hub.
- **Doors, buildings, trees, lamp posts, and tanks** stand on that floor with their
  tops toward the axle. On the far side of a wheel, they hang upside down in the
  picture. That is correct.
- **On an arm, a cable, or an end-over-end hull,** decks stack along the arm, so rows of
  windows run across it, never along it.
- **A loose or snapped cable** trails outward, away from the axle.
- **Docks sit on the axle**, at its ends, on a part that doesn't turn. Ships arrive nose
  first along it. Nothing docks on a rim, or on the side of a hub where spokes sweep past.

### On a moon or a planet

Up is away from the ground. Landers stand on legs on a pad, and shadows fall across the
ground from the star. In a planet's sky, things hang from whatever holds them up.

### Where nothing spins

There is no up. Give a weightless yard no floor and no railing that implies one. Put
equipment on every side, and turn some of it to odd angles.

### Asteroids never spin

Most are loose rubble, and spinning one fast enough to be useful would break it apart.
**The rock stays still, as a shield, and a steel station inside or around it does the
turning.** In the model, the rock is a separate object that is never rotated.

**G9-38 (76) is redesigned for this reason.** Its brief swings two netted asteroids end
over end on a cable. Now both rocks are still, threaded on a fixed axle like beads on a
skewer, and only a light pair of cabins swings on cables between them. The rocks shield
the cabins from both ends. The cheap gravity, the nets, and the snapped strand all
survive. See [its page](station-76.md).

### The limits

- At most 2 turns a minute, and at least 150 m across.
- A drum's depth along its axle is under two thirds of its width, or it will tumble.
  Two cases may break this: a linked pair turning opposite ways (Sirius), and a sphere
  with a heavy belt (Ross 248).
- Anything long and thin, such as a train of fuel pods, doesn't spin.
- A station whose spinning part is more than 1 km wide carries flat radiator panels on a
  still part, edge-on to the star. That means 0, 15, and 91. Sirius (7) is the exception:
  it has almost no triangles to spare on phones. A smaller one, such as L 372-58 (32),
  needs none, unless its own page asks for them.

## Materials and wear

Everything is matte. In the mockup, low roughness blew out to white under Sol, so
**roughness starts at 0.85 and metalness at 0.08** (**measured**: the mockup's values).

| Material | Base color | Roughness | Metalness | Used for |
|---|---|---|---|---|
| Painted plate | `#bfb39b` | 0.85 | 0.08 | Most hulls |
| Bare steel | `#8e9089` | 0.75 | 0.25 | Eridani, structure, and repairs |
| Dark polished plate | `#3a3b39` | 0.80 | 0.30 | Sirius Compact. At 0.60 it blew out to white |
| Brass | `#a8843f` | 0.55 | 0.60 | Thin bands in Sirius Compact |
| Frosted glass | `#c9cdbd` | 0.90 | 0.00 | Skylights and lamp panels, lit from inside |
| Mirror | `#a9aca6` | 0.42 | 0.35 | Reflectors only, faceted so that each flat catches light alone. More metal than this comes out black, because space gives it nothing to reflect |
| Coated fabric | `#c9b894` | 0.95 | 0.00 | The inflatable ring and the balloon |
| Frosted tank | `#d3d6ce` | 0.90 | 0.00 | Outer Reach fuel, frosted evenly on all sides |
| Rock and dust | `#6b6153` | 1.00 | 0.00 | Asteroids and moons |
| Dirty ice | `#9aa5a6` | 0.80 | 0.00 | Lalande 25372 |

All but the painted plate, the dark plate, and the mirror are **targets**. Those last two
were settled by building Sirius.

**Wear has causes.** Edges are worn where things rub. Grime gathers at seams and round
docks. Micrometeorite pocks are scattered evenly over whatever faces open space. Where
there is no weight, nothing runs in streaks. On a spinning rim, streaks run *outward*,
away from the axle. Bare iron doesn't rust in vacuum, so the rust colors outside are
primer, old paint, and ore dust.

### By region

| Region | Plates | Accent | Lamps |
|---|---|---|---|
| Sol Sphere | Cream, orderly, with painted lane lines | Pale stone | Even warm white, `#ffe2b0` |
| Centauri Cluster | Ochre and cream, with greenhouse glass | Leaf green, only behind glass | Soft yellow-green, `#c9d68a` |
| Sirius Compact | Dark polished plate | Thin brass | Gold, `#f2b34a` |
| Eridani Federation | Bare steel and exposed girders | Hazard stripes | Orange work lamps, `#f08a35` |
| Outer Reach | Salvage in odd, faded colors | A few cream or rust patches | Few and weak amber, `#c98a3c`, and one pale-blue fuel lamp, `#a9cfe0` |

### By security

- **Safe** (0, 1, and 4): every lamp lit, and repairs neatly painted.
- **Contested** (the rest of the first four regions): visible patches, and roughly one
  window in eight dark.
- **Dangerous** (the Outer Reach): roughly three windows in four dark, one working dock,
  and at least one small gun turret.

## Palette

The first six are **measured**, converted from the values in the mockup's `build.py`.
The two interface colors are **measured** from `css/variables.css`. The rest are
**targets**.

| Color | Hex | Where |
|---|---|---|
| Cream plate | `#bfb39b` | Main hull |
| Pale cream | `#cec5af` | Newer plates, trim |
| Steel gray | `#8e9089` | Structure, patches |
| Near-black steel | `#4b4d4b` | Recesses, undersides |
| Rust primer | `#a2653f` | Old panels |
| Burnt orange | `#bc6f30` | Small markings |
| Olive plate | `#7b7a58` | Salvage, freight |
| Ochre plate | `#b08a4a` | Centauri |
| Stone | `#8a8270` | Moon buildings |
| Soot | `#26241f` | Furnaces, burns |
| Crop green | `#7f9355` | Behind glass only |
| Hazard stripes | `#c79a32` on `#1f1f1b` | Eridani |
| Beacon red | `#d2402c` | Beacons only |
| Night sky | `#050a08` | The darkest sky, slightly green to match the interface |
| Interface text, for comparison | `#ece5d3` | No hull may be lighter than this |
| Interface accent, for comparison | `#e9a23b` | Window amber sits near it |

Lamps are brighter than white in the renderer, so that they glow. The mockup's amber is
(1.7, 0.95, 0.27) and its beacon (2.2, 0.16, 0.1), both **measured**.

## Light by star type

The star is the only strong light. A faint fill keeps the shadow side readable: start
from the mockup's fill at half strength (**target**), because the mockup's shadows are
softer than vacuum allows.

| Type | Disc | Light on the hull | Strength (Sol = 1) | Stations |
|---|---|---|---|---|
| G | `#fff1d8` | `#ffe9c4` | 1.0 | 0, 1, and 31 |
| F | `#f8f7ff` | `#f2f3ff` | 1.15 | 19 |
| A | `#cad7ff` | `#a9c4ff` | 1.2 | 7 and 75 |
| K | `#ffd9a0` | `#ffbe72` | 0.9 | 13, 63, 73, and 91 |
| M0 to M6 | `#ffa050` | `#ff9650` | 0.8 | All the others |
| M6.5 to M9 | `#ff8438` | `#ff7e3a` | 0.55 | 27, 35, 42, 50, 52, and 67 |
| White dwarf | A point, `#f4f7ff` | `#e4ebff` | 1.0, with the sharpest shadows | 55 |
| Cool white dwarf | A point, `#fff6e6` | `#fff0d9` | 1.0, with the sharpest shadows | 49 |
| Brown dwarf (L) | `#7a3040`, with cloud bands | `#8a3a4c` | 0.2 | 64 |

G, K, A, and the red dwarfs' disc are **measured** (the mockup's colors). The rest are
**targets**. The mockup lit red dwarfs with `#ff7a34`, which drowned the hull colors, so
it is softened here to `#ff9650`. Strength is how the picture is exposed, not physics: a
station chooses its orbit, and an eye adapts.

- **No star is green, and no red dwarf is red.** They glow like an old light bulb.
- **The disc is small:** at most 1/25 of the frame's width. A white dwarf is a point. Only
  DENIS 0255-47's brown dwarf may be larger, because that station huddles close.
- **A distant companion is a bright point,** never a second disc.
- **Flares** are blue-white, `#bfd4ff`, and small.
- **Light beams are invisible.** Show the lamp and what it hits.

## The sky

- **On desktop, the sky fills the window behind the panels.** The shot is framed for the
  old square, and the rest is drawn around it with `camera.setViewOffset()`, so the
  station keeps its place. On phones, it stays in its 16:10 frame.
- **The sun is fixed in the sky, exactly where the light and shadows come from.** It never
  follows the camera. Facing the sun therefore means facing the station's dark side.
- **The opening view shows the lit side,** with the sun behind the camera and out of
  frame. BD+20 2465 (65) is the exception, because what its shield hides is its subject.
- **A sideways turn alone must bring the sun into view.** Phones can only drag sideways.
  The camera circles a level axis from 10 degrees up, and the sun stands 4 degrees above
  level (**measured** from the mockup). Every station keeps to that, whatever angle its
  axle hangs at. On the phone the camera circles from 2 degrees up, because the crop would
  cut off the sun from 10. The viewer tips the station by the other 8, so its page's angles
  give the same opening picture on both. A moon's ground can't tip, so a moon settlement
  is seen from about 5 degrees up in both frames. If a page sets its own phone camera, its
  height and the sun's must add up to well under 10 degrees. L 1159-16 (50) and Wolf 1061
  (45) are the exceptions, because both must look down into a hole. The sun may stay out
  of view there.
- **Stars crowd toward a faint Milky Way,** as in the mockup: 4,200 points and one
  painted cube map (**measured**), shared by all stations. No nebulas, no colored
  clouds, and no asteroids drifting by. Real belts look empty.
- **On a moon,** the ground runs to a near horizon with low hills all the way round, and
  the sky starts above it.

## Camera and motion

- **Lens:** 32 degrees tall (**measured**). A long lens makes things look large. A wide
  one makes them look like models on a table.
- **"Hang" on a station's page** is the angle between the axle and the camera's own up.
  The mockup's wheel hangs at 34 degrees. At 90, the axle lies level.
- **Desktop:** the station fills 70 to 85 percent of the old square's width, with its
  center slightly above the middle.
- **Phone, 16:10:** the crop takes 19 percent off the top and bottom of the square
  (**measured**), so reframe tall subjects instead of cropping them. The thing to
  remember sits between 20 and 60 percent of the way down the square.
- **Drag to turn, no zoom.** The camera goes all the way round, except at 35, 45, 78,
  and 82, where rock or the rail is in the way and each page sets the limits. It never passes below ground
  level on a moon, or right over a pole.
- **Spin at the true rate.** Every page gives it. Two turns a minute is one turn in 30
  seconds, which is a calm speed. Still parts stay perfectly still, because the contrast
  shows that the rest is turning.
- **Little else moves.** A beacon, a visiting ship creeping in, a lift car. Light changes
  slowly: abrupt flicker looks like a rendering fault.
- **Reduced motion:** nothing moves by itself, and beacons stay lit. Dragging still works.
- **Visiting ships:** at most five. Tugs and barges are 30 to 60 m long, and nose in at
  the dock. Boxy landers are about 10 m long, so that they don't dwarf a moon base's
  modules. **Never the player's ship:** no cream freighter with two
  nacelles and an orange panel. There is no undocking scene.

## Shared parts and tiles

**Store each repeated part once, and place it many times.** The mockup's `kit.py` does
this: 10 stored shapes, copied into place from a table, with shading baked once per part.
A single hull tile is then laid across the whole station, so that copies don't look alike.

### Surface tiles, downloaded once and used everywhere

| Tile | Size | Used by |
|---|---|---|
| Hull plating | 27 KB (**measured**) | Everything built |
| Rock | 48 KB (**target**) | 32, 49, 55, 76, 82 (recolored as ice), and rocky moons |
| Dust and gravel | 48 KB (**target**) | All the moon settlements except 82 |

Fabric, foil, and ice reuse these tiles with a different color and scale. The hull tile
is large, irregular plates, in place of the mockup's brick pattern.

### Parts library

| Part | Used for |
|---|---|
| Rim section, 10 degrees, three widths | Wheels and rings |
| Spoke, solid and lattice | Wheels, arms, and masts |
| Girder bay | Trusses, cages, cranes, and the launch rail |
| Cable with end fitting | Tethers, nets, and balloon rigging |
| Hub, with bearing collar | Anywhere a still part meets a turning one |
| Dock: one bay, three bays, and round collar | All docks |
| Cabin module | Hexagon, cogwheel, and moon bases |
| Window strip, and single window | Everywhere, as one instanced shape |
| Tank: sphere, and capsule | Fuel, silos, and organ pipes |
| Dome, small and large | Moon bases |
| Machine arm | Yards, factories, and docks |
| Radiator panel | Spinning parts more than 1 km wide, and the foundry (48) |
| Turret | The Outer Reach |
| Lander, tug, and barge | Visiting ships |
| Beacon, work lamp, and dish | Small clutter |

A part travels with the station that uses it, unless three or more stations share it
unchanged. Then it belongs in a common file, like the tiles.

## Budget for phones and weak laptops

| What | Limit | Status |
|---|---|---|
| Download per station, without shared tiles | At most 150 KB | **Target** |
| The mockup's station, for comparison | 121 KB, or about 77 KB with gzip | **Measured** |
| Today's painting, for comparison | 61 KB on average, 110 KB at most | **Measured** |
| Shared tiles, all three | At most 150 KB, once | **Target** |
| Stored triangles per station | At most 2,500 | **Target** (the mockup stores 1,196) |
| Drawn triangles, desktop | At most 60,000 | **Target** (the mockup draws about 13,200) |
| Drawn triangles, phone | At most 25,000 | **Target** |
| Baked texture per station | One, 1024 pixels square | **Measured** in the mockup |
| Textures in memory | At most four at 1024 pixels, plus the sky | **Target** |
| Pixels drawn, fast desktop | At most 8 million | **Measured**: 60 fps on an M1 Max, against 53 uncapped |
| Pixels drawn, weak laptop | At most 2 million | **Target** |
| Pixels drawn, phone | About 0.3 million, at up to 1.5 per CSS pixel | **Measured** setting, untested on a phone |
| Shadow map, desktop and phone | 4096 and 2048 pixels | **Measured** settings |
| Shadow map, weak device | 1024 pixels, or none | **Target** |
| Glow | One pass, on lamps and the star only | **Measured** in the mockup |
| Frame rate | 60 on desktop, and 30 on phones and on battery | **Target** |

The cost is pixels, not triangles: edge smoothing and glow dominated in the mockup.

### What gets dropped, in order

Watch the frame rate for two seconds (**target**). If it falls short, drop one step, wait,
and measure again. Never climb back during the same visit, or the picture will pulse.

1. Resolution: down to 1 pixel per CSS pixel, then to 0.75.
2. Glow. Lamps stay bright, without a halo.
3. Edge smoothing, from 4 samples to 2.
4. Moving shadows: draw the shadow map once a second, then once only.
5. Small things, listed on each station's page.
6. Frame rate: 30, then 20.
7. The 3D view itself. Show the painting.

The order is reasoning, **not measured**. The thing to remember on each page is never
dropped before step 7.

### When to show the painting

- While the model loads, and until its shaders are compiled.
- When WebGL is missing, the context is lost, or the model fails to load.
- When step 7 is reached, or the browser asks to save data.
- When the first frame takes more than 3 seconds to appear (**target**).

**The model downloads when the player reaches the system, before docking.** By the time
they dock, it should be ready. Shared tiles come with the first one. Let the browser's
cache keep the files. Never put them in `localStorage`, where the saves live.

## What to avoid

- Windows, doors, or lights on the outer face of a spinning rim
- Buildings or trees upright on the screen instead of pointing at the axle
- A spinning asteroid, or a dock on a rim
- Big windows, big rivets, and anything else that makes it look like a toy
- Shine, lens flare, neon, nebulas, and a green or red star
- Black cartoon outlines, scanlines, and brick-pattern plating
- Visible light beams, billowing smoke, flames, or icicles in vacuum
- Wings, tail fins, and streamlined ships
- Text, logos, people, or a red cross
- The player's ship
- Bright ground or bright hull behind headings and panels
- Two overlapping faces at the same height: they flicker

## The 47 stations

Of the paintings, 21 show a station from outside, 16 show an interior, nine show a moon,
and one shows a planet's sky. The 16 interiors all get a new outside view. **Names,
stories, and game text stay.** The look is kept only where it is also believable.

| Id | Name | Type | Real-world concept | Kept from the painting | Dropped or changed |
|---|---|---|---|---|---|
| 0 | [Sol (Sol Central)](station-0.md) | Stanford torus | Stanford torus, NASA summer study, 1975 | The plain six-spoke wheel, cream plates, red beacons, and full lighting | Windows on the rim's outer face, the tall masts on the rim, and the green sky glow |
| 1 | [Alpha Centauri (Centauri Station)](station-1.md) | Triple torus | The "multiple torus" from the NASA summer study, 1975 | Three wheels on one axle, ochre and cream plates, the crowded dock, and the bright companion | Windows on the outer rims, eight identical spokes on every wheel, and the drill-shaped end cap |
| 4 | [Barnard's Star (Bore Station 7)](station-4.md) | Hexagon ring | The rotating hexagon studied by NASA Langley and North American, 1961 | The hexagon, three spokes, derrick, drill bit, three-bay dock, and full lighting | The star drawn as a four-pointed spike, and window dots as large as doors |
| 5 | [Wolf 359](station-5.md) | Moon settlement | A lunar base of stacked pressure modules around a landing field | The stacked modules, the hangar, the three signs, the landers, and the dish | The ship with a tail fin, the wet reflecting floor, the control tower's sloping glass, and the green light over everything |
| 6 | [Lalande 21185](station-6.md) | Moon town | A domed lunar settlement with a central air plant | Three stacks, brass-trimmed domes, gold windows, and the strings of founding-day pennants | The billowing smoke, which becomes one thin, straight, quickly fading jet, and domes with house-sized doors |
| 7 | [Sirius (Sirius Exchange)](station-7.md) | O'Neill cylinders | O'Neill's Island Three, a linked pair turning in opposite directions, 1976 | The twin cylinders, brass bands, mirrors, land behind glass, and one dark window | Ships big enough to see, mirrors lying flat beside the hull, and sky-blue reflections in the glass |
| 9 | [L 726-8](station-9.md) | Radial arms | NASA's radial-arm station studies, 1960 | Five arms, cabin blocks, pods on rails, signal lamps, and one dark arm | Ships attached round the side of the hub, and window bands running the wrong way on two of the blocks |
| 11 | [Ross 154 (Ross 154 Medical)](station-11.md) | Nested rings | A variable-gravity hospital: concentric rings on shared spokes | The park with one tree, as a green skylight, the ward windows, and one small arched window lit like a candle for the chapel | The interior view, the tall vaulted corridor, and the wide stone floor |
| 12 | [Ross 248](station-12.md) | Bernal sphere | Island One, O'Neill's version of the Bernal sphere, 1976 | The sphere, the heavy belt, mirror collars, frosted polar windows, and the gray patch | Lit windows scattered over the ball, where they would be in the floor, and a docked ship a tenth as long as the station |
| 13 | [Epsilon Eridani (Eridani Hub)](station-13.md) | Ring of modules | The proposed Voyager Station, with separate modules bolted around one ring | The cogwheel, four spokes, hazard stripes, window bands, and the faint dust band | More teeth than twelve, smooth lids on the teeth like tiles, and ships docked round the side of the hub |
| 14 | [Lacaille 9352](station-14.md) | Weightless shipyard | An orbital dry dock, an open truss built around the hull it holds | The open cage, ribs, clamps, strapped plates, the welding arc, and loops of loose cable | The view from inside, sparks that curve and fall, and corner plates as large as houses |
| 15 | [Ross 128](station-15.md) | Stanford torus with its mirror | The full 1975 Stanford design, with the great tilted mirror that Sol leaves out | The farm ring, seen as green and gold light in the roof, the patched panes, and the warm lamps | The interior view, with its farmhouses, orchard, and winding path |
| 16 | [L 789-6](station-16.md) | Three-armed drums | A radial-arm station with a habitat drum on each arm, after NASA's studies of 1960 | Three drums on three arms, two window bands, the shabby drum, and three stars | Round hatches in the middle of the drums' bottom floors, and a docked ship as long as an arm |
| 19 | [Procyon (Procyon Depot)](station-19.md) | Dual-spin depot | A dual-spin spacecraft: a still work platform joined to a spinning body | The hull in clamps, jointed work lamps, floating tools, and the gilded concert-hall door with fresh pale seals | The view from inside, and girders that read as a floor |
| 23 | [Struve 2398](station-23.md) | Dumbbell | A tumbling dumbbell station, two habitats turning end over end on a beam | Two sliced blocks, the girder, the middle port, and two small lift cars | Round hatches on the outermost floors, and ships docked half as long as a block |
| 27 | [G51-15](station-27.md) | Spinning disc | Thin-film wafers grown in space, as on NASA's Wake Shield Facility, 1994 to 1996 | The round gold wafer with its grid, four machine arms, brass, and the cracked second wafer | The interior view, the vaulted factory hall, and its flat floor |
| 31 | [Tau Ceti (Tau Ceti Station)](station-31.md) | Kalpana drum | Kalpana One, a squat drum designed to spin safely, 2007 | The twelve-sided drum, frosted face, handball court, hazard stripes, and square dock | Rust and stains, a court so large that it hides the drum, and rings of window lights on the outer wall |
| 32 | [L 372-58](station-32.md) | Hollowed-out asteroid | A still rock shield around a spinning drum, as with the Stanford study's fixed shield | The sliced rock, the brass window, the garden all the way round, the villa, and its dark wing | A villa large enough to show doors, square plate lines on the rock, and a landscape that stays the right way up |
| 33 | [L 725-32](station-33.md) | Weightless breaking yard | A ship-breaking berth, moved from the beach to orbit | The sliced freighter, lit cabins, clamps, the glowing cut, and netted scrap | The round interior bay, girders that read as a floor, and sparks that fall |
| 34 | [Luyten's Star (Luyten's Outpost)](station-34.md) | Twin-sector wheel | A partial wheel: two balanced sectors of a rotating station, with no rim between | The container canyon, brass vault door, frost, gold lamp, and faded colors | The interior view, the mist rolling over the floor, and crates loose on the ground |
| 35 | [SO 0253+1652](station-35.md) | Moon mass driver | O'Neill's lunar mass driver, an electromagnetic launch rail, 1970s | The launch rail, lattice legs, ore pod on its sled, bunker, hoppers, and lamps | Timber-colored hoppers in the open, and a rail so short that it looks like a mine tipple |
| 36 | [Kapteyn's Star](station-36.md) | Stepped drum | A station built up in stages, each new drum fixed to the last | Three over-built airlock doors, brass, the warm window, and great age | The interior view, with the lounge, armchair, teacup, and fern |
| 39 | [Lacaille 8760](station-39.md) | Moon grain port | A bulk grain terminal, with pressurized silos | Seven uneven silos, ochre caps, the enclosed chute, the four-legged lander, and huts | An open hatch with grain exposed to vacuum, and hut doors as tall as the lander's legs |
| 42 | [DENIS 1048-39](station-42.md) | Stacked farm rings | The "Crystal Palace" farm rings designed for the Bernal sphere, 1970s | Six frosted rings, soft pink light, ochre frames, wire spokes, and the small dock | Tubes shaped like neon signs, and a stack longer than it is wide |
| 45 | [Wolf 1061](station-45.md) | Crater greenhouses | Pressurized greenhouses terraced into a sheltered crater wall | Seven stepped greenhouses, lift shaft, welded panes, rim lander, and ochre rock | Plants drawn leaf by leaf, glass as clear as a window, and rock as red as Mars |
| 46 | [Wolf 424](station-46.md) | Ring of old hulls | Reused spacecraft hulls joined into a ring, as Skylab reused a rocket stage | The night market, as strings of yellow lamps, the sawn-off ship's nose, and one framed side window | The interior view, with its canvas stalls, vegetables, sacks, and pans |
| 48 | [CD-37 15492](station-48.md) | Foundry drum | A spinning foundry with its waste-heat radiators, which any furnace in vacuum needs | The soot-black furnace shape, the glow of molten metal, and the line of molds, as a ring of glowing slots | The interior view, with its chains, ladle, and catwalks |
| 49 | [van Maanen's Star](station-49.md) | Weightless salvage platform | The three-legged boulder grab planned for NASA's Asteroid Redirect Mission, 2010s | The three-fingered claw, jagged rock, bright veins, netted rubble, dust band, and point star | The view from inside the bay, and a rock small enough to fit in a doorway |
| 50 | [L 1159-16](station-50.md) | Moon pit mine | An open-pit mine, like the largest ones on Earth | The spiral pit, buildings and pad at the bottom, six-wheeled haulers, and the leaning crane | Separate rings of road that never join into a spiral, and haulers as large as houses |
| 51 | [L 143-23](station-51.md) | Beacon drum | A thin Kalpana-style drum, hung on a lighthouse mast | The patchwork drum, open mast, caged lamp, and small armed dock | A docked ship with fins, and a drum so clean that it looks new |
| 52 | [LP 731-58](station-52.md) | Inflatable wheel | The inflatable ring built by NASA and Goodyear, 1961 | The patched fabric ring, rope net, four cables, small hub, and two green stretches | Glass sections with bright highlights, hard metal collars, and small windows in the fabric |
| 53 | [BD+68 946](station-53.md) | Customs gateway | Three open hoops on a still frame, the middle one spinning on rollers | Three ring gates, inward windows, lane lines, and four freighters in line | The view from inside a closed tunnel, and nets of cargo on its walls |
| 55 | [L 145-141](station-55.md) | Asteroid with a ring | A spinning ring around a still rock, with the rock as a shield | The black spindle, narrow ring, scrap-ringed dock, pale-blue lamp, and two turrets | A ring glowing with light all round, a ship with fins, and turrets as large as the ship |
| 56 | [G158-27](station-56.md) | Weightless fuel depot | An orbital propellant depot, many tanks on an open frame | Frosted tanks, square scaffold, pale-blue valve lamps, burst tank, and caged crawl tunnel | The view from inside, the walkway that reads as a floor, and liquid still spraying out |
| 57 | [Ross 780](station-57.md) | Balloon in a planet's sky | A hot-hydrogen balloon mining a planet's air for fuel, like the skimmers of 1970s starship studies | The patched balloon, slung hull, six pipes with one broken, pale-blue lamp, turret, and banks of cream and brown cloud | A gas giant, for a smaller planet whose gravity people can bear, and a hull shaped like a boat or an airship's cabin |
| 63 | [Groombridge 1618](station-63.md) | Ringed ball | A still, weightless sphere inside a spinning habitat ring, on one axle | The strut cage, amber lanterns, loose ribbons, and golden light | The view from inside, the flat floor, and drifting shoes and cups, which are too small to see |
| 64 | [DENIS 0255-47](station-64.md) | Mirror station | Noordung's space mirror, 1929 | The patched bowl, missing panels, three struts, tiny drum, and banded brown dwarf | A drum a quarter as wide as the bowl, a dock behind the bowl, and a crimson star |
| 65 | [BD+20 2465](station-65.md) | Shielded wheel | A still radiation shield in front of a spinning wheel, as the Stanford study proposed | The two-spoke wheel, huge patched shield, bright rim, blue-white flare, and pale-blue lamp | A flare drawn as a four-pointed spike, ships docked round the side, and a shield no wider than the wheel |
| 67 | [LP 944-20](station-67.md) | Tumbling wrecks | Two spent ships joined and turned end over end for weight, as early Mars plans proposed | Olive and rust hulls, scrap collar, engine bells, and window bands across the hulls | Bright window bands all the way round, fresh paint, and hulls that look like new tanks |
| 73 | [70 Ophiuchi](station-73.md) | Moon observatory | A small observatory on an airless moon, where the sky is always clear | The split dome, crooked telescope, patched cabins, one warm window, small lander, and turret | A lean-to shed with a tin roof, doors onto open vacuum, and a telescope aimed near the star |
| 75 | [Altair](station-75.md) | Organ-pipe wheel | A rotating wheel with old fuel tanks standing on its inner floor | Graded tanks in odd faded colors, like organ pipes, harsh blue-white light, amber lamps, and the flattened star | The interior view, with its seats, tall window, and bucket |
| 76 | [G9-38](station-76.md) | Bola between asteroids | A tether-spun pair of cabins, sheltered between two still rocks | Two netted rocks, long straight cables, small outermost cabins, a snapped strand, and two stars | The rocks' turning end over end, which would break them, and cabins stuck on the rocks |
| 78 | [L 722-22](station-78.md) | Cave outpost | A lunar base sheltered in a cave or lava tube, out of the radiation | The cave, dented dome, hangar mouth, single dock arm, two turrets, and weak lamps | A fortress-sized hangar, rocks floating past the entrance, a bottomless drop, and green lamps |
| 82 | [Lalande 25372](station-82.md) | Ice-moon tunnel | A base tunneled into ice, with blades like the penitentes of the high Andes | The ice cliff, glowing tunnel, leaning blades, cabins on legs, frozen drill, and turret | Blades like crossed tusks that point every way, a smooth metal tunnel lining, and bright white ice |
| 91 | [Sigma Draconis](station-91.md) | Ruined torus | A Stanford torus, long after the money ran out | The broken wheel, two opposite gaps, two torn spokes, one lit stretch, and the turret | Plates and rubble drifting in the gaps, which spin would have flung away long ago, and extra spokes |
| 92 | [L 668-21](station-92.md) | Weightless fuel train | Propellant tanks docked nose to tail in orbit | Five mismatched frosted pods, pale-blue coupling lamps, looping hoses, the spare turret, and the paired companion | The view from inside the dock, pipes that read as a floor, and two globes large enough to show a disc |
| 105 | [CD-40 9712](station-105.md) | Solar cross | Skylab's cross of four solar panels, flown in 1973, on a huge scale | Four tattered panels in a cross, foil mends, tiny drum, pale-blue lamp, and turret | Panels only a few times as long as the drum, a drum shaped like a ball, and cream-colored cells |

## Silhouettes, spin, and gravity

No two outlines are alike. Gravity is calculated, not chosen: on a spinning station it
is the radius times the square of the spin rate, and on a world it follows from size and
density. World sizes are invented. For Ross 780, the planet's mass is a rounded real
estimate, and its radius is a guess.

| Id | Outline, filled in with black | Turns a minute | Radius to the lowest floor (m) | Gravity (g) | Depth ÷ width |
|---|---|---|---|---|---|
| 0 | One plain wheel with six thick spokes and a round hub | 1 | 900 | 1.01 | 0.10 |
| 1 | Three spoked wheels side by side on one short axle, the middle one much larger | 1.4 | 450 | 0.99 | 0.08 |
| 4 | A crisp six-sided ring on three spokes, with an open drill derrick through its middle | 2 | 80 | 0.36 | 0.65 |
| 5 | A jumbled tower of stacked boxes with three hanging signs, over a wide, low hangar mouth | 0 | – | 0.14 | – |
| 6 | A cluster of low domes in front of three huge recycler stacks | 0 | – | 0.27 | – |
| 7 | Two long parallel cylinders joined by frames, with long mirrors splayed out from one end | 0.473 | 3,820 | 0.96 | 4.00 |
| 9 | Five equal straight arms, each ending in a square block set crosswise | 1.8 | 200 | 0.72 | 0.15 |
| 11 | Three flat rings, one inside another, on four shared spokes, like a target | 2 | 225 | 1.01 | 0.09 |
| 12 | One huge smooth ball with a thick belt, and a mirrored collar at each pole | 1.9 | 250 | 1.01 | 0.96 |
| 13 | A cogwheel with twelve big square teeth, on four thick spokes | 1.85 | 260 | 1.00 | 0.11 |
| 14 | A long six-sided cage of open girders with a ship's bare ribs floating inside | 0 | – | 0.00 | – |
| 15 | A slender ring on twelve thin spokes beneath a huge tilted disc mirror | 1.2 | 600 | 0.97 | 0.09 |
| 16 | Three equal arms, each ending in a fat round drum set end-on | 2 | 190 | 0.85 | 0.28 |
| 19 | A flared bell like a horn's, on the front of a short fat drum | 2 | 110 | 0.49 | 0.61 |
| 23 | Two equal cube-like blocks at the ends of one long straight girder | 1.9 | 250 | 1.01 | 0.21 |
| 27 | A thin, solid round disc with four jointed arms bent over its face, like a spider on a coin | 1.5 | 250 | 0.63 | 0.08 |
| 31 | A squat twelve-sided drum with a clear round ball standing off its front on a stalk | 1.9 | 250 | 1.01 | 0.51 |
| 32 | A smooth egg of rock with one end sliced flat and a round ribbed window set in the cut | 2 | 225 | 1.01 | 0.66 |
| 33 | A huge horseshoe frame gripping a freighter sliced clean in half | 0 | – | 0.00 | – |
| 34 | Two opposite wedges, wider toward the outside, like a bow tie | 1.7 | 225 | 0.73 | 0.20 |
| 35 | One immensely long straight ramp on lattice legs, rising at a low angle from flat ground | 0 | – | 0.07 | – |
| 36 | A squat cone of four drums in steps, wide at the back and narrow at the front | 1.6 | 200 | 0.57 | 0.61 |
| 39 | Seven colossal domed silos of uneven height in one straight row | 0 | – | 0.16 | – |
| 42 | Six thin identical hoops packed close together on one axle, like a spring | 1.5 | 120 | 0.30 | 0.60 |
| 45 | Seven long half-round tubes stepping down the inside of a crater wall, with a lift beside them | 0 | – | 0.32 | – |
| 46 | A lumpy necklace of ten round-ended ship hulls joined nose to tail | 1.9 | 170 | 0.69 | 0.10 |
| 48 | A soot-black drum with a crown of twelve long thin blades fanned out behind it | 2 | 120 | 0.54 | 0.60 |
| 49 | A three-fingered claw on a square frame, holding a jagged boulder bigger than the station | 0 | – | 0.00 | – |
| 50 | A vast round pit with one spiral road going down it, and a crane leaning over the rim | 0 | – | 0.22 | – |
| 51 | A wide, flat, many-sided drum with a mast through it and a big caged lamp on the end | 1.5 | 200 | 0.50 | 0.15 |
| 52 | A fat, soft, puffy ring on four thin cables, with a tiny hub | 1.5 | 150 | 0.38 | 0.20 |
| 53 | Three large open hoops in a row, spaced far apart along four straight rails | 2 | 120 | 0.54 | 0.16 |
| 55 | A long pointed spindle of black rock through a narrow ring at its waist | 1.5 | 180 | 0.45 | 0.07 |
| 56 | A cube-shaped stack of round tanks in an open square frame, with one corner burst | 0 | – | 0.00 | – |
| 57 | One gigantic round balloon with a long low hull slung beneath it and pipes hanging below | 0 | – | 0.94 | – |
| 63 | An open lattice ball with one separate ring around it, like a gyroscope | 1.8 | 160 | 0.58 | 0.09 |
| 64 | An enormous shallow bowl with one tiny drum held in front of it on three struts | 2 | 80 | 0.36 | 0.36 |
| 65 | An open two-spoke wheel in front of a much larger solid round plate | 1.9 | 150 | 0.61 | 0.10 |
| 67 | Two long round freighter hulls welded nose to nose in one straight line | 1.6 | 210 | 0.60 | 0.15 |
| 73 | One split dome on a craggy hill, with a long crooked telescope poking out | 0 | – | 0.06 | – |
| 75 | A ring with two opposite rows of graded pipes pointing inward at the hub | 2 | 150 | 0.67 | 0.15 |
| 76 | Two netted rocks on one long skewer, with a thin crossbar of cabins turning between them | 1.8 | 150 | 0.54 | 0.06 |
| 78 | One dented dome and a dock arm tucked under a huge arch of rock | 0 | – | 0.02 | – |
| 82 | A cliff of ice with a round tunnel in it, behind a forest of tall leaning blades | 0 | – | 0.06 | – |
| 91 | A great wheel with two opposite gaps in its rim, and two spokes ending in torn metal | 0.6 | 900 | 0.36 | 0.10 |
| 92 | Five mismatched round-ended fuel pods in one straight line, leading to a round dock ring | 0 | – | 0.00 | – |
| 105 | Four vast tattered sails in a cross around one tiny drum | 2 | 75 | 0.34 | 0.39 |

The two figures over 0.67 are the allowed exceptions: 7 is a linked pair turning
opposite ways, and 12 is a sphere with a heavy belt.

To calculate the spin gravities again from this table, run this from the repo root:

```bash
awk -F' *[|] *' '$2 ~ /^[0-9]+$/ && $4 ~ /^[0-9.]+$/ && $4 > 0 { r=$5; gsub(",","",r); w=$4*3.14159265/30; printf "%s: %.2f (table %s)\n", $2, r*w*w/9.80665, $6 }' docs/stations/STYLE-GUIDE.md
```

### The closest pairs

Compare these filled in with black before building either one.

| Stations | What keeps them apart |
|---|---|
| 0 and 15 | 0 is a bare wheel. 15 has a huge tilted mirror above it |
| 0 and 91 | 91 has two gaps opposite each other, and two broken spokes |
| 4 and 46 | 4 is a crisp hexagon on a long derrick. 46 is a lumpy necklace of ten hulls on thin cables |
| 0 and 52 | 52 is a fat, soft ring on four thin cables, with a tiny hub |
| 9, 13, and 16 | Five straight arms with blocks, a closed cogwheel, and three arms with round drums |
| 11 and 63 | Three flat rings, one inside another, against one ring around a ball |
| 23, 67, and 76 | Blocks on a girder, two hulls nose to nose, and two rocks on a skewer |
| 27, 51, 64, and 65 | A disc in spider's legs, a drum on a mast, a bowl holding a drum, and a ring before a plate |
| 31, 36, and 48 | A squat drum with a glass ball, a stepped cone, and a drum with a crown of blades |
| 42 and 53 | Six rings packed tight, and three hoops spaced far apart |
| 48 and 105 | Twelve thin blades around a big drum, and four vast sails around a tiny one |
| 32 and 55 | An egg with its end sliced off, and a long spindle through a ring |
| 6 and 39 | Three tall stacks over domes, and seven silos in a row |

## Open questions

Each has a default, so work can go on.

1. **Should the fallback painting match the model?** Many models no longer look like their
   painting. *Default:* keep the paintings for now, and render a still from each finished
   model to replace its painting.
2. **Which of Ross 780's planets?** The brief says a gas giant, but the two large ones pull
   at roughly 2 g or more. *Default:* its smaller, Uranus-sized planet, at under 1 g. The
   game text doesn't say which. The planet's figures are from memory: check them first.
3. **How should L 668-21's companion look?** The brief shows two violet globes. From a
   station near the main star, they would be two faint points almost touching.
   *Default:* points.
4. **Can a station be wholly weightless?** Five (14, 33, 49, 56, and 92) are yards and
   depots with no spin at all. *Default:* yes, and crews work there in short tours.
5. **How much interior shows through glass?** *Default:* only Sirius and L 372-58 show
   land. Everywhere else, glass shows light and color, to save download.
6. **Is the true spin rate right on screen?** Nobody has judged it at 2 turns a minute.
   The mockup turns at about 0.43. *Default:* true speed, and halve it for every station
   alike if it distracts.
7. **Are Markdown files in `docs/stations/` the right home?** *Default:* yes.
8. **How should the mockup's Sol windows be read?** At the size given here, each is about
   29 m wide. *Default:* as a bay several decks tall, split into rows of dots when the
   model is rebuilt.

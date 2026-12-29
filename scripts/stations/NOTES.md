# Station models: notes from the first four

Stations 0 (Sol), 7 (Sirius), 32 (L 372-58), and 5 (Wolf 359), with a shared kit and a local viewer.
The guides are in `docs/stations/`. The game does not use these models yet.

Run the commands from `scripts/stations/`. They need macOS, Node 22 or later (the scripts use its built-in `WebSocket`), Blender, Chrome, ImageMagick, and `cwebp`. The built models, pictures, and temporary files are ignored by git: `build.sh` and `shots.mjs` make them again.

## Commands

| Command | What it does |
|---|---|
| `bash build.sh` | Deletes `viewer/data`, then rebuilds the three tiles and all four stations at once |
| `node cdp.mjs 8790` | Serves the viewer at `http://127.0.0.1:8790/?id=0` |
| `node measure.mjs` | Prints the size table, and fails if a download, a triangle count, or a station's texture size is over its limit. `--fps` adds frame times |
| `node check.mjs` | What turns, flicker, holes, brightness behind the panels, reduced motion, dragging, steps 1, 5, 6, and 7, failed loads, a lost WebGL context, what the server hands out, and console errors |
| `node switches.mjs` | Proves that steps 2, 3, and 4 of the dropped effects change the picture |
| `node shots.mjs ROUND [id ...]` | Five pictures per station, into `shots/ROUND/` |
| `node sheet.mjs` | `shots/contact-sheet.png`: model, painting, and portrait |
| `bash one.sh ID ROUND` | Rebuilds one station and takes its pictures |
| `bash all.sh` | All of the above, for the final evidence |

The viewer reads its address too: `?id=32&frame=phone&turn=180&t=3&calm=1`. `t` freezes the clock, and `bare=1` hides the panels.

## How to add a station

1. Read its guide. Pick the unit (`unit_m`) so that the station is 10 to 20 units across.
2. Copy the nearest of the four scripts: 0 for a wheel, 7 for a cylinder, 32 for a rock or an interior, and 5 for a moon base.
3. Set `Station(...)`: star color, sun direction, lamp color, and the two views. `hang` tilts the axle from upright, `lean` turns it sideways, and `fill` is the share of the square's width. List in `nofit` anything that should not count toward the framing, such as traffic lamps and ground. A moon (`ground=True`) is seen from 5 degrees up in both frames, unless a view sets its own height with `el`.
4. Make each part once with `st.part`, and place it with `st.put(part, matrix, group)`. A group is whatever turns together. Docks stay in `still`.
5. Lit windows are `st.strip`, never modeled panes. Lamps are `st.lamp`.
6. Mark small clutter `small=True`, so that step 5 of the dropped effects removes it.
7. Finish with `st.bake(...).save()`.
8. Add the id to `build.sh`, `measure.mjs`, `check.mjs`, `shots.mjs`, `switches.mjs`, and `sheet.mjs`, to the menu in `viewer/index.html`, and to `PEOPLE` in `viewer/app.js`. Give `check.mjs` its spin rate in `SPIN`, and `switches.mjs` its sun angle. Stations 50 and 45 look down into a hole, so let `check.mjs` skip the sun check for them if the sun can't be seen, and lower the viewer's limit of 60 degrees (`minPolarAngle`), which holds a desktop camera on a moon to 30 degrees up. Its painting and portrait come from `public/portraits/`.
9. Run `one.sh`, look at all five pictures at full size, fix, and repeat.

For the other 43, step 8 should become one list that every script reads. With four stations it wasn't worth it.

### Traps

- **Look at the back and the sun view, not only the opening.** Inside-out faces, hollow boulders, and floating lamps all showed up there first.
- **A skin with an open side is drawn from one side only.** From the other, it is a hole. Where that side can show, even through glass, set `double=True` for its material in `mats`. It adds no triangles. `check.mjs` looks for these holes, but not for gaps between parts.
- **Move a whole storey, not each part by its own height.** Station 5's lean first left the beacon floating beside its mast, and sank windows into walls.
- **Bend long things to a curved floor with `round_floor()`.** The villa at 32 first stood on one flat slab, and its ends were buried in the ground.
- **Color settings need `convertSRGBToLinear()`.** Color management is off in this copy of three.js, so a dark pane set as a plain hex color turned every window gray.
- **Walk a lathe profile upward,** or pass `down=True`. Otherwise it is inside out.
- **Read the bake's count of covered window strips.** All of Sirius's sat just inside its end caps, and no picture showed that they were missing. Station 5 has one, pressed against the module behind it.
- **The bake stops with a named error when two faces share the same corners.** They would flicker.
- **The near plane must clear everything,** including parts outside the framing. It cut through Sirius's traffic lamps until it did.
- **Round parts cost the most stored triangles.** Store a 30 or 45 degree piece, and place it 12 or 8 times.

## What the kit was missing

The mockup's kit made one wheel. These had to be added:

- Interiors: land on the inside of a drum, glass strips, trees, terraces, a villa, and a lamp along the axle
- Rock: a sliced egg with craters, and smooth shading that doesn't depend on the triangle count
- Moon bases: ground out to a horizon, a pad, berms, domes, landers, cabins, catwalks, and sign panels with pools of colored light
- A rock tile and a dust tile, and light for rough ground
- Mirrors, a truss, and a frame between two bodies that turn opposite ways

Still missing for the other 43, as far as the guides show: inflated fabric, ice, frosted tanks, nets and hoses, greenhouses, nested rings, old ship hulls, and a cut-open ship.

## Where a guide was wrong, silent, or couldn't be built as written

"What it says" is what the guide said when the station was built. The style guide's mirror and dark plate, and the camera sections of all four pages, now give the built versions.

| Guide | What it says | What happened | What I did |
|---|---|---|---|
| Style guide | Sun 4 degrees up | Under ordinary shading, flat ground at 4 degrees is almost black | Rock and dust use the Lommel-Seeliger law, which is how real moons reflect light |
| Style guide | Dark plate and mirror roughness and metalness | The mirror came out black, because there is nothing for it to reflect, and dark plate blew out to white | Mirror: metalness 0.35, roughness 0.42. Dark plate: roughness 0.8. Highlights are capped |
| Style guide | Limits on drawn triangles | It doesn't say whether shadows, sky, and glow count. They add 5,000 to 12,000 | I counted everything. The table shows both numbers |
| Style guide | A sideways turn brings the sun into view on the phone, with the camera 10 degrees up and the sun 4 | The phone's crop cuts the sun off | The phone's camera is 2 degrees up, and the station tips by the other 8, so the opening picture stays the same |
| Station 0 | Sun in view after "a little under half a turn" | 114 degrees, close to a third of a turn | Kept the lighting, which suits the wheel |
| Station 7 | Near ends point at Sirius | The whole hull is then in shadow, because light only grazes it | The axle is about 28 degrees off the star, and 36 on the phone |
| Station 7 | "A little over a third of a turn" | 142 degrees, which agrees | Nothing |
| Station 7 | No distance between the cylinders, and no mirror angle | Mirrors that turn with their cylinders would hit the other cylinder's mirrors if set wide | 16 km between axles, and mirrors 15 degrees out |
| Station 7 | Hang 80 degrees, on a diagonal | At 80 the near end tips up, which hides the land | Hang 100: the same angle from level, with the near end dipped |
| Station 32 | The villa is "tiny with distance", yet is the thing to remember | At true size it is a few pixels on a phone | Enlarged 1.4 times, to 90 m, which the guide now gives |
| Station 32 | The window stays still while the drum turns | The drum's rim would slide past it at 47 m/s, and no airtight seal 1.4 km round holds at that speed | The window turns with the drum, and only the dock's short seal slides. The guide now says so |
| Station 32 | Sun after "a little under half a turn" | 120 degrees, a third of a turn | Kept |
| Station 32 | No character lives there | The contact sheet needs a portrait | Used Tanaka |
| Station 5 | Camera "looking up at the tower", and at least 5 degrees above the ground | A camera above the ground looks down | It sits at 5 degrees, and the picture is shifted so that the tower rises above the horizon |
| Station 5 | Signs "glow against its dark side" when the sun is behind the tower | The signs face the opening camera, so from the far side we see their backs | Kept them facing the opening view. Their color still spills on the walls |
| Station 5 | On the phone, "come closer and lose the outer landers" | The tower and its mast already fill the frame's height, so coming closer cuts them off | The phone view keeps everything |
| Station 32 | A slow device drops the reflection in the glass | It is a few shader steps, so dropping it saves nothing worth having | Kept |
| Station 5 | Sun after "about half a turn" | 116 degrees, a third of a turn | Kept |

## What I would change in the guides before the other 43

1. **Say what the triangle limits count.** I suggest every pass, as here. Sirius has only 20 triangles to spare on the phone, so either raise that limit or let phones skip live shadows, which saves about 8,400.
2. **Give the sun as an angle** from the opening view, instead of "a little under half a turn". Three of the four phrases were wrong. Those three pages now give an angle, and nearly all the others still use a phrase.
3. **Replace the mirror and dark plate values** with the ones above. Done.
4. **State the shading for rock and dust.** All nine moon settlements and the rocks depend on it.
5. **Say which way the axle tips** as well as how far.
6. **Give the gap and clearance** wherever two parts turn past each other.
7. **Give a smallest size on the phone** for each thing to remember. A share of the frame's width would do.
8. **For moon settlements, choose:** signs that face the opening view, or signs that show against the sunset. One panel can't do both.
9. **Ask for a check against the guide's first paragraph, with the black shape beside it.** Station 5 went through several rounds without the lean its guide asks for. I caught it only by rereading the guide.
10. **Raise the dust tile's limit,** since it is at 47.6 of its 48, and the hull tile needs only 27. That also means raising the cap in `tiles()` in `kit.py`.

## Choices I made for you

- Windows are drawn by a shader on flat strips, so they add almost no triangles and don't shimmer when small.
- The dropped effects are switches only. The viewer never steps down by itself.
- The viewer needs WebGL. Showing the painting when WebGL is missing is left to the game.
- "Phone" means the 16:10 frame. Phone triangle counts are for the same model, because nothing is removed by default.
- The panels, names, and prices round the picture are stand-ins that copy the game's layout.
- Frosted skylights and lamps are dimmer than the guide's color, or they glare.

## What changed in each round

- **0:** draft: inside-out hub and spoke feet, comb-like ribs, burnt-out hull. Round 1: windows were a neon band, the sun was gray, and the phone cut off the wheel. Round 2: smoother shadows, and window rows on three decks. Round 5: windows had turned gray. Round 6 and final: warm again.
- **7:** round 1: black flanks, gray glass, neon land. Round 2: station filled half the width, and mirrors burnt out. Round 3: good. Round 4: glow round the lamps was boxy. Round 5: flickering lamps fixed, and triangles cut to fit the phone limit. Round 6 and final: no faults found.
- **32:** round 1: creased rock and pale terraces. Round 2: gap round the window, and villa lost. Round 3: angular rock, and window cut off on the phone. Round 4: smooth shading. Round 5: too smooth, like a potato. Round 6: soft craters. Round 7: stronger craters, but orange glints on the dark side. Final: glints cut to a faint few.
- **5:** round 1: black signs, and camera too high. Round 2: ground too bright toward the sun, and over the triangle limit. Round 3: dark blotches on the banks. Rounds 5 and 6: windows gray, then fixed. Round 7: the heap now leans, but parts came loose. Round 8: storeys move whole, with one broken pipe. Final: pipe fixed.

## Known weak spots

- The models have no ink outlines, so beside the paintings they look a little plainer and paler. Sol shows it most: its painting has stronger patches of color.
- At 32, a few small craters still catch faint light just past the edge of the dark side.
- At 32, the villa is hard to make out on the phone. Its lit windows and pale walls show, but not its shape.
- Once, station 0's files failed to load during a picture run. They were on disk and unchanged. I couldn't make it happen again in six tries or in the full runs since, and I don't know the cause. The local server now prints the real error instead of hiding it.
- Frame rates were measured only on one Mac (Apple M1 Max, MacBookPro18,2, macOS 27.3.1, Chrome 159, headless). They say nothing about phones or other laptops.
